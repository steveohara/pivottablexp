# How the code is built

## Shape of the project

| Path | What it is |
|---|---|
| `src/pivot.ts` | The entry point of the library. Sets `$.pivotUtilities`, defines `$.fn.pivot` and imports `ui.ts`. Also the public exports of the ES module. |
| `src/types.ts` | The public types and the global `JQuery` / `JQueryStatic` augmentation (`pivot`, `pivotUI`, `heatmap`, `barchart`, `pivotUtilities`). |
| `src/utils.ts`, `derivers.ts`, `aggregators.ts` | Sorting (`naturalSort`, `sortAs`, `getSort`), number formatting, derived attributes and aggregator templates. |
| `src/pivotdata.ts`, `state.ts` | The data model (`PivotData`) and the saved UI state (`extractState`, `loadState`, `saveState`, `clearSavedState`). |
| `src/table_renderer.ts`, `postprocess.ts`, `renderers.ts`, `locales.ts` | The table renderer, heatmap and barchart, the built-in renderers and the English locale. |
| `src/ui.ts` | `$.fn.pivotUI`: the drag and drop UI. |
| `src/export.ts` | The CSV and Excel download of the table as shown (`pivotGrid`, `toCsv`, `toXlsx`, `exportGrid`). Part of the core; the buttons are made by `ui.ts` and are off unless `exportFormats` is set. SheetJS (global `XLSX`) is never bundled. |
| `src/viewer.ts` | `$.fn.pivotViewer`: remembered state, save to file, shortcuts, fit to window. An optional plugin. |
| `src/*_renderers.ts` | Optional renderer plugins (c3, d3, gchart, plotly, export). |
| `src/locales/<xx>.ts` | One file per translation, built as `dist/pivottablexp.<xx>.js`. |
| `src/vendor.d.ts` | Hand-written minimal types for c3, d3 (version 3), Plotly, Google Charts and the File System Access API. |
| `src/css/` | The stylesheets. The build copies and minifies them into `dist/`. `pivottablexp.css` is the original look (do not restyle it), `pivottablexp.modern.css` is the optional modern look, `pivottablexp.viewer.css` is layout only for the viewer. |
| `scripts/build.mjs` | The build: Vite library mode, one UMD file per entry plus a minified one, an ES module of the core, and the CSS. |
| `tests/` | Vitest specs (`*.spec.ts`), run in jsdom. `setup.ts` loads jQuery UI. |
| `dist/` | Built output, committed. Never edited by hand. |
| `examples/`, `index.html` | The examples site for GitHub Pages: the landing page, the gallery, 28 example pages. `examples/assets/` holds `examples.js` (the list), `site.js`, `site.css` and `thumbs/` (generated). |
| `scripts/examples-site.mjs` | `thumbnails`, `check` and `shot` for the examples site, with headless Chrome and a temporary local web server, and `favicon`, which embeds `examples/assets/favicon.svg` in every page's `<head>` (no Chrome needed). |
| `.github/workflows/ci.yml` | Typecheck, lint, format check, tests, build, then fails if `dist/` changed. On `master`, once those pass, its `pages` job publishes `index.html`, `examples/` and `dist/` (only those) to GitHub Pages. |
| `.kiro/steering/` | These rules: the **source of truth** for every coding agent. `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `opencode.json` and `.github/copilot-instructions.md` only point here. When a steering file is added, renamed or removed, update both lists in `AGENTS.md` (`tests/agent-instructions.spec.ts` checks). |

Commands: `npm run build`, `test`, `typecheck`, `lint`, `format`, `format:check`, `check`, `serve`.

## TypeScript conventions

- Strict mode, no unused locals or parameters. Fix the type; do not silence the compiler.
- Records come from CSV, JSON and HTML, so they are untyped. Use the `Value` and `PivotRecord` aliases from `types.ts`. A real
  `any` is allowed only where a third-party library has no useful type (the chart renderers), with a file-level
  `eslint-disable` and a reason.
- Import jQuery as `import $ from "jquery"`. Never use a global `$` or `jQuery` in `src/` (the build maps the import to the
  global in the browser files).
- A new jQuery method (`$.fn.something`) is declared in the global `JQuery` interface, in `types.ts` for the core or in its own
  file for a plugin. Write it as a standalone function and a thin `$.fn` wrapper, not by aliasing `this`.
- A new public option goes in `PivotUIOptions` (or the matching interface) with a doc comment, defaults to off, and is
  documented in the README.
- A new source file that should ship becomes an entry in `scripts/build.mjs` (locales are found automatically).

## jQuery compatibility

The code runs on jQuery 1.9 to 4. Do not use anything jQuery 4 removed:

- `.bind()`, `.unbind()`, `.delegate()`: use `.on()` and `.off()`.
- `$.isFunction`, `$.isArray`, `$.isNumeric`, `$.trim`, `$.type`, `$.now`: use `typeof`, `Array.isArray`, `isNumeric` from
  `utils.ts`, `String.prototype.trim` and `Date.now`.
- Use `.prop("checked", ...)`, not `.attr("checked", ...)`.
- The sortable widget is the only jQuery UI dependency. Do not add another.

## DOM and security

- **Records and attribute values are untrusted.** Put them in the page with `.text()`, `textContent` or `.attr()`, never with
  `.html()` or `innerHTML`.
- Locale strings and a few labels (`totals`, `tooMany`, the button names) are HTML by design, because translations use entities.
  They come from the developer, never from data.
- `viewer.ts` is the model for turning text into something clickable: a strict pattern, then the element built from parts.
- The table renderer builds elements with `document.createElement` in a tight loop for speed. Do not rewrite it with jQuery.
- `PivotData.processRecord` is called once per record. Keep allocations out of it.

## The modern stylesheet (`src/css/pivottablexp.modern.css`)

- It is the place to improve the look and feel. Change it there, run `npm run build`, and look at screenshots of the examples in both
  themes (`node scripts/examples-site.mjs shot ...`), at phone width, and in the states a screenshot of a page does not show: a filter
  box open, an attribute being dragged, a filtered attribute.
- Every selector must be a `.pvt*` or `.ui-sortable*` class, `[data-pvt-theme]`, or (only for `--pvt-*` tokens) `:root`.
  `tests/modern-css.spec.ts` fails otherwise. Never style `body`, `a`, `button` or any other bare element, and never set `color-scheme`
  on the page.
- All of it sits inside `@supports (color: light-dark(white, black))`, so an older browser keeps `pivottablexp.css` as it is.
- Colours are tokens that use `light-dark()`, so the dark theme needs no second set. A value that is not a colour (the heatmap filter)
  is switched by `data-pvt-theme` and `prefers-color-scheme` instead.
- Prefer a token to a literal value, and add a token (documented in the README table) when a value is worth changing.
- Heatmap and barchart cells colour themselves with inline styles, so they are matched by attribute selectors on `style`. The browser
  stores the colours as `rgb(...)`, not as the names the renderer writes.
- It loads after `pivottablexp.css`. Where a `pivottablexp.css` rule is as specific, the later file wins, so keep that order in every page.

## Build and plugins

- Every entry becomes a UMD file (`dist/<name>.js` and `.min.js`, with source maps) with `jquery` mapped to the global
  `jQuery`, `c3` to `c3`, `d3` to `d3` and `plotly.js` to `Plotly`. These libraries are never bundled.
- The core also ships as an ES module (`dist/pivottablexp.mjs`) and as typings (`dist/types/`, from `tsc -p tsconfig.build.json`).
- The build target is ES2018.
- A plugin attaches to `$.pivotUtilities` (renderers as `c3_renderers`, `plotly_renderers` and so on) or to `$.fn`, and must work
  when loaded after `pivottablexp.js` by a script tag.
- A locale sets `$.pivotUtilities.locales.<key>`. Optional chart translations are added only when that renderer file is loaded.

## Dependencies

- No runtime dependencies. `jquery` is a peer dependency (`>=1.9`). Everything else is a dev dependency.
- Do not add a dependency without a reason that is stated in the change. It must be freely distributable (MIT, Apache-2.0,
  BSD or similar). Prefer the platform to a package.
- Keep dev dependencies current. TypeScript stays on 6.x until `typescript-eslint` supports 7.
- Node 20.19 or later (`engines`).
- The chart libraries are not dependencies and have no `@types` packages. Extend `src/vendor.d.ts` instead.
