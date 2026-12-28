# Venkata Pranay Bathini

[Portfolio](https://pranay0703.github.io/) · [Projects](https://pranay0703.github.io/#projects) · [Open source](https://pranay0703.github.io/#open-source)

The site is a Next.js static export. Use Node 22 and run `npm ci` followed by
`npm run dev` for a local preview.

## Reading the page

The homepage shows three projects and three merged changes before the full
index. Every entry is in the exported HTML. Link directly to `#open-source`,
`#projects`, `#about`, `#contact` or an experiment such as `#rollword`.
Older paths still serve the full sections. The original `#resume` link
goes to About.

Each topic uses a native disclosure. Visitors can open one or several
topics without scripts. The optional “Expand all” control opens the whole
project list. The mobile drawing uses the same SVG as the desktop margin.

The featured project links come from the catalog. The short captions and
evidence links live in [catalog.tsx](src/components/sections/catalog.tsx).
The three SVGs share an eight-second sequence in [figures.css](src/app/figures.css).
Pause restores the still diagrams. The sequence sleeps outside the viewport
and stays off when the reader requests reduced motion. The diagram captions
and project links work in every state.

The [contribution list](src/components/sections/patches.tsx) uses one
disclosure button. The short marks count actual changes. Each merged change
has a permanent link, such as `#pr-v-36276`. A direct visit reveals the
relevant group. With scripting disabled all fixes are visible.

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
