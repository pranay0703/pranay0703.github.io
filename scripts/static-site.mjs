// Next renders every route at build time. Publish the markup and a small
// browser entry that shares the same interaction code as the development app.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, extname } from "node:path";
import { build } from "esbuild";
import { parse, serialize } from "parse5";
import sharp from "sharp";
import subsetFont from "subset-font";

const files = readdirSync("out", { recursive: true });
const assets = new Map();
mkdirSync("out/assets", { recursive: true });
function asset(name, extension, data) {
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 12);
  const file = name + "-" + hash + extension;
  writeFileSync("out/assets/" + file, data);
  return file;
}

const { outputFiles } = await build({
  entryPoints: ["src/components/sections/static-entry.ts"],
  bundle: true, minify: true, target: "es2020", write: false,
});
const script = asset("portfolio", ".js", outputFiles[0].contents);
const pages = [];
let text = "Pause Play Expand all Collapse all";
let headings = "";
let mono = "";
const references = [];

// Read actual rendered text across all routes, including collapsed details and SVGs.
// Preserve the variable weight and optical-size axes and all shaping features.
function prepare(node, face = "document") {
  if (node.nodeName === "#text") {
    text += node.value;
    if (face === "heading") headings += node.value;
    if (face === "mono") mono += node.value;
  }
  if (!node.childNodes) return;
  node.childNodes = node.childNodes.filter(child => {
    // Empty comments separate adjacent text runs. Removing them can change kerning.
    if (child.nodeName === "#comment") return child.data.trim() === "";
    if (child.tagName === "script") return false;
    if (child.tagName !== "link") return true;
    const attrs = Object.fromEntries(child.attrs.map(a => [a.name, a.value]));
    return attrs.as !== "script" && attrs.rel !== "modulepreload";
  });
  for (const attr of node.attrs ?? []) {
    if (["href", "src"].includes(attr.name) && attr.value.includes("/_next/")) references.push(attr);
  }
  if (node.tagName === "style") return;
  const classes = node.attrs?.find(a => a.name === "class")?.value.split(" ") ?? [];
  if (node.tagName === "text" || classes.includes("count") || classes.includes("number")) face = "mono";
  if (classes.includes("identity") || classes.includes("section-title")) face = "title-block";
  if (face === "title-block" && /^h[12]$/.test(node.tagName)) face = "heading";
  for (const child of node.childNodes) prepare(child, face);
}

for (const path of files.filter(f => f.endsWith(".html"))) {
  const doc = parse(readFileSync("out/" + path, "utf8"));
  prepare(doc);
  pages.push({ doc, path });
}
if (!headings || !mono || !references.length) throw Error("Static export is missing headings or assets");
const base = references[0].value.split("/_next/")[0];

for (const path of files.filter(f => f.startsWith("_next/static/media/"))) {
  const name = basename(path);
  const source = readFileSync("out/" + path);
  if (path.endsWith(".woff2")) {
    const family = name.split("_")[0];
    const chars = family === "newsreader" ? headings : family === "geist" ? mono : text;
    const font = await subsetFont(source, [...new Set(chars)].join(""), {
      targetFormat: "woff2", preserveNameIds: [0, 13, 14],
    });
    assets.set(name, asset(family, ".woff2", font));
  } else if (name.startsWith("harris-mark.")) {
    const logo = await sharp(source).png({ compressionLevel: 9 }).toBuffer();
    assets.set(name, asset("harris-mark", ".png", logo));
  } else if (references.some(attr => basename(attr.value) === name)) {
    assets.set(name, asset("media", extname(name), source));
  }
}

function resolve(url) {
  const file = assets.get(basename(url));
  if (!file) throw Error("Unresolved static asset " + url);
  return file;
}
for (const path of files.filter(f => f.startsWith("_next/") && f.endsWith(".css"))) {
  const css = readFileSync("out/" + path, "utf8").replace(
    /url\(["']?([^"')]*\/media\/[^"')]+)["']?\)/g, (_, url) => "url(" + resolve(url) + ")",
  );
  assets.set(basename(path), asset("styles", ".css", css));
}
for (const attr of references) attr.value = base + "/assets/" + resolve(attr.value);
for (const { doc, path } of pages) {
  let html = serialize(doc);
  if (html.includes('class="mast"')) {
    html = html.replace("</head>", '<script defer src="' + base + '/assets/' + script + '"></script></head>');
  }
  if (html.includes("/_next/")) throw Error("Unhandled Next reference in " + path);
  writeFileSync("out/" + path, html);
}

// No client router is shipped, so its chunks and navigation payloads are unused.
rmSync("out/_next", { recursive: true });
for (const path of files.filter(f => /(^|\/)(__next\..*|index)\.txt$/.test(f))) {
  rmSync("out/" + path);
}
writeFileSync("out/.nojekyll", "");
