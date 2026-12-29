// Run after the static export. A missing entry must fail before Pages deploys.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";

const catalog = JSON.parse(readFileSync("src/data/catalog.json", "utf8"));
const profile = execFileSync(process.execPath, ["scripts/profile.mjs"], { encoding: "utf8" });
const user = "https://github.com/pranay0703";
const lab = `${user}/counterexample-lab`;
const experiments = catalog.groups.flatMap(({ items }) => items.map(p => p.slug));
const prs = catalog.contributions.flatMap(({ repo, changes }) =>
  changes.map(({ number }) => `https://github.com/${repo}/pull/${number}`),
);

function checkPage(route, expected) {
  const html = readFileSync(`out/${route}/index.html`, "utf8");
  const links = Array.from(html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g), m => m[1]);
  for (const url of expected) {
    assert.equal(links.filter(href => href === url).length, 1, `${route} needs one link to ${url}`);
  }
  for (const fragment of links.filter(url => url.startsWith("#"))) {
    assert.ok(html.includes(`id="${fragment.slice(1)}"`), `Missing ${route}/${fragment}`);
  }
}

// External link markers used to come from both the HTML and a CSS pseudo-element.
const home = readFileSync("out/index.html", "utf8");
// Count first-load bodies the same way for a root site or a project subpath.
const assets = new Set(Array.from(home.matchAll(/(?:href|src)="[^"]*?\/(assets\/[^"]+)"/g), m => m[1]));
assert.equal(home.match(/<script\b/g)?.length, 1, "Only the interaction bundle belongs on the homepage");
assert.doesNotMatch(home, /__next_f|\/_next\//);
assert.equal([...assets].filter(f => f.endsWith(".woff2")).length, 3);
let bytes = gzipSync(home).length + gzipSync(readFileSync("out/icon.svg")).length;
for (const path of assets) {
  const contents = readFileSync("out/" + path);
  bytes += /\.(js|css)$/.test(path) ? gzipSync(contents).length : contents.length;
}
console.log(`Homepage estimate: ${(bytes / 1000).toFixed(1)} kB with gzip, ${assets.size + 2} requests including the icon.`);

for (const page of [home, readFileSync("out/about/index.html", "utf8")]) {
  for (const text of ["Harris Computers", "Software Intern", "Niagara Falls, New York", "July 2026 – Present", "University of Maryland, College Park"]) {
    assert.ok(page.includes(text), `Missing background detail: ${text}`);
  }
  assert.match(page, /<img[^>]*harris-mark[^>]+>/);
  assert.doesNotMatch(page, /Program Development Analyst|data quality at the University of Maryland/);
}
const identity = home.match(/<header class="identity">([\s\S]*?)<\/header>/)?.[1];
assert.ok(identity, "Missing name in the homepage header");
const heading = identity.match(/<h1>([^<]+)<\/h1>/)?.[1];
assert.ok(heading, "Expected a name heading");
assert.doesNotMatch(identity, /<svg/, "Keep the icon in navigation only");
assert.equal(identity.replace(/<[^>]+>/g, "").trim(), heading + "#OpenToWork", "Keep the badge directly after the name");
for (const file of readdirSync("out", { recursive: true })) {
  if (!/\.(css|html)$/.test(file)) continue;
  const text = readFileSync(`out/${file}`, "utf8");
  assert.doesNotMatch(text, /[\u2192\u2197]|\\0{0,2}219[27]|&#(?:859[49]|x219[27]);|&(?:nearr|rarr);/i, file);
}

const labLinks = experiments.map(slug => `${lab}/tree/main/${slug}`);
const publicProjects = [...labLinks, ...catalog.projects.map(p => `${user}/${p.repo}`)];
checkPage("", [...publicProjects, ...prs]);
assert.match(identity, /aria-label="Open to work"/);
assert.match(identity, /<\/h1><span class="work-type"/);
assert.doesNotMatch(identity, /<textPath/i);
const sections = ["about", "open-source", "projects"];
let previous = home.indexOf('class="identity"');
for (const id of sections) {
  assert.ok(home.includes(`href="#${id}"`), `Navigation must reach #${id} directly`);
  const index = home.indexOf(`id="${id}"`);
  assert.ok(index > previous, `Missing or out of order section #${id}`);
  previous = index;
}
assert.ok(home.includes('id="contact"') && home.includes('id="resume"'), "Keep contact and legacy résumé bookmarks");
assert.doesNotMatch(home, />Résumé</i);
// Verify the short reading path separately from the complete index.
function projectTopics(html) {
  assert.doesNotMatch(html, /data-expand|Expand all|Collapse all/i);
  const topics = [...html.matchAll(/<details class="topic" data-topic="([^"]+)"([^>]*)>([\s\S]*?)<\/details>/g)];
  assert.deepEqual(topics.filter(t => t[2].includes("open")).map(t => t[1]),
    ["storage", "releases", "timing", "measurements"]);
  assert.equal(topics.length, catalog.groups.length + 2);
  return topics;
}
const topics = projectTopics(home);
projectTopics(readFileSync("out/projects/index.html", "utf8"));
const featured = [...home.matchAll(/<article class="pick" id="([^"]+)"/g)].map(match => match[1]);
assert.equal(featured.length, 3);
checkPage("", [
  `${user}/vstreamcheck/blob/main/examples/probe.v`,
  `${lab}/tree/main/roundpanel/field`,
  `${lab}/tree/main/scrapetwins/lighthouse`,
]);
for (const html of [home, readFileSync("out/open-source/index.html", "utf8")]) {
  const patches = html.match(/<a class="change"[^>]*>/g) ?? [];
  assert.equal(patches.length, prs.length);
  assert.match(html, />Merged pull requests<\/p>/);
  assert.doesNotMatch(html, /data-extra|data-lead|Show fewer|\d+ merged pull requests/);
  const controls = html.match(/<div class="dial-controls"[^>]*>[\s\S]*?<\/div>/)?.[0];
  assert.equal(controls.match(/aria-controls="merged"/g)?.length, 2);
  assert.equal(controls.match(/<i\b/g)?.length, prs.length);
  assert.equal(controls.match(/data-selected/g)?.length, 3);
  for (const { repo, changes } of catalog.contributions) {
    const slug = repo.split("/")[1];
    assert.ok(html.includes(`id="${slug}"`));
    for (const { number } of changes) assert.ok(html.includes(`id="pr-${slug}-${number}"`));
  }
}
assert.ok(home.includes('href="#paradox"'), "The award must link to the project");

const ids = [...home.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
assert.equal(ids.length, new Set(ids).size, "Ambiguous fragment or drawing ID");
for (const slug of [...experiments, ...catalog.projects.map(p => p.repo)]) {
  assert.ok(ids.includes(slug), `Missing bookmark for ${slug}`);
}
for (const [, id, , html] of topics) {
  const count = Number(html.match(/class="count">(\d+)/)?.[1]);
  assert.equal(count, html.match(/class="entry"/g)?.length, `Check the ${id} count`);
  if (id === "applied") assert.equal(count, 4, "Keep the applied projects and the hackathon");
  const group = catalog.groups.find(group => group.id === id);
  if (!group) continue;
  const rows = group.items.filter(item => !featured.includes(item.slug));
  const drawings = Array.from(html.matchAll(/id="drawing-([^"]+)"/g), m => m[1]);
  assert.deepEqual(drawings, rows.map(item => item.slug), `Check drawing order in ${id}`);
  assert.deepEqual([...html.matchAll(/<use href="#drawing-([^"]+)"/g)].map(m => m[1]), drawings);
}
assert.doesNotMatch(home, /Atlas Checkout Refresh|Northstar Storyboard|Mercury Ops Canvas/);
checkPage("projects", publicProjects);
checkPage("open-source", prs);
for (const href of [...labLinks, ...prs]) {
  assert.ok(profile.includes(`](${href})`), `Missing profile link to ${href}`);
}
console.log(`Verified ${labLinks.length} experiments, ${catalog.projects.length} repositories and ${prs.length} pull requests.`);

// Optional maintainer check. The default build needs no account credentials.
if (process.argv.includes("--upstream")) {
  const api = (...args) => JSON.parse(execFileSync("gh", ["api", ...args], { encoding: "utf8" }));
  const result = api("search/issues", "-X", "GET", "--paginate", "--slurp",
    "-f", "q=is:pr author:pranay0703 is:merged is:public", "-F", "per_page=100");
  assert.ok(result.length && result.every(page => !page.incomplete_results));
  const merged = result.flatMap(page => page.items.map(item => item.html_url));
  assert.equal(merged.length, result[0].total_count);
  assert.deepEqual(prs.toSorted(), merged.toSorted(), "Review the merged pull request list");
  const { tree, truncated } = api("repos/pranay0703/counterexample-lab/git/trees/main?recursive=1");
  assert.ok(!truncated);
  const directories = tree.map(item => item.path).filter(path =>
    /^[^/]+\/README\.md$/.test(path) && !path.startsWith("benchmarks/"));
  assert.deepEqual(experiments.toSorted(), directories.map(path => path.split("/")[0]).sort());
  console.log("Published GitHub projects and merged pull requests match the catalog.");
}
