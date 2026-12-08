#!/usr/bin/env bun
/**
 * Density plugin. One job per screen: counts the visible words in each view,
 * checks the hero headline and sentence lengths, and flags screens that read
 * as walls of text.
 * Usage: bun design/plugins/density.mjs revamp.html
 */
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: bun design/plugins/density.mjs <file.html>");
  process.exit(2);
}
const html = readFileSync(file, "utf8");
const views = [...html.matchAll(/<section class="view"[^>]*data-view="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)];

const strip = (s) => s
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&[a-z]+;/gi, " ")
  .replace(/\s+/g, " ")
  .trim();

let fails = 0;
const rows = [];
for (const [, name, body] of views) {
  const words = strip(body).split(" ").filter(Boolean).length;
  const heavy = words > 260;
  if (heavy) fails++;
  rows.push(`  ${heavy ? "FAIL" : "PASS"} ${String(words).padStart(3)} words  ${name}`);
}

const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
if (h1) {
  const words = strip(h1[1]).split(" ").filter(Boolean).length;
  const ok = words <= 7;
  if (!ok) fails++;
  rows.push(`  ${ok ? "PASS" : "FAIL"} hero headline ${words} words`);
}

const lede = html.match(/<p class="lede">([\s\S]*?)<\/p>/);
if (lede) {
  const words = strip(lede[1]).split(" ").filter(Boolean).length;
  const ok = words <= 14;
  if (!ok) fails++;
  rows.push(`  ${ok ? "PASS" : "FAIL"} hero sentence ${words} words`);
}

console.log(`density: ${file} (${views.length} screens)`);
console.log(rows.join("\n"));
console.log(fails ? `density: ${fails} screen(s) over budget` : "density: every screen within budget");
process.exit(fails ? 1 : 0);
