# Venkata Pranay Bathini

[Portfolio](https://pranay0703.github.io/) · [Projects](https://pranay0703.github.io/#projects) · [Open source](https://pranay0703.github.io/#open-source)

The site is a Next.js static export. Use Node 22 and run `npm ci` followed by
`npm run dev` for a local preview.

## Publishing the lightweight site

Run `npm run build` and `node scripts/verify.mjs`. The existing Pages workflow
publishes `out/`. For a production preview run `python3 -m http.server 3000 --directory out`.
Run `npm run offline` after building to create the standalone `build/Portfolio.html`.

Next renders the routes at build time. [The export step](scripts/static-site.mjs)
keeps the rendered HTML and bundles [the interactive behaviours](src/components/sections/static-entry.ts)
into a single deferred script. New client-side features need to be registered
there as well as in the development app. The production export has no React
runtime. Native links, content and disclosures work without JavaScript.

The exporter builds smaller copies of the three local fonts from all routes,
including project illustrations and collapsed text. It keeps the variable font
axes and stores the licence in `font-notices.txt`. When adding text generated
only in JavaScript, include any new characters in the export step. The verifier
prints the estimated compressed homepage size so changes are visible in CI.

## Reading the page

The homepage opens with three projects. About shows the current role, published research,
the hackathon win and the degree before the longer lists. The Open source section
includes every merged change in the exported HTML. Link directly to `#open-source`,
`#projects`, `#about`, `#contact` or an experiment such as `#rollword`.
Older paths still serve the full sections. The original `#resume` link
goes to About.

On desktop [wheel pacing](src/components/sections/pace.ts) eases vertical pixel
deltas while preserving fine adjustments. Changing direction discards the
remaining glide. Touch, keyboard, zoom, the pull request reader and reduced
motion use browser scrolling. On phones, project rows use a little more space
based on the small viewport height so the reading interval stays stable while
the browser controls retract.

The four illustrated topics through Measurement start open. Models & charts
and Data & simulation start closed. Each heading toggles independently with
a click, a tap, Enter or Space, including without scripts. Six marks beside
the index heading reflect the open groups. Phone illustrations reuse the
same drawings as the desktop margin.

The featured project links come from the catalog. The short captions and
evidence links live in [catalog.tsx](src/components/sections/catalog.tsx).
On wide screens the three SVGs share an eight-second sequence in [figures.css](src/app/figures.css).
On tablets each diagram sits beside its caption. On phones it takes the full column.
Both narrower layouts start each demonstration independently when 40% of its figure enters the viewport.
Pause restores the still diagrams. The sequence sleeps outside the viewport
and stays off when the reader requests reduced motion. The diagram captions
and project links work in every state.

The [Open source section](src/components/sections/patches.tsx) shows three merged
pull requests and a soft preview of the next one. After the first movement the
fade shifts to the top. On phones the rows scroll with the document in both
directions. The heading, links and a narrow blur stay in place while the rows
pass between them. [The controls](src/components/sections/dial.ts) track which
entries are in view. The browser moves the text even if the script is busy. The Projects link in the main navigation skips the section.

Shorter phone screens show two rows when three would not fit.
If even two would be too tall, the list scrolls vertically inside the section. On desktop a wheel gesture over the rows moves the list, and a
page scroll already in progress passes over it. The arrow buttons and keyboard
work in both layouts. A link such as `#pr-v-36276` reveals a specific change.
Printing and browsing without scripts expose every link.

The [Harris mark](src/components/sections/harris-mark.png) is the original
[256 px asset](https://cdn.prod.website-files.com/68472e01f4437c169718f13f/68a71f4e7551e701d99f051c_Harris-Favicon-256x256.png)
from [Harris](https://www.harriscomputer.com/). It identifies the employer.
The adjacent text supplies the name.

Each remaining experiment has a drawing in [sketches.tsx](src/components/sections/sketches.tsx).
When you change the featured set, check the drawings and the counts in
the export test. Keep explanations in the text so every result is readable
without motion, JavaScript or the illustration.

## Updating the catalog

Edit [catalog.json](src/data/catalog.json) once for the website and GitHub
profile. Use the project directory name as the slug. Check each contribution
against the merged change before adding its repository and pull request number.

```sh
npm run lint
npm run typecheck
npm run build
node scripts/verify.mjs
```

With GitHub CLI installed, `node scripts/verify.mjs --upstream` also compares
the lists to public GitHub data. It makes no edits. Review new changes and
write their summaries before publishing.

`node scripts/profile.mjs` prints the profile README. Review its diff against
[the profile repository](https://github.com/pranay0703/pranay0703) before
committing it there. Pages checks the exported indexes on each deployment.
The same source serves the primary site and the older project URL. Each
build derives its base path from the GitHub Actions repository name.

## Testing the reading path

With a local preview running and Playwright CLI available, use a fresh session.
Replace the address below if the server is using a different port.

```sh
playwright-cli -s=portfolio-test open http://127.0.0.1:3000/
playwright-cli -s=portfolio-test run-code "$(cat scripts/reading-path.js)"
playwright-cli -s=portfolio-test close
```

The check exercises playback and the contribution button by keyboard, opens the index,
measures common targets across four widths and four text sizes, and follows
bookmarks into hidden content. Also inspect the normal motion by hand.
