#!/usr/bin/env bun
/**
 * Honesty plugin. A preview that cannot send, charge or save must say so,
 * in words, near the control that would do it. Also checks that sample data
 * is labelled and that no external request is made.
 * Usage: bun design/plugins/honesty.mjs revamp.html
 */
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: bun design/plugins/honesty.mjs <file.html>");
  process.exit(2);
}
const html = readFileSync(file, "utf8");
const text = html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ");

let fails = 0;
const rows = [];

const refs = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)]
  .map((m) => m[1])
  .filter((v) => !v.startsWith("data:") && !v.startsWith("mailto:"));
if (refs.length) {
  fails++;
  rows.push(`  FAIL ${refs.length} external request(s): ${refs.slice(0, 3).join(", ")}`);
} else {
  rows.push("  PASS no external requests");
}

const forms = [...html.matchAll(/<form\b[^>]*>([\s\S]*?)<\/form>/gi)];
for (const form of forms) {
  if (/role="search"/.test(form[0])) continue;
  if (!/<button/i.test(form[1])) continue;
  const has = /no server|nothing is sent|nothing was sent|not connected|does not send/i.test(form[1]);
  if (!has) fails++;
  rows.push(`  ${has ? "PASS" : "FAIL"} form states that it sends nothing`);
}

const claimWords = /(order confirmed|payment received|you are signed in|subscribed|ticket booked|saved to your account)/i;
const claim = text.match(claimWords);
if (claim) {
  fails++;
  rows.push(`  FAIL preview claims an outcome: "${claim[0]}"`);
} else {
  rows.push("  PASS no claim of a completed action");
}

const sample = /sample|preview|demo/i.test(text);
rows.push(`  ${sample ? "PASS" : "WARN"} sample or demo content labelled`);
if (!sample) fails++;

const externalLinks = [...html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)];
for (const a of externalLinks) {
  if (!/rel="[^"]*noopener/.test(a[0])) {
    fails++;
    rows.push("  FAIL external link without rel=noopener");
  }
}
rows.push(`  ${externalLinks.length ? "CHECK" : "PASS"} ${externalLinks.length} external link(s)`);

console.log(`honesty: ${file}`);
console.log(rows.join("\n"));
console.log(fails ? `honesty: ${fails} issue(s)` : "honesty: clean");
process.exit(fails ? 1 : 0);
