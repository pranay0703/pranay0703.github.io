// The portable page embeds exactly the scripts, fonts and artwork used by Pages.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

const read = file => readFileSync("out/" + file, "utf8");
const asset = url => "assets/" + basename(url);
const data = (path, mime) => "data:" + mime + ";base64," + readFileSync("out/" + path).toString("base64");
let html = read("index.html");
let script = "";
html = html.replace(/<script defer src="([^"]+)"><\/script>/, (_, url) => {
  script = read(asset(url));
  return "";
});
html = html.replace(/<link rel="stylesheet" href="([^"]+)"[^>]*>/g, (_, url) => {
  const css = read(asset(url)).replace(/url\(([^)]+\.woff2)\)/g, (_, font) =>
    "url(" + data(asset(font), "font/woff2") + ")");
  return "<style>" + css + "</style>";
});
html = html.replace(/<link rel="preload"[^>]*>/g, "")
  .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="' + data("icon.svg", "image/svg+xml") + '">')
  .replace(/src="([^"]*harris-mark[^"]*\.png)"/g, (_, url) => 'src="' + data(asset(url), "image/png") + '"');
if (!script || !html.includes("data:font/woff2") || html.includes("/assets/")) {
  throw Error("Incomplete portable page. Run npm run build first.");
}
html = html.replace("</body>", () => "<script>" + script + "</script><!--\n" +
  read("font-notices.txt").replaceAll("--", "—") + "--></body>");
mkdirSync("build", { recursive: true });
writeFileSync("build/Portfolio.html", html);
