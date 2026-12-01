[![license](images/license.svg)](LICENSE.md)

# PivotTableXP

PivotTableXP is a pivot table library for the browser, with drag and drop, heatmaps and charts. It is a jQuery plugin, written in TypeScript.

PivotTableXP is based on [PivotTable.js](https://github.com/nicolaskruchten/pivottable) by Nicolas Kruchten. It started from version 2.23.0 of that library and has since changed so much that it is now a standalone project, with its own name, build and version numbers. The original has had no activity since January 2024. PivotTableXP keeps its API, so pages written for it move over with little change. See [Lineage and attribution](#lineage-and-attribution) and [What is different from PivotTable.js](#what-is-different-from-pivottablejs).

**PivotTableXP is not published anywhere yet.** It is not on [npm](https://www.npmjs.com/), [CDNJS](https://cdnjs.com/), [Bower](http://bower.io/) or [Packagist](https://packagist.org/). The packages called `pivottable` on those sites are the original PivotTable.js, not this library. To use PivotTableXP, see [How do I load the code?](#how-do-i-load-the-code).

The original PivotTable.js can be used with [Python/Jupyter](https://github.com/nicolaskruchten/jupyter_pivottablejs) and [R/RStudio](https://github.com/smartinsightsfromdata/rpivotTable), and has a [React port](https://github.com/plotly/react-pivottable). They use the original library, not PivotTableXP.

## Lineage and attribution

PivotTableXP began as a fork of [PivotTable.js](https://github.com/nicolaskruchten/pivottable), which Nicolas Kruchten created with the contributors listed on [its contributors page](https://github.com/nicolaskruchten/pivottable/graphs/contributors). It was forked at version 2.23.0. The code has since been changed so much, and the original is so quiet (its last commit, on 6 January 2024, was a change to its README), that PivotTableXP now stands on its own, with a fresh git history that starts at version 1.0.0. The original commits, and the credit for them, are in the original repository.

PivotTable.js is released under the MIT licence, and so is PivotTableXP. The original copyright notice is kept in [LICENSE.md](LICENSE.md), as the licence requires, with a second line for the work done here. PivotTable.js is the name of the original project, and PivotTableXP uses a different name so that the two are not confused.

Thanks to Nicolas Kruchten, Datacratic and the other contributors to PivotTable.js, whose work this is built on.

## What is different from PivotTable.js

* **Its own name and numbers.** The package is `pivottablexp`, every built file is called `pivottablexp.*`, and the first release is version 1.0.0. The API is unchanged (`$.fn.pivot`, `$.fn.pivotUI`, `$.pivotUtilities`, the `pvt` class names), so moving a page over mostly means changing the file names it loads:

| PivotTable.js | PivotTableXP |
|---|---|
| `pivot.js`, `pivot.min.js` | `pivottablexp.js`, `pivottablexp.min.js` |
| `pivot.css` | `pivottablexp.css` |
| `pivot.<xx>.js` (a translation) | `pivottablexp.<xx>.js` |
| `c3_renderers.js`, `d3_renderers.js`, `export_renderers.js`, `gchart_renderers.js`, `plotly_renderers.js` | the same names with the `pivottablexp.` prefix |

* **TypeScript, not CoffeeScript.** All of the source (the core, the renderers, the locales and the tests) is strict TypeScript under `src/`. The core is split into modules (`utils`, `aggregators`, `pivotdata`, `state`, `table_renderer`, `ui` and so on) instead of one file. Typings for the public API are generated into `dist/types/`.
* **A new build and test setup.** [Vite](https://vite.dev/) builds `dist/`, [Vitest](https://vitest.dev/) runs the tests (the original 67 specs were ported), and [ESLint](https://eslint.org/), [Prettier](https://prettier.io/) and a GitHub Actions workflow check every change. Gulp, the Gulp plugins and the browser-based Jasmine page are gone. See [How can I build the code and run the tests?](#how-can-i-build-the-code-and-run-the-tests).
* **jQuery 4 ready.** The code no longer uses `.bind()`, `$.isFunction`, `$.isArray` or `$.isNumeric`, which jQuery 4 removed. jQuery is now a peer dependency (`>=1.9`) rather than a dependency.
* **New features.** `sortAttributes` and `storageKey` options for `pivotUI()`, and a new `pivotViewer()` plugin that remembers the state of the table, saves a page with its state embedded, adds keyboard shortcuts and fits the table to the window. See [`pivotUI()`](#pivotui) and [`pivotViewer()`](#pivotviewer).
* **An optional modern look.** `dist/pivottablexp.modern.css` restyles the interface, the table and the charts, with a dark theme, tokens you can change and a few modern touches. It is a separate file: pages that do not include it look as they always did. See [The modern look](#the-modern-look).
* **A keyboard-friendly filter box.** The arrow beside an attribute is now a button you can Tab to, and the filter box closes with Esc. See [The filter box and the keyboard](#the-filter-box-and-the-keyboard).
* **Changes to `dist/`.** The core also ships as an ES module (`pivottablexp.mjs`). New files are `pivottablexp.viewer.js`, `pivottablexp.viewer.css`, `pivottablexp.modern.css` and `types/`. The test bundle `pivot_spec.js` is no longer built. The locale sources moved from `locales/` to `src/locales/`, and the stylesheets from `dist/` to `src/css/`.
* **Small behaviour changes.** The built-in aggregators keep their state private, so code that read a field such as `.count` or `.sum` from an aggregator needs changing. The filter checkboxes are set with the `checked` property rather than the attribute.

## What does it do?

PivotTableXP's basic function is to enable data exploration and analysis by turning a data set into a summary table and then optionally adding a true 2-d drag'n'drop UI to allow a user to manipulate this summary table, turning it into a pivot table, very similar to the one found in older versions of Microsoft Excel with a bunch of extra developer-oriented features and some visualization effects. With [optional add-ons](https://github.com/nicolaskruchten/pivottable/wiki/Optional-Extra-Renderers), the summary table can be rendered as various kinds of charts, turning the pivot table into a pivot chart.

![image](images/animation.gif)

The animation above is based on the [Canadian Parliament 2012 dataset example](https://pivottable.js.org/examples/fully_loaded.html).

## Where are the demos/examples?

The [live examples](https://steveohara.github.io/pivottablexp/) are published from the [`examples`](examples) folder, which is a small site: a landing page (`index.html` at the root of the repository), a searchable gallery with a thumbnail for each example (`examples/index.html`), and 26 example pages. Each page shows a live demo and the code that built it, in a light or dark theme (it follows your system, with a switch in the header). They all use the files in `dist/`, so they run PivotTableXP.

To look at them locally, run `npm run serve` (see [How can I build the code and run the tests?](#how-can-i-build-the-code-and-run-the-tests)). The pages need an internet connection, because they load jQuery and the chart libraries from a CDN. Start with `examples/viewer.html`, which shows the features that are new in PivotTableXP.

### The examples site on GitHub Pages

The examples are published at **https://steveohara.github.io/pivottablexp/**. The site is the landing page, the `examples` folder and the `dist` folder, and nothing else of the repository. Every link in it is relative, so it works under the `/pivottablexp/` sub-path.

It is published by the `pages` job in `.github/workflows/ci.yml`. The job runs on every push to `master`, but only after the checks (the type check, lint, tests, build and the check that `dist` is up to date) have passed. To publish your own copy of the repository:

1. On GitHub, open the repository's Settings, then Pages.
2. Under Build and deployment, set the source to "GitHub Actions".
3. Push to `master`. The site appears at `https://<your user name>.github.io/<repository name>/` a minute or so later.

The built files are served from the same site (for example `/dist/pivottablexp.min.js`). They are not versioned there, and they change with every push, so copy them into your project instead of linking to them. To test a published site, run `SITE_URL=https://<your user name>.github.io/<repository name> node scripts/examples-site.mjs check`.

### Adding or changing an example

* Copy an existing page in `examples/`. Keep the three shared lines at the top of its `<head>` (`assets/site.css`, `assets/examples.js`, `assets/site.js`), with `site.js` before jQuery, and the two library stylesheets (`../dist/pivottablexp.css`, then `../dist/pivottablexp.modern.css`). The look of the widget is never written into a page or into `site.css`: it belongs in `src/css/pivottablexp.modern.css`. The page needs only its demo (an element such as `<div id="output">`) and its own `<script>`. The header, the intro, the code listing and the previous and next links are built for you.
* Add an entry to `examples/assets/examples.js` (title, summary, category and the libraries it uses). The order of that list is the order of the previous and next links.
* Retake the thumbnails and check the pages: `node scripts/examples-site.mjs thumbnails <id>` and `node scripts/examples-site.mjs check <id>`. These need Chrome (set `CHROME` to its path if it is not found) and use a temporary local web server.
* `node scripts/examples-site.mjs shot /examples/<id>.html out.png 1280 900 dark` takes a screenshot of one page, in the `light` or `dark` theme.
* `examples/viewer.html` is deliberately not wrapped by the site script, because it saves copies of itself.

The upstream project hosts more demos. They run the original library, not PivotTableXP, but the API is the same:

* [the upstream examples page](https://pivottable.js.org/examples/index.html)
* [a JSFiddle where you can play with the code](https://jsfiddle.net/nicolaskruchten/kn381h7s/)
* [a simple demo running on the "Canadian Parliament 2012" dataset](http://nicolaskruchten.github.io/pivottable/examples/mps_prepop.html)
* [fully-loaded demo running on the 700+ datasets that ship with R](https://pivottable.js.org/examples/rcsvs.html)
* [fully-loaded demo where you provide your own CSV file for input](https://pivottable.js.org/examples/local.html)

## Why is it good?

* it's lightweight: the core (without chart support) is a few small TypeScript modules that compile down to a single 9kb file of Javascript minified and gzipped, and depends only on jQuery and jQueryUI's 'sortable'
* it works wherever jQuery and jQueryUI work: it avoids everything removed up to jQuery 4, and is tested with jQuery 1.11.2 and jQueryUI 1.11.4 (in a browser), and with jQuery 4.1 and jQueryUI 1.14 (in the test suite)
* it works acceptably fast in Chrome on commodity hardware up to around a hundred thousand records, depending on the cardinality of the attributes (the original project's measurement, not repeated for PivotTableXP)
* its UI is [localizable](https://github.com/nicolaskruchten/pivottable/wiki/Localization)
* its layered architecture allows for summary table generation with or without the pivot table UI around it (if you don't use the UI, then there is no dependency on jQueryUI)
* it works with common [input formats](https://github.com/nicolaskruchten/pivottable/wiki/Input-Formats)
* its [derived attributes](https://github.com/nicolaskruchten/pivottable/wiki/Derived-Attributes) can be created on the fly based on the whole input record by passing in a function
* its complex [aggregation functions](https://github.com/nicolaskruchten/pivottable/wiki/Aggregators) can compute values based on the whole input record (e.g. weighted averages)
* it has built-in support for basic heatmap and bar chart [renderers](https://github.com/nicolaskruchten/pivottable/wiki/Renderers), and [optional extra renderers that add charting or TSV export support](https://github.com/nicolaskruchten/pivottable/wiki/Optional-Extra-Renderers)
* its extension points allow aggregation functions, table output, UI and visualizations to be tailored to specific applications
* it works on mobile devices with [jQuery UI Touch Punch](http://touchpunch.furf.com/)
* it has a test suite (`npm test`)
* it is typed: the typings in `dist/types/` describe the options, the aggregators and the renderers
* its page-level features (remembered state, saving a page with its state, shortcuts) are in the optional [`pivotViewer()`](#pivotviewer) plugin

## How do I use the UI?

PivotTable.js implements a pivot table drag'n'drop UI similar to that found in popular spreadsheet programs. You can drag attributes into/out of the row/column areas, and specify rendering, aggregation and filtering options. There is a [step-by-step tutorial](https://github.com/nicolaskruchten/pivottable/wiki/UI-Tutorial) in the wiki.

## How do I load the code?

PivotTable.js implements the [Universal Module Definition (UMD)](https://github.com/umdjs/umd) pattern and so should be compatible with most approaches to script loading and dependency management: direct script loading, or [RequireJS](http://requirejs.org/), [Browserify](http://browserify.org/) and similar. The core also ships as an ES module.

Because PivotTableXP is not on npm, Bower or a CDN, you get the files in one of these ways:

1. **Copy the files you need from [`dist`](dist)**, which is committed to this repository, into your project. This is the simplest way.
2. **Install from GitHub** with `npm install github:steveohara/pivottablexp`. The package contains the `dist` folder, and `jquery` is a peer dependency that you install yourself.
3. **Clone the repository and build it** with `npm ci` and `npm run build` (see [How can I build the code and run the tests?](#how-can-i-build-the-code-and-run-the-tests)).

If you are loading the scripts directly (as in the [examples](examples)), you need to:

1. load the dependencies:
    1. jQuery in all cases
    2. jQueryUI for the interactive `pivotUI()` function (see below)
    3. D3.js (version 3), C3.js, Plotly and/or Google Charts if you use [charting plugins](https://github.com/nicolaskruchten/pivottable/wiki/Optional-Extra-Renderers)
2. load the PivotTable.js files:
    1. `pivottablexp.min.js` and `pivottablexp.css`
    2. any plugins you wish to use

The dependencies can be loaded from your own project or from a CDN such as [CDNJS](https://cdnjs.com/) (the [examples](examples) do this). The PivotTable.js files are always loaded locally, from wherever you put them.

Each file in `dist` has a minified version (`.min.js`, `.min.css`) and a source map. The files are:

| File | What it is |
|---|---|
| `pivottablexp.js` | The core: `pivot()`, `pivotUI()`, `$.pivotUtilities`, the table, heatmap and barchart renderers. A UMD file that uses the global `jQuery`. |
| `pivottablexp.mjs` | The same core as an ES module, for bundlers. It imports `jquery`. |
| `pivottablexp.css` | The styles of the UI and the table. |
| `pivottablexp.modern.css` | An optional, modern look and feel for the UI, the table and the charts. See [The modern look](#the-modern-look). |
| `pivottablexp.viewer.js` and `pivottablexp.viewer.css` | The optional [`pivotViewer()`](#pivotviewer) plugin and its layout (the look comes from `pivottablexp.modern.css`). |
| `pivottablexp.c3_renderers.js`, `pivottablexp.d3_renderers.js`, `pivottablexp.gchart_renderers.js`, `pivottablexp.plotly_renderers.js`, `pivottablexp.export_renderers.js` | Optional renderers. Load each after `pivottablexp.js`, and after its library. |
| `pivottablexp.<xx>.js` | A translation (`cs`, `da`, `de`, `es`, `fr`, `it`, `jp`, `nl`, `pl`, `pt`, `ru`, `sq`, `tr`, `zh`). Load it after `pivottablexp.js`. Note that `pivottablexp.jp.js` registers the locale `ja`. |
| `types/` | TypeScript declarations (`types/pivot.d.ts` is the entry point). |

Using the ES module from a bundler looks like this. Importing it adds `pivot()` and `pivotUI()` to the jQuery you import:

```javascript
import $ from "jquery";
import "pivottable";
```

## The modern look

`pivottablexp.css` is unchanged, so an app that uses it looks exactly as it always did. To opt in to the new look, load `pivottablexp.modern.css` after it:

```html
<link rel="stylesheet" href="dist/pivottablexp.css">
<link rel="stylesheet" href="dist/pivottablexp.modern.css">
```

What it does:

* The attributes are pills, the areas are soft panels, and the table has clean lines, tabular numerals, a row highlight under the pointer and quiet totals.
* Dragging is clearer: the dragged pill lifts, the area it will land in lights up, and the landing place is a dashed pill.
* The filter box fades in, with a search box, tidy check lists and an accent Apply button.
* The heatmap is calmer, the table barchart uses the accent colour, and the optional C3 and treemap output follows the theme.
* It follows the system's light or dark theme, and honours reduced motion.

It never styles anything that is not a PivotTable element. The only rules outside `.pvt*` classes are design tokens on `:root`, and a test (`tests/modern-css.spec.ts`) fails if that ever changes.

**Changing the look.** Every colour, size and speed is a `--pvt-*` token. Set it on `:root` for the whole page, or on any element that contains the widget for just that one:

```css
.reports {
  --pvt-accent: #0f766e;
  --pvt-radius: 8px;
  --pvt-font: "Inter", sans-serif;
}
```

| Token | What it sets |
|---|---|
| `--pvt-font`, `--pvt-font-size` | The font (the page's own by default) and the size, 14px by default. |
| `--pvt-text`, `--pvt-muted` | Text, and quieter text such as labels and counts. |
| `--pvt-surface`, `--pvt-surface-2`, `--pvt-surface-3` | The base surface, the panels, and the hover state. |
| `--pvt-border`, `--pvt-border-strong` | Hairlines, and the outlines of controls. |
| `--pvt-accent`, `--pvt-accent-soft`, `--pvt-on-accent` | The accent, a tint of it, and text on the accent. |
| `--pvt-danger` | Negative bars in the table barchart. |
| `--pvt-radius`, `--pvt-radius-sm` | Corner radius of panels and of controls. |
| `--pvt-shadow-sm`, `--pvt-shadow-lg` | Shadows of pills, and of the filter box and a dragged pill. |
| `--pvt-duration`, `--pvt-ease` | The speed and easing of transitions. |
| `--pvt-on-heat`, `--pvt-heat-tint`, `--pvt-heat-filter` | The text colour, a tint and a filter applied to heatmap cells, which colour themselves. |
| `--pvt-bar`, `--pvt-bar-negative` | The bar colours of the table barchart. |

**Themes.** The widget follows the system. To force one, set `data-pvt-theme="light"` or `data-pvt-theme="dark"` on `<html>` for the whole page, or on a container for just that area (a chart that draws on a white canvas can be kept light inside a dark page this way).

**Browsers.** It uses `light-dark()`, CSS nesting and `:has()`, so it needs a current browser (Chrome, Edge, Safari or Firefox from 2024). In an older browser the whole file is skipped, and `pivottablexp.css` applies on its own.

## How do I use the code?

There are two main functions provided by PivotTable.js: `pivot()` and `pivotUI()`, both implemented as jQuery plugins, as well as a bunch of helpers and templates.

### `pivot()`

Once you've loaded jQuery and pivottablexp.js, this code ([demo](http://nicolaskruchten.github.io/pivottable/examples/simple.html)):

```javascript
$("#output").pivot(
    [
        {color: "blue", shape: "circle"},
        {color: "red", shape: "triangle"}
    ],
    {
        rows: ["color"],
        cols: ["shape"]
    }
);
```

appends this table to `$("#output")` (the default, *overridable* behaviour is to populate the table cells with counts):

![image](images/simple.png)

### `pivotUI()`

A slight change to the code (calling `pivotUI()` instead of `pivot()` ) yields the same table with a drag'n'drop UI around it, so long as you've imported jQueryUI ([demo](http://nicolaskruchten.github.io/pivottable/examples/simple_ui.html)):

```javascript
$("#output").pivotUI(
    [
        {color: "blue", shape: "circle"},
        {color: "red", shape: "triangle"}
    ],
    {
        rows: ["color"],
        cols: ["shape"]
    }
);
```

![image](images/simple_ui.png)

Note that **`pivot()` and `pivotUI()` take different parameters in general**, even though in the example above we passed the same parameters to both. See the [FAQ](https://github.com/nicolaskruchten/pivottable/wiki/Frequently-Asked-Questions#params).

See the wiki for [full parameter documentation](https://github.com/nicolaskruchten/pivottable/wiki/Parameters).

Two additional `pivotUI()` options (not in PivotTable.js):

* `sortAttributes: true` sorts the attribute names, so the dropdowns for aggregator inputs are in alphabetical order rather than in the order of the first record.
* `storageKey: "some key"` saves the UI state (rows, cols, vals, filters, renderer, aggregator and sort orders) to `localStorage` on every refresh and restores it on the next call. Saved state wins over the options passed in. `$.pivotUtilities.clearSavedState(key)` forgets it.

### The filter box and the keyboard

The filter box (the popup that opens from the arrow beside an attribute) works from the keyboard and follows the usual rules for a popup:

| Key | What it does |
|---|---|
| Tab to the arrow, then `Enter` or `Space` | Opens the filter box and moves the focus to its search box (or its first checkbox). |
| `Esc` | Closes the box and undoes any change that was not applied. It works wherever the focus is, and when several boxes are open it closes the newest first. |
| `Enter` in the search box or on a checkbox | Applies the filter and closes the box. |
| `Enter` or `Space` on a button | Presses that button, as usual (Apply, Cancel, Select All, Select None). |

When the box closes, the focus goes back to the arrow, but only if it was inside the box, so the box never takes the focus from something else. Opened with the mouse or a touch, the box takes the focus itself (not the search box, so a phone's on-screen keyboard does not pop up), which is what lets `Esc` work straight away. The arrow is a `role="button"` with an `aria-label`, and the box is a `role="dialog"`. Clicking elsewhere does not close the box, as before.

### `pivotViewer()`

`pivotViewer()` wraps `pivotUI()` to turn a page into a self-contained data viewer. It needs `dist/pivottablexp.viewer.js` and `dist/pivottablexp.viewer.css` (the layout), and looks best with [`pivottablexp.modern.css`](#the-modern-look) ([example](examples/viewer.html)):

```javascript
$("#output").pivotViewer(data, {pivotUI: {rows: ["color"], cols: ["shape"]}});
```

* The state is remembered between visits, per page URL.
* `Ctrl/Cmd+S` saves a copy of the page with the current state embedded, in a `<script type="application/json" id="pivotState">` element, so it opens in the same state. Browsers without the File System Access API download the file instead.
* `Ctrl/Cmd+R` resets to the initial state, `Ctrl/Cmd+H` (or the arrow at the left edge) shows/hides the controls. Remap them with `keys: {save: "s", reset: "r", toggle: "h"}`, or pass `keys: false` to disable them.
* The table is sized to fit the browser window (`fitToWindow: false` to disable).
* Values of the form `<a href="https://...">text</a>` are shown as links; only plain `http(s)` links are converted (`linkLabels: false` to disable).
* Other options: `storageKey`, `state` (initial state, defaults to the embedded one) and `fileName`. Options for `pivotUI()` go in `pivotUI`, and the viewer defaults to `sortAttributes`, `autoSortUnusedAttrs`, `menuLimit: 1500` and `value_z_to_a` sorting.

## Where is the documentation?

PivotTableXP has no documentation of its own beyond this README. The [wiki of the original PivotTable.js](https://github.com/nicolaskruchten/pivottable/wiki) describes the library it is based on. The API is the same, apart from the additions described above, so it is still the best reference for the options:

* [Frequently Asked Questions](https://github.com/nicolaskruchten/pivottable/wiki/Frequently-Asked-Questions)
* [Full Parameter Documentation](https://github.com/nicolaskruchten/pivottable/wiki/Parameters)
* [Input Formats](https://github.com/nicolaskruchten/pivottable/wiki/Input-Formats)
* [Aggregators](https://github.com/nicolaskruchten/pivottable/wiki/Aggregators)
* [Renderers](https://github.com/nicolaskruchten/pivottable/wiki/Renderers)
* [Derived Attributes](https://github.com/nicolaskruchten/pivottable/wiki/Derived-Attributes)
* [Localization](https://github.com/nicolaskruchten/pivottable/wiki/Localization)
* [Optional Extra Renderers: Charting and Exporting](https://github.com/nicolaskruchten/pivottable/wiki/Optional-Extra-Renderers)
* [Used By](https://github.com/nicolaskruchten/pivottable/wiki/Used-By)

## How can I build the code and run the tests?

The code is written in [TypeScript](https://www.typescriptlang.org/) (under `src`), built with [Vite](https://vite.dev/) and tested with [Vitest](https://vitest.dev/). You need Node.js 20.19 or later.

```
npm install        # install the development dependencies
npm run build      # compile src/ into dist/ (UMD, minified UMD and ES module files, typings and CSS)
npm test           # run the test suite (in jsdom)
npm run typecheck  # type check the source and the tests
npm run lint       # lint with ESLint
npm run format     # format with Prettier
npm run check      # typecheck, lint and test
npm run serve      # serve the repo locally to look at the examples, which use the files in dist/
node scripts/examples-site.mjs check   # load every example page in headless Chrome and report errors
```

The `dist` directory is committed, so run `npm run build` and commit the result when you change anything under `src`. The CI fails when `dist` is out of date.

## How can I contribute?

Pull requests are welcome! Here are some [Contribution Guidelines](CONTRIBUTING.md).

## I have a question, how can I get in touch?

Please [create a GitHub Issue](https://github.com/steveohara/pivottablexp/issues/new) in this repository. When creating an issue, please try to provide a replicable test case so that others can more easily help you. The original PivotTable.js project is no longer active, so issues about behaviour that PivotTableXP inherited from it belong here too. Its [Frequently Asked Questions](https://github.com/nicolaskruchten/pivottable/wiki/Frequently-Asked-Questions) are still worth reading first.

## Copyright & Licence (MIT License)

PivotTableXP is © 2026 Steve O'Hara.

PivotTable.js, on which it is based, is © 2012-2024 Nicolas Kruchten, Datacratic, other contributors.

Both are released under the MIT licence:

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
