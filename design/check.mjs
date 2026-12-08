#!/usr/bin/env bun
/**
 * AUX KORD design floor checker.
 * Usage: bun design/check.mjs <file.html> [more.html]
 * Exits 1 on any FAIL.
 */
import { readFileSync } from "node:fs";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("usage: bun design/check.mjs <file.html>");
  process.exit(2);
}

const COLOUR = /#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)/g;

function lineOf(text, index) {
  return text.slice(0, Math.max(0, index)).split("\n").length;
}

function blocks(css, at) {
  const out = [];
  let i = at + 1;
  while (i < css.length) {
    const open = css.indexOf("{", i);
    if (open === -1) break;
    let depth = 0, end = open;
    for (; end < css.length; end++) {
      if (css[end] === "{") depth++;
      else if (css[end] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    out.push({ start: open + 1, body: css.slice(open + 1, end), end });
    i = end + 1;
  }
  return out;
}

function checkCss(css, out) {
  const fail = (rule, msg, at) => out.push({ level: "FAIL", rule, msg, at });

  if (!/^\s*\/\*\s*Hallmark/.test(css)) fail("stamp", "first non-empty CSS line is not the Hallmark stamp", 1);

  const rootStart = css.indexOf(":root");
  let rootEnd = -1;
  if (rootStart > -1) {
    for (const b of blocks(css, css.indexOf("{", rootStart))) {
      rootEnd = b.end;
      break;
    }
  }
  const outside = rootEnd > -1 ? css.slice(0, rootStart) + css.slice(rootEnd) : css;
  let m;
  COLOUR.lastIndex = 0;
  while ((m = COLOUR.exec(outside))) {
    fail("tokens", `colour literal ${m[0]} outside :root`, 0);
  }

  if (!/overflow-x:\s*clip/.test(css)) fail("overflow", "no overflow-x: clip on html and body", 0);
  if (/\b100vw\b/.test(css)) fail("overflow", "100vw used to size a box", lineOf(css, css.indexOf("100vw")));
  if (/transition:\s*all\b/.test(css)) fail("motion", "transition: all", lineOf(css, css.indexOf("transition: all")));

  const frameHeads = [...css.matchAll(/@keyframes[^{]*\{/g)];
  for (const head of frameHeads) {
    const open = head.index + head[0].length - 1;
    let depth = 0, end = open;
    for (; end < css.length; end++) {
      if (css[end] === "{") depth++;
      else if (css[end] === "}") {
        depth--;
        if (depth === 0) break;
      }
    }
    const body = css.slice(open, end);
    for (const prop of ["width", "height", "top", "left"]) {
      if (new RegExp(`(^|[;{\\s])${prop}\\s*:`, "m").test(body)) fail("motion", `keyframes animate ${prop}`, lineOf(css, head.index));
    }
  }

  if (!/prefers-reduced-motion:\s*reduce/.test(css)) fail("motion", "no reduced-motion fallback", 0);
  if (!/:focus-visible/.test(css)) fail("focus", "no :focus-visible rule", 0);
  if (/text-transform:\s*uppercase/i.test(css)) fail("labels", "tracked capitals on a label", lineOf(css, css.search(/text-transform:\s*uppercase/i)));
  for (const decl of css.match(/letter-spacing:\s*(-?[.\d]+)em/g) || []) {
    const v = parseFloat(decl.split(":")[1]);
    if (v > 0.02) fail("labels", `letter-spacing ${v}em on a label`, 0);
  }
  if (/#fff\b|#ffffff\b|#000\b|#000000\b/i.test(css)) fail("palette", "pure black or white", 0);
}

function checkHtml(html, out) {
  const fail = (rule, msg) => out.push({ level: "FAIL", rule, msg, at: 0 });
  const warn = (rule, msg) => out.push({ level: "WARN", rule, msg, at: 0 });

  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ");

  if (/\u2014|\u2013/.test(text)) fail("copy", "em or en dash in copy");
  if (/·/.test(text)) fail("copy", "middle dot in copy");
  if (/[→↗›»]/.test(text)) fail("copy", "arrow in copy");

  const headings = [...html.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)];
  for (const h of headings) if (/<(em|i)\b/i.test(h[2])) fail("headings", `emphasis inside <${h[1].toLowerCase()}>`);
  if (!headings.some((h) => h[1].toLowerCase() === "h1")) fail("headings", "no h1");

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) fail("ids", `duplicate id ${id}`);

  for (const a of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
    if (!/rel="[^"]*noopener/.test(a[0])) warn("links", "target=_blank without rel=noopener");
  }
  for (const b of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const inner = b[2].replace(/<[^>]+>/g, "").trim();
    if (!inner && !/aria-label=|aria-labelledby=/.test(b[1])) fail("a11y", "button with no name");
  }
  for (const input of html.matchAll(/<input\b([^>]*)>/gi)) {
    if (/type="(hidden|submit|button|range)"/.test(input[1])) continue;
    if (!/aria-label=|id="/.test(input[1])) warn("a11y", "input without a label hook");
  }
  if (/style="[^"]*(color|background)\s*:/i.test(html)) warn("tokens", "inline colour style");
}

let failed = 0;
for (const file of files) {
  const html = readFileSync(file, "utf8");
  const out = [];
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join("\n");
  if (!css) out.push({ level: "FAIL", rule: "styles", msg: "no inline stylesheet", at: 0 });
  checkCss(css, out);
  checkHtml(html, out);

  const fails = out.filter((r) => r.level === "FAIL");
  const warns = out.filter((r) => r.level === "WARN");
  console.log(`\n${file}  ${fails.length} FAIL  ${warns.length} WARN`);
  for (const r of fails) console.log(`  FAIL ${r.rule}: ${r.msg}`);
  for (const r of warns) console.log(`  WARN ${r.rule}: ${r.msg}`);
  if (fails.length) failed += fails.length;
}
process.exit(failed ? 1 : 0);
