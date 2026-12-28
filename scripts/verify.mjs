// Run after the static export. A missing entry must fail before Pages deploys.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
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
const identity = home.match(/<header class="identity">([\s\S]*?)<\/header>/)?.[1];
assert.ok(identity, "Missing name in the homepage header");
const heading = identity.match(/<h1>([^<]+)<\/h1>/)?.[1];
assert.ok(heading, "Expected a name heading");
assert.equal(identity.replace(/<[^>]+>/g, "").trim(), heading, "Keep the header to the name alone");
for (const file of readdirSync("out", { recursive: true })) {
  if (!/\.(css|html)$/.test(file)) continue;
  const text = readFileSync(`out/${file}`, "utf8");
  assert.doesNotMatch(text, /[\u2192\u2197]|\\0{0,2}219[27]|&#(?:859[49]|x219[27]);|&(?:nearr|rarr);/i, file);
}

const labLinks = experiments.map(slug => `${lab}/tree/main/${slug}`);
const publicProjects = [...labLinks, ...catalog.projects.map(p => `${user}/${p.repo}`)];
checkPage("", [...publicProjects, ...prs]);
const sections = ["open-source", "projects", "about"];
let previous = home.indexOf('class="identity"');
for (const id of sections) {
  assert.ok(home.includes(`href="#${id}"`), `Navigation must reach #${id} directly`);
  const index = home.indexOf(`id="${id}"`);
  assert.ok(index > previous, `Missing or out of order section #${id}`);
  previous = index;
}
assert.ok(home.includes('id="contact"') && home.includes('id="resume"'), "Keep contact and legacy résumé bookmarks");
assert.doesNotMatch(home, />Résumé</i);
assert.equal(home.match(/<details class="topic"/g)?.length, catalog.groups.length + 2);
assert.equal(home.match(/<svg class="sketch"/g)?.length, experiments.length - 2,
  "Every experiment outside the two featured studies needs a drawing");
const applied = home.split('id="applied"')[1].split("</section>")[0];
assert.equal(applied.match(/<article /g)?.length, 4, "Expected three applied projects and the hackathon");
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
