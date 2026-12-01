# PivotTableXP: what it is and who it is for

PivotTableXP is a JavaScript pivot table library (a jQuery plugin) with a drag and drop UI, written in TypeScript. It started as
a fork of PivotTable.js by Nicolas Kruchten (version 2.23.0) and is now a standalone project: `origin` is
`steveohara/pivottablexp`, there is no `upstream` remote, and the original has had no activity since January 2024. The git history
was deliberately reset to a single commit at version 1.0.0, so it does not hold the original commits. Credit for them is given in
the README's lineage and attribution section and in `LICENSE.md`. It keeps the original's API and adds first-class "viewer"
features: remembered UI state, saving a page with its state embedded, keyboard shortcuts and fitting the table to the window.

The licence is MIT. `LICENSE.md` keeps the original copyright notice (the licence requires it) and adds one for the new work.
Always keep the lineage and attribution in the README, and never describe PivotTable.js as anything but the original project.

## Who uses it

- **Developers embedding it in a page** with script tags (the main case), or importing it from npm as an ES module or CommonJS.
- **The owner of this project**, who uses it as a general purpose data viewer: a self-contained HTML page with the data inline, opened in a
  browser, saved again with its current state (`$.fn.pivotViewer`).
- **People using those pages:** they drag attributes between areas, filter values, pick a renderer and read or export the result.
  Mostly desktop, sometimes touch (jquery-ui-touch-punch).

## Compatibility rules (not optional)

- **The public surface does not move.** It stays compatible with PivotTable.js 2.x, so pages move over by changing file names.
  `$.fn.pivot`, `$.fn.pivotUI`, `$.fn.pivotViewer`, `$.fn.heatmap`, `$.fn.barchart`,
  `$.pivotUtilities` and everything on it keep their names, options, defaults and meaning. A new option is off (or changes
  nothing) unless asked for. A breaking change needs a major version.
- **The file names in `dist/` are part of the API.** Pages load `pivottablexp.js`, `pivottablexp.css`, `pivottablexp.c3_renderers.js`,
  `pivottablexp.<locale>.js` and so on with script tags and rely on globals: jQuery as `jQuery`, and c3, d3 (version 3), Plotly or
  google when the matching renderer is used. Do not rename a file or a global.
- **jQuery 1.9 to 4, with jQuery UI sortable 1.11 to 1.14.** The code must run on all of them in a browser. See `tech.md` for the
  jQuery APIs that are off limits.
- **Plugins are optional files.** Renderers, locales and the viewer attach themselves to `$.pivotUtilities` or `$.fn` after
  `pivottablexp.js` has loaded. The core must never depend on one of them.
- **`pivottablexp.jp.js` registers the locale key `ja`.** That is how it always behaved; keep it.
- **The UI stays usable without a mouse where it already is.** Real `<button>`, `<select>` and `<input>` elements, no hover-only
  behaviour, no information carried by colour alone (the filtered-attribute highlight also has the count in the filter box).
  Do not make the UI worse for keyboard or touch use.
- **Every popup works from the keyboard like any other popup**: it can be opened with Enter or Space, closes with Esc or a click outside it
  (both cancel what was not applied, and a click outside leaves the focus where the click put it), applies with Enter in its text field,
  and gives the focus back to what opened it (only if the focus was inside).
  The filter box in `src/ui.ts` is the model, and `tests/filter-box.spec.ts` checks it. A new popup does the same and gets the same tests.
- Plain, short wording in anything a person reads. UK English (colour, behaviour, licence, organise).

## Decisions already made (do not undo without asking)

- **`dist/pivottablexp.css` is the original PivotTable.js look and does not change.** It is what every existing app uses. The modern look is a separate, optional file,
  `dist/pivottablexp.modern.css` (source `src/css/pivottablexp.modern.css`), and all the examples use it. It is where the look and feel is improved
  over time. It must never style anything that is not a PivotTable element (a test enforces it), and its tokens are all `--pvt-*`.
- **TypeScript in strict mode.** Not CoffeeScript, not plain JavaScript (the trade-off was discussed: types cost little at
  runtime because they compile away, and `tsc` caught real bugs during the port).
- **jQuery stays.** Moving off jQuery would break every page that uses the plugin API and is a separate project.
- **`dist/` is committed**, rebuilt in the same change as the source, and CI fails when it is stale.
- **jQuery is a peer dependency** (`>=1.9`). The package has no runtime dependencies.
- **Aggregators keep their state private** (closures). Only `inner` is public, on the "fraction of" aggregators.
- **Saved UI state is a whitelist** (`extractState`: rows, cols, vals, orders, filters, aggregator and renderer names). Never
  save data records, functions or other options to `localStorage`.
- **Saved pages embed their state** in `<script type="application/json" id="pivotState">`, with `<` escaped.
- **The viewer turns only plain `http(s)` anchors into links** (`<a href="https://...">text</a>`), built with `.attr()` and `.text()`.
- **Viewer shortcuts** are Ctrl or Cmd with S (save a copy), R (reset) and H (show or hide controls). They are configurable and
  can be switched off.
- **Standalone, not a fork.** The name is PivotTableXP, the package and every built file are `pivottablexp.*`, and the first release
  is 1.0.0. Do not add the original's repository as a remote or describe this project as a fork in anything a visitor reads, other
  than in the lineage and attribution section.

## Scope

- Do what was asked. Do not add features, options or refactors that were not requested. If something nearby is wrong or would
  help, say so and offer it.
- When a request leaves a real choice open (a default, a name, who it affects), pick the sensible default, build it, and
  **state the assumption clearly** in the summary so it is easy to change.
- Ask first when the choice is consequential or hard to reverse (a breaking change, deleting files, rewriting history, changing
  the build outputs or the supported jQuery range).
