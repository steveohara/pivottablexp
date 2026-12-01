# README, examples and types stay in step with the code

This is a standing instruction. A change is not finished until the README describes it, an example shows it and the types match.

## README (`README.md`)

The README is for developers who use the plugin and for whoever builds and maintains it. Update it in the same change whenever you:

- add or change an **option**, a **method**, a **utility** on `$.pivotUtilities`, a **file** in `dist/` or a **global** the files rely on;
- change how a **feature behaves** (defaults, ordering, what is saved, keyboard shortcuts, what is rendered);
- change an **install, build, test or release step** (`npm` scripts, Node version, new tooling);
- add a **locale or renderer**, or change which jQuery versions are supported.

Keep the existing structure and the sections that are new to PivotTableXP (`pivotUI()` extra options, `pivotViewer()`, build and test). The commands
in the README must work exactly as written on a clean checkout. If you changed them, run them for real (`npm ci`, `npm run build`,
`npm test`).

## Examples (`examples/`, and `index.html` at the root)

The examples are a static site for GitHub Pages. The README ("Adding or changing an example") has the steps.

- A new visible feature gets an example page, or a change to the closest existing one. Every page needs an entry in
  `examples/assets/examples.js`, which is the single source for the gallery, the landing page, the page titles and the previous and next
  links. `tests/examples-site.spec.ts` fails if a page, an entry or a thumbnail is missing.
- Every page links `../dist/pivottablexp.css` and then `../dist/pivottablexp.modern.css` as files. Never embed a widget style in a page or
  copy it into `site.css`. A look-and-feel change is made in `src/css/pivottablexp.modern.css`, and the thumbnails of every page are retaken.
- A page holds only its demo and its own script. `assets/site.js` builds the header, intro, code listing and pager around it, and
  `assets/site.css` styles it. Do not copy those into a page. `viewer.html` is the one standalone page (it saves copies of itself).
- The site is published by the `pages` job in `.github/workflows/ci.yml`, and it publishes only `index.html`, `examples/` and `dist/`.
  A page must not load anything from outside those (a test checks it), so put a new asset under `examples/assets/`.
- Every page (the landing page, the gallery and each example) carries the site icon as an embedded `<link rel="icon">` in its `<head>`, written
  by `node scripts/examples-site.mjs favicon` from `examples/assets/favicon.svg`. Run it after adding a page. `tests/examples-site.spec.ts` checks it.
- Every link and asset in the site is relative, so it works under `/<repository>/` on GitHub Pages. Never write an absolute path
  such as `/dist/pivottablexp.js`.
- Load jQuery and the chart libraries from the CDN versions the other pages use. No analytics or other tracking, ever.
- A change to `site.css`, `site.js` or a demo means: run `node scripts/examples-site.mjs check`, retake the thumbnails of the pages
  affected (`... thumbnails <id>`), and look at screenshots (`... shot`) in the light and dark themes and at phone width.
- An example must load with no console errors. Check it in a real browser (see `testing.md`) and look at a screenshot.
- Made-up data only. Never real names, emails or exported data (the Canadian Parliament data that came with PivotTable.js is the exception).

## Types and comments

- Public options and types in `src/types.ts` (and `viewer.ts` for the viewer) have a doc comment saying what they do and the
  default. A new option without one is not finished.
- The typings in `dist/types/` come from the build; check the generated `.d.ts` for a new export.
- Comments explain why, not what. Keep a short comment on anything that works around a browser, jQuery or library quirk.

## Versions and changelog

- The version lives in `package.json` and `bower.json` and stays in step. Do not bump it unless asked.
- There is no changelog file today. Put a short note of what changed and what could break users in the summary for the developer.

## Do not

- Do not edit files in `dist/` by hand, and do not rewrite the text carried over from PivotTable.js beyond what the change needs.
- Do not copy text from other sites. Link to it.
