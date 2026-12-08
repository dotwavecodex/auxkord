#!/usr/bin/env bun
/**
 * Contrast plugin. Reads the token block from a built page and checks the
 * pairs the design actually uses. Fails below 4.5:1 for body text and 3:1
 * for large text and controls.
 * Usage: bun design/plugins/contrast.mjs revamp.html
 */
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: bun design/plugins/contrast.mjs <file.html>");
  process.exit(2);
}
const html = readFileSync(file, "utf8");
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
const root = css.slice(css.indexOf(":root"), css.indexOf("}", css.indexOf(":root")) + 1);

const tokens = {};
for (const m of root.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]+\))/g)) {
  tokens[m[1]] = m[2];
}

function rgb(value) {
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    const n = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  }
  const parts = value.match(/[\d.]+/g).map(Number);
  return [parts[0], parts[1], parts[2]];
}

function lum([r, g, b]) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function ratio(a, b) {
  const la = lum(rgb(tokens[a])), lb = lum(rgb(tokens[b]));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const pairs = [
  ["ink", "paper", 4.5, "body on paper"],
  ["ink-2", "paper", 4.5, "secondary on paper"],
  ["mut", "paper", 4.5, "muted on paper"],
  ["ink", "chip", 4.5, "body on card"],
  ["mut", "chip", 4.5, "muted on card"],
  ["ink", "lime", 4.5, "ink on lime band"],
  ["ink-2", "lime", 4.5, "secondary on lime band"],
  ["on-dark", "teal", 4.5, "light text on teal"],
  ["on-dark-2", "teal", 4.5, "secondary on teal"],
  ["on-dark-3", "teal", 3.0, "tertiary on teal, large"],
  ["ink", "paper-2", 4.5, "body on rail"]
];

let fails = 0;
const rows = [];
for (const [fg, bg, min, label] of pairs) {
  if (!tokens[fg] || !tokens[bg]) {
    rows.push(`  SKIP ${label}: token missing`);
    continue;
  }
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok) fails++;
  rows.push(`  ${ok ? "PASS" : "FAIL"} ${r.toFixed(2)}:1  ${label} (needs ${min})`);
}

console.log(`contrast: ${file}`);
console.log(rows.join("\n"));
console.log(fails ? `contrast: ${fails} pair(s) below target` : "contrast: all pairs pass");
process.exit(fails ? 1 : 0);
