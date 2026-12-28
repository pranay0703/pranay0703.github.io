# Venkata Pranay Bathini

[Portfolio](https://pranay0703.github.io/) · [Projects](https://pranay0703.github.io/projects/) · [Open source](https://pranay0703.github.io/open-source/)

The site is a Next.js static export. Use Node 22 and run `npm ci` followed by
`npm run dev` for a local preview.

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
