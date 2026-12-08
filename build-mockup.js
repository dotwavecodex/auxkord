/*
 * Builds mockup.html: one self-contained file from mockup.src.html
 * plus the site's real design system (assets/styles.css, assets/app.js).
 *
 *   bun build-mockup.js
 */
const fs = require("fs");
const path = require("path");
const root = __dirname;

const css = fs.readFileSync(path.join(root, "assets/styles.css"), "utf8");
let js = fs.readFileSync(path.join(root, "assets/app.js"), "utf8");
let html = fs.readFileSync(path.join(root, "mockup.src.html"), "utf8");

/* The mockup has no filter bar or track grid, so drop that block from the inlined copy. */
const filtersAt = js.indexOf("/* ---------------- listen filters ---------------- */");
const calcAt = js.indexOf("/* ---------------- royalty calculator ---------------- */");
if (filtersAt > -1 && calcAt > filtersAt) {
  js = js.slice(0, filtersAt) + js.slice(calcAt);
}
if (js.includes("trackGrid")) throw new Error("unused filter code still in the mockup bundle");

if (!html.includes("/*__INLINE_CSS__*/") || !html.includes("/*__INLINE_JS__*/")) {
  throw new Error("mockup.src.html is missing its inline markers");
}
if (!html.includes(".mock-bar") || !html.includes(".mock-note")) {
  throw new Error("mockup.src.html lost its mockup-only CSS");
}
if (css.includes("</style")) throw new Error("styles.css would close the style tag");
if (js.includes("</script")) throw new Error("app.js would close the script tag");

html = html.replace("/*__INLINE_CSS__*/", () => css).replace("/*__INLINE_JS__*/", () => js);

const external = (html.match(/(src|href)="(?!data:|#)[^"]+"/g) || []).length;
if (external) throw new Error("mockup must not reference external files; found " + external);

fs.writeFileSync(path.join(root, "mockup.html"), html);
console.log("mockup.html", (Buffer.byteLength(html) / 1024).toFixed(1) + " KB", "· external refs: 0");
