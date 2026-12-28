// The site and profile use the same project names, summaries and upstream URLs.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const { groups, projects, contributions } = JSON.parse(
  readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"),
);
const user = "https://github.com/pranay0703";
const site = "https://pranay0703.github.io";
const lab = user + "/counterexample-lab";
const experiments = groups.flatMap(group => group.items);
const prs = contributions.flatMap(({repo, name, changes}) =>
  changes.map(({number, summary}) => ({
    label: `${name} #${number}`, url: `https://github.com/${repo}/pull/${number}`, summary,
  })),
);
for (const values of [experiments.map(p => p.slug), projects.map(p => p.repo), prs.map(p => p.url)]) {
  assert.equal(values.length, new Set(values).size, "Duplicate catalog entry");
}
const stream = projects.find(p => p.repo === "vstreamcheck");
const section = (label, lines) =>
  ["<details>", `<summary>${label}</summary>`, "", ...lines, "", "</details>", ""];
const md = [
  "## Venkata Pranay Bathini", "",
  `[Portfolio](${site}/) · [Projects](${site}/projects/) · [Open source](${site}/open-source/)`, "",
  "A reader returned two bytes and then failed. V reported a successful copy. " +
    "I [fixed the error handling](https://github.com/vlang/v/pull/33903) and built " +
    `[vstreamcheck](${user}/${stream.repo}) to test how other readers handle short reads, errors and the end of a file.`, "",
  `The [regression probe](${user}/vstreamcheck/blob/main/examples/probe.v) reproduces four bugs I fixed in V’s standard library.`, "",
  "## Counterexample Lab", "",
  `[These ${experiments.length} experiments](${lab}) ask what you can prove from incomplete records. Each includes a runnable example, the assumptions behind it and a way to check the answer.`, "",
  `[Workloads and benchmarks](${lab}/blob/main/benchmarks/RESULTS.md) · [Project index](${site}/projects/)`, "",
  ...groups.flatMap(group => section(group.name.replaceAll("&", "&amp;"),
    group.items.map(p => `- [${p.title}](${lab}/tree/main/${p.slug}) — ${p.summary}`))),
  "## Open source", "",
  `[Merged changes](${site}/open-source/) in V, Jenkins, Mopidy, Dagster, marimo, Vizro and DeepEval.`, "",
  ...section(`All ${prs.length} merged pull requests`, prs.map(p => `- [${p.label}](${p.url}) — ${p.summary}`)),
  "[All my merged contributions to V](https://github.com/vlang/v/pulls?q=is%3Apr+is%3Amerged+author%3Apranay0703)", "",
];
process.stdout.write(md.join("\n"));
