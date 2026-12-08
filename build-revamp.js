const fs = require("fs");
const path = require("path");

const root = __dirname;
let css = fs.readFileSync(path.join(root, "assets/revamp.css"), "utf8");
let js = fs.readFileSync(path.join(root, "assets/revamp.js"), "utf8");
let html = fs.readFileSync(path.join(root, "revamp.src.html"), "utf8");

if (!html.includes("/*__INLINE_CSS__*/") || !html.includes("/*__INLINE_JS__*/")) {
  throw new Error("revamp.src.html is missing its inline markers");
}
if (!html.includes('class="rail"') || !html.includes('class="pbar"')) {
  throw new Error("revamp.src.html lost its shell");
}

/* DOT code, generated once at build time so it shows without scripting. */
let seed = 7;
const rects = [];
for (let y = 0; y < 21; y++) {
  for (let x = 0; x < 21; x++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    const on = ((seed >> 16) & 1) || (x < 7 && y > 13) || (y < 7 && x > 13);
    if (on) rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="#121210"/>`);
  }
}
html = html.replace("<!--DOT-->", rects.join(""));

html = html.replace("/*__INLINE_CSS__*/", () => css).replace("/*__INLINE_JS__*/", () => js);

const refs = (html.match(/(src|href)="(?!data:|#)[^"]+"/g) || []).length;
if (refs) throw new Error("revamp must not reference external files, found " + refs);

fs.writeFileSync(path.join(root, "revamp.html"), html);
console.log("revamp.html", (Buffer.byteLength(html) / 1024).toFixed(1) + " KB", "external refs:", refs);
