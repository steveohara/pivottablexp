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
* **Filter by expression.** Type a test such as `>= 30 and < 50` or `starts with a` in a filter box instead of ticking values one at a time, or hide the rows whose Totals value fails a test. See [Filtering with an expression](#filtering-with-an-expression) and [Filtering the rows by their total](#filtering-the-rows-by-their-total).
* **A keyboard-friendly filter box.** The arrow beside an attribute is now a button you can Tab to, and the filter box closes with Esc. See [The filter box and the keyboard](#the-filter-box-and-the-keyboard).
* **Changes to `dist/`.** The core also ships as an ES module (`pivottablexp.mjs`). New files are `pivottablexp.viewer.js`, `pivottablexp.viewer.css`, `pivottablexp.modern.css` and `types/`. The test bundle `pivot_spec.js` is no longer built. The locale sources moved from `locales/` to `src/locales/`, and the stylesheets from `dist/` to `src/css/`.
* **Small behaviour changes.** The built-in aggregators keep their state private, so code that read a field such as `.count` or `.sum` from an aggregator needs changing. The filter checkboxes are set with the `checked` property rather than the attribute.

## What does it do?

PivotTableXP's basic function is to enable data exploration and analysis by turning a data set into a summary table and then optionally adding a true 2-d drag'n'drop UI to allow a user to manipulate this summary table, turning it into a pivot table, very similar to the one found in older versions of Microsoft Excel with a bunch of extra developer-oriented features and some visualization effects. With [optional add-ons](https://github.com/nicolaskruchten/pivottable/wiki/Optional-Extra-Renderers), the summary table can be rendered as various kinds of charts, turning the pivot table into a pivot chart.

![image](images/animation.gif)

The animation above is based on the [Canadian Parliament 2012 dataset example](examples/fully_loaded.html).

## Where are the demos/examples?

The [live examples](https://steveohara.github.io/pivottablexp/) are published from the [`examples`](examples) folder, which is a small site: a landing page (`index.html` at the root of the repository), a searchable gallery with a thumbnail for each example (`examples/index.html`), and 28 example pages. Each page shows a live demo and the code that built it, in a light or dark theme (it follows your system, with a switch in the header). They all use the files in `dist/`, so they run PivotTableXP.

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
* Run `node scripts/examples-site.mjs favicon`. It embeds the site icon (`examples/assets/favicon.svg`, the same logo as the header) in the `<head>` of every page, under the `<title>`, as a `data:` address, so a page has its icon without an extra file or request, even when opened from disk or saved. It changes only the pages that need it, so it is safe to run again. A test fails if a page is missing it, or has an icon that differs from `favicon.svg`. To change the icon, edit `favicon.svg` and run the command.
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

PivotTableXP implements a pivot table drag'n'drop UI similar to that found in popular spreadsheet programs. You can drag attributes into/out of the row/column areas, and specify rendering, aggregation and filtering options. There is a [step-by-step tutorial](https://github.com/nicolaskruchten/pivottable/wiki/UI-Tutorial) in the wiki.

## How do I load the code?

PivotTableXP implements the [Universal Module Definition (UMD)](https://github.com/umdjs/umd) pattern and so should be compatible with most approaches to script loading and dependency management: direct script loading, or [RequireJS](http://requirejs.org/), [Browserify](http://browserify.org/) and similar. The core also ships as an ES module.

Because PivotTableXP is not on npm, Bower or a CDN, you get the files in one of these ways:

1. **Copy the files you need from [`dist`](dist)**, which is committed to this repository, into your project. This is the simplest way.
2. **Install from GitHub** with `npm install github:steveohara/pivottablexp`. The package contains the `dist` folder, and `jquery` is a peer dependency that you install yourself.
3. **Clone the repository and build it** with `npm ci` and `npm run build` (see [How can I build the code and run the tests?](#how-can-i-build-the-code-and-run-the-tests)).

If you are loading the scripts directly (as in the [examples](examples)), you need to:

1. load the dependencies:
    1. jQuery in all cases
    2. jQueryUI for the interactive `pivotUI()` function (see below)
    3. D3.js (version 3), C3.js, Plotly and/or Google Charts if you use [charting plugins](https://github.com/nicolaskruchten/pivottable/wiki/Optional-Extra-Renderers)
2. load the PivotTableXP files:
    1. `pivottablexp.min.js` and `pivottablexp.css`
    2. any plugins you wish to use

The dependencies can be loaded from your own project or from a CDN such as [CDNJS](https://cdnjs.com/) (the [examples](examples) do this). The PivotTableXP files are always loaded locally, from wherever you put them.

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
import "pivottablexp";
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
* It is compact. The interface is still a `<table>` in the markup, so existing selectors such as `td.pvtVals` keep working, but this file lays it out as a CSS grid with a named area for each part (`.pvtRendererControl`, `.pvtUnused`, `.pvtVals`, `.pvtCols`, `.pvtRows` and `.pvtRendererArea`). Each area can be sized or moved on its own from your own stylesheet. The areas change when `unusedAttrsVertical` puts the unused attributes in a column, and the table alone is left when the controls are hidden.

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

There are two main functions provided by PivotTableXP: `pivot()` and `pivotUI()`, both implemented as jQuery plugins, as well as a bunch of helpers and templates.

### `pivot()`

Once you've loaded jQuery and pivottablexp.js, this code ([demo](examples/simple.html)):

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

A slight change to the code (calling `pivotUI()` instead of `pivot()` ) yields the same table with a drag'n'drop UI around it, so long as you've imported jQueryUI ([demo](examples/simple_ui.html)):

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
* `expressions: {Age: ">= 30 and < 50"}` starts with filter expressions already applied, by attribute name. The default is none. See [Filtering with an expression](#filtering-with-an-expression). An expression that cannot be read, or that names an attribute the data does not have, is reported to the console and ignored.
* `rowTotalsExpression: ">= 100"` starts with the rows filtered by the value of the Totals column. The default is `""` (no filter). See [Filtering the rows by their total](#filtering-the-rows-by-their-total).
* `columnExpressions: {Q1: ">= 3"}` starts with the rows filtered by the value in a column, by the label of the column. The default is none. See [Filtering the rows by a column](#filtering-the-rows-by-a-column). An expression that cannot be read is reported to the console and ignored.
* `exportFormats: ["csv", "xlsx"]` adds buttons that download the table as it is shown, as a CSV or an Excel file. The default is `[]` (no buttons), and `exportFileName` is the name of the file (default `"pivot"`). See [Downloading the table as CSV or Excel](#downloading-the-table-as-csv-or-excel).
* `storageKey: "some key"` saves the UI state (rows, cols, vals, filters, expressions, the Totals filter, the column filters, renderer, aggregator and sort orders) to `localStorage` on every refresh and restores it on the next call. Saved state wins over the options passed in. `$.pivotUtilities.clearSavedState(key)` forgets it.

### The filter box and the keyboard

The filter box (the popup that opens from the arrow beside an attribute) works from the keyboard and follows the usual rules for a popup:

| Key | What it does |
|---|---|
| Tab to the arrow, then `Enter` or `Space` | Opens the filter box and moves the focus to its search box (or its first checkbox). |
| `Esc` | Closes the box and undoes any change that was not applied. It works wherever the focus is, and when several boxes are open it closes the newest first. |
| A click or tap outside the box | Does the same as `Esc`: closes every open box and undoes what was not applied. Pressing inside a box, or on the arrow that opened it, does nothing. Pressing another attribute's arrow closes the first box and opens that one. Only the main button counts, so a right click does not close it. |
| `Enter` in the search box, the expression box or on a checkbox | Applies the filter and closes the box. An expression that cannot be read keeps the box open and says why. |
| `Enter` or `Space` on a button | Presses that button, as usual (Apply, Cancel, Select All, Select None). |

When the box closes, the focus goes back to the arrow, but only if it was inside the box, so the box never takes the focus from something else. (After a click outside it stays where the click put it.) Opened with the mouse or a touch, the box takes the focus itself (not the search box, so a phone's on-screen keyboard does not pop up), which is what lets `Esc` work straight away. The arrow is a `role="button"` with an `aria-label`, and the box is a `role="dialog"`. To keep what you changed, use Apply (or `Enter`) before clicking away. A click outside never applies.

### Tooltips

The buttons and icons of the interface have tooltips (the `title` attribute), and they are translated like the rest of the interface. Each one is a locale string, so a translation file (`pivottablexp.fr.js` and so on) supplies it, a locale without it shows the English text, and you can change any of them with the `localeStrings` option of `pivotUI()`.

| Control | Locale string | English tooltip |
|---|---|---|
| The arrow beside an attribute | `filterResults` (with the attribute name) | `Filter values: Age` |
| Select All, in a filter box | `tipSelectAll` | `Tick all the values shown in the list` |
| Select None | `tipSelectNone` | `Untick all the values shown in the list` |
| Apply | `tipApply` | `Apply the filter and close` |
| Cancel | `tipCancel` | `Discard the changes and close` |
| The sort arrow of the rows or the columns | `tipRows` or `tipColumns`, then one of `tipOrderByName`, `tipOrderByTotalUp` and `tipOrderByTotalDown`, then `tipOrderChange` | `Rows: sorted by name, A to Z` and, on a second line, `Click to change the order`. It follows the order as it changes. |
| The arrow in the Totals header, and the text box inside its box | `tipRowTotals` (its label is `totals`, as in the table). While a filter is on, the arrow's tooltip ends with the expression in brackets. It is also the arrow's `aria-label`. | `Show only the rows whose total passes the expression` |
| The arrow in a column header | `tipColumnFilter`, then the label of the column, and the expression in brackets while a filter is on. It is also the arrow's `aria-label`. | `Show only the rows whose value in this column passes the expression: Q1` |
| The arrow that shows or hides the controls ([`pivotViewer()`](#pivotviewer)) | `tipToggleControls` | `Show/hide the controls` |
| The CSV and Excel buttons ([download](#downloading-the-table-as-csv-or-excel)) | `tipExport`, then `: CSV` or `: Excel`. It is also the button's `aria-label`. | `Download the table as it is shown, with the current filters: CSV` |

The arrow beside an attribute and the sort arrows have the same text as their accessible name (`aria-label`), since a symbol alone says nothing to a screen reader. The tooltips of the translations in `src/locales/` were written for this change and have not been checked by native speakers, so corrections are welcome.

```javascript
$("#output").pivotUI(data, {
    localeStrings: {tipApply: "Filter now", tipRows: "Down the side"}
});
```

### Filtering with an expression

Each filter box has an **Expression** box under the list of values ([demo](examples/expressions.html)). Type a test, press `Enter` or Apply, and only the records whose value for that attribute passes it are shown.

* **It replaces the ticked values while it is there.** As soon as the Expression box has text in it, the list of values, the search box and Select All / Select None are switched off (greyed out and not clickable), and the filter uses the expression alone. The ticks are not lost: they are kept, and saved, and count again once the expression is cleared. An empty expression filters nothing, and switches the ticks back on.
* **It works without the list.** An attribute with more values than `menuLimit` has no list to tick, but still has the Expression box (with Apply and Cancel).
* **It shows.** An attribute with an expression is marked as filtered, like one with unticked values, and its expression stays in the box when it is reopened.
* **A mistake is explained.** An expression that cannot be read keeps the box open, shows what is wrong and where (for example `Expected a value after ">" but found nothing at the end`), and applies nothing. Esc, Cancel or a click outside the box drops what was typed and keeps the expression that was last applied (and the ticks go back to being on or off to match it).
* **It is one attribute at a time.** An expression tests the value of the attribute whose box it is typed in. It cannot refer to another attribute.

#### The tests

Every test is written as an operator followed by a value. Here the value is shown as `5` or `ab`, and the rules for writing values are [below](#writing-values).

| Test | Example | What it lets through |
|---|---|---|
| `=` (or `==`) | `= 5`, `= ontario` | Values equal to it. Numbers are compared as numbers, so `5` equals `5.0` and `"5"`. Text is compared ignoring case, so `= ontario` matches `Ontario`. The whole value must match. |
| `!=` (or `<>`) | `!= 5` | Everything that is not equal, including empty values. |
| `<`, `<=`, `>`, `>=` | `>= 30`, `< m` | Values in that order. See [ordering](#ordering) below. |
| `between` _low_ `and` _high_ | `between 30 and 49` | Values from _low_ to _high_, including both. The same as `>= 30 and <= 49`. |
| `in (` _a_`,` _b_`, ...)` | `in (30, 40, 50)`, `in (Ontario, "New Brunswick")` | Values equal to any one of the list, compared as `=` is. |
| `contains` | `contains son` | Values that have the text anywhere in them, ignoring case. |
| `starts with` (or `startswith`) | `starts with A` | Values that begin with the text, ignoring case. |
| `ends with` (or `endswith`) | `ends with "Jr."` | Values that end with the text, ignoring case. |
| `~` (or `matches`) | `~ ^ab`, `matches "^(Ont\|Que)"` | Values that match a [regular expression](#regular-expressions). |
| `is empty` | `is empty` | Missing values (`null` or not present), `""`, and values of only spaces. |
| `is not empty` | `is not empty` | Everything else. The number `0` is not empty. |

Tests are joined and changed with these. The words are not case sensitive.

| Write | Meaning | Example |
|---|---|---|
| `and` (or `&&`) | Both tests must pass. | `>= 30 and < 50` |
| `or` (or `\|\|`) | Either test passes. | `< 25 or > 60` |
| `not` (or `!`) | Reverses the test after it. | `not contains son`, `not in (a, b)` |
| `( )` | Groups tests. | `(starts with A or starts with B) and ends with o` |

`not` is applied first, then `and`, then `or`. So `a or b and c` means `a or (b and c)`. Use brackets when in doubt.

#### Writing values

* A value that is a single word, with no spaces, brackets, commas or quotes, is written as it is: `= Ontario`, `> 30`, `>= -1.5`.
* A value with spaces, commas, brackets or quotes goes inside quotes, single or double: `= "New Brunswick"`, `in ("a, b", c)`, `contains '(draft)'`. An empty value is `""`.
* To put the quote character itself inside quotes, put a backslash before it: `= "say \"hi\""`. Any other backslash stays as it is (see regular expressions), and `\\` is one backslash.
* Whether a value is a number is decided by what it looks like, quoted or not. `= "30"` and `= 30` are the same test.
* A value written with no operator in front of it (`Ontario` on its own) is an error, and the message suggests `= Ontario`.

#### Ordering

`<`, `<=`, `>` and `>=` (and `between`) work like this:

* **Numbers** are compared as numbers: `> 9` lets `10` through, where a text comparison would not. Numbers held in text (`"10"`) count as numbers.
* **Text** is compared in natural order, ignoring case, so `> b` lets `C` through and `item9` comes before `item10`.
* **A number is never ordered against text.** `> 10` does not let `abc` through, and `> b` does not let `5` through.
* **An empty value is never in order**, so it fails every one of these tests (and `not` of them lets it through). To pick or drop empty values, use `is empty` and `is not empty`.
* **A sorter set for the attribute is used as it is.** If you gave the attribute a sorter in the `sorters` option (for example `$.pivotUtilities.sortAs(["Jan", "Feb", "Mar"])`), the tests compare with it instead, and text is passed to it as it was typed, so type the value the way the data has it (`> Feb`, not `> feb`).

#### Regular expressions

`~ pattern` and `matches pattern` take a JavaScript [regular expression](https://developer.mozilla.org/docs/Web/JavaScript/Guide/Regular_expressions).

* **It is not anchored.** The pattern can match anywhere in the value, like `contains`. Use `^` and `$` for the start and the end: `~ ^ab` (starts with `ab`), `~ a$` (ends with `a`), `~ ^a.*z$` (starts with `a` and ends with `z`).
* **It ignores case.** The `i` flag is always on, and there is no way to switch it off or to add other flags.
* **Quote a pattern that has spaces, brackets or commas,** and the pattern may then use them freely: `~ "^(Ont|Que)"`, `matches "^[M-O]"`, `~ "\d{3}"`. An unquoted pattern ends at the first space or bracket.
* **Backslashes are kept**, so `"\d+"` is the pattern `\d+` (one or more digits). The only two exceptions are `\"` (or `\'`), which is the quote character, and `\\`, which is one backslash. To match a literal backslash, the pattern needs two, so type four: `~ "\\\\"`.
* **A pattern that is not valid** (such as `~ "[a"`) is an error: the box stays open and says so.
* **It tests the text of the value.** A number is tested as its text (`~ ^1` lets `12` and `1.5` through). An empty value is tested as `""`.

#### Examples

| Expression | Attribute | Result |
|---|---|---|
| `>= 30 and < 50` | Age | Ages from 30 to 49. |
| `< 25 or > 60` | Age | Under 25 or over 60. |
| `in (Ontario, Quebec)` | Province | Just those two. |
| `not in (Nunavut, Yukon)` | Province | Everything but those two. |
| `starts with A and not contains son` | Name | Names that start with A, except those with `son` in them. |
| `ends with "Jr."` | Name | Names ending in `Jr.` |
| `~ "^(Ont\|Que)"` | Province | Provinces that start with `Ont` or `Que`. |
| `~ \d` | Code | Codes that contain a digit. |
| `is not empty and != unknown` | Party | Has a value, and it is not `unknown`. |
| `> Feb and <= Apr` | Month | With a `sortAs` sorter for months: Mar and Apr. |

#### From code

Set `expressions` in the options of `pivotUI()` to start with some applied, by attribute name. The default is none.

```javascript
$("#output").pivotUI(data, {
    expressions: {
        Age: ">= 30 and < 50",
        Province: "not in (Nunavut, Yukon)"
    }
});
```

* An expression for an attribute that is hidden (`hiddenFromDragDrop`) still applies, so it can filter without being shown.
* An expression that cannot be read, is not text, or names an attribute the data does not have is reported to the console and ignored. The table still shows.
* The expressions in force are in the `expressions` property of the configuration given to `onRefresh`. They are saved with `storageKey` and by [`pivotViewer()`](#pivotviewer), and restored with them.
* Expressions are text, and nothing is passed to `eval` or `Function`, so an expression cannot run code. The words and the error messages are in English in every locale.

### Filtering the rows by their total

The **Totals** header of the table (the last column, with the total of each row) has an **arrow**, like the arrows of the [column filters](#filtering-the-rows-by-a-column). It opens a small box, a filter box like the one beside an attribute. Type an expression in it, press `Enter` or Apply, and the rows whose value in the **Totals column** does not pass it are left out. This is the value the table shows at the end of each row, so it follows the aggregator: with Count it is the number of records, with Sum it is the sum, and so on. It is compared as the number itself, not the text with its formatting.

* **The same words as the other expressions** (`>= 100`, `between 10 and 50`, `in (3, 6)`, `not (< 5)`, and so on). See [Filtering with an expression](#filtering-with-an-expression) for all of them.
* **Whole rows.** A row is shown with all its cells, or not at all. With more than one row attribute, the total of each full row is tested (each line of the table).
* **The totals are worked out again.** The totals of the columns and the grand total count only the rows that are shown, so they add up to what you can see. The other filters (ticked values and the expressions of the attributes) apply first, so the totals tested are the ones after them.
* **Any renderer shows the result, a table has the arrow.** The filter changes what is drawn, so the table, the heatmaps, the charts and the exports all show the same rows. The arrow is in the table renderers (Table, Table Barchart and the heatmaps), and not when `showUI` is `false` or when the table has no Totals column (`table: {rowTotals: false}` with a column attribute). Switch to a table to change the filter; one set with `rowTotalsExpression` still applies.
* **Nothing to test without rows.** While no attribute is in the rows, there is no Totals column to filter, and the filter does nothing. It keeps its text for when there is.
* **A mistake is explained.** An expression that cannot be read is shown under the text box, the box stays open, and nothing changes until it can be read. Emptying the text box and applying brings every row back.
* **It is part of the state.** It is in the `rowTotalsExpression` property of the configuration given to `onRefresh`, and is saved and restored with `storageKey` and by [`pivotViewer()`](#pivotviewer).
* **It works like the other filter boxes.** `Enter` or Space on the arrow opens it with the focus in the text box, `Enter` applies, and `Esc`, Cancel or a click outside close it and take back what was typed and not applied (a click outside leaves the focus where it was put, otherwise it goes back to the arrow). After applying from the keyboard the focus goes to the new arrow in the redrawn table. Clicking away from the text box does not apply it. While a filter is on, the arrow shows a dot as well as a colour, and its tooltip gives the expression. It is the same box as the column filters use, moved to the arrow that is used.
* **Only the Totals column.** This arrow tests the total of each row. The Totals row is not tested. To filter the rows by the values of any other column, see [Filtering the rows by a column](#filtering-the-rows-by-a-column).

```javascript
$("#output").pivotUI(data, {
    rows: ["Province"],
    rowTotalsExpression: ">= 10"      // only the provinces with at least 10
});
```

### Filtering the rows by a column

Each column of the table has an **arrow in its header**, as the column filter of a spreadsheet does ([demo](examples/expressions.html)). It opens the same box as the arrow in the Totals header, with one Expression box. Type a test, press `Enter` or Apply, and the rows whose cell in that column does not pass it are left out. The Totals filter is the same idea for the Totals column.

* **The same words as the other expressions.** See [Filtering with an expression](#filtering-with-an-expression). The test is made on the value of the cell as the aggregator gives it (the number, not the text with its formatting), so it follows the aggregator.
* **Whole rows.** A row is shown with all its cells, or not at all. Filters on several columns, the Totals filter and the filters of the attributes all have to pass.
* **The headers always stay.** Only rows go. A column with no row left in it is still there, with its arrow, so a filter can always be changed or cleared. Its total is then what an empty column totals (0 for a count). The totals of the columns and the grand total are worked out again from the rows that are shown. This holds while a column filter is on: the Totals filter alone still drops a column that its rows leave empty.
* **An empty cell is an empty value.** A cell with no records in it fails `> 0` and every other ordering test, passes `is empty`, and passes `!= 5` (see [Ordering](#ordering)).
* **Only the lowest header.** With more than one column attribute, there is an arrow on each column (the last level of the headers), not on the groups above them.
* **A column is named by its labels.** In the `columnExpressions` option, in the saved state and in the tooltip of the arrow, a column is its labels joined with ` / `: `Q1`, or `2020 / Q1` with two column attributes. A filter belongs to that label, not to an attribute, so it is dormant while no column has that label (for example after moving the attributes) and applies again when one does. It is kept in the state until it is cleared.
* **Which renderers.** The arrows are in the table renderers (Table, Table Barchart and the heatmaps). A chart or an export has no headers to put them in, but shows the filtered rows, so switch to a table to change the filters. The arrows are not there when `showUI` is `false`, and the filters from `columnExpressions` still apply.
* **Nothing to filter without rows.** While no attribute is in the rows, the filters do nothing, and keep their text for when there is.
* **It works like the other filter boxes.** There is one box, and it moves to the arrow that is used. `Enter` or Space on an arrow opens it with the focus in the text box, `Enter` applies, and `Esc`, Cancel or a click outside close it and take back what was typed. A mistake is explained under the text box and nothing changes until it can be read. After applying from the keyboard the focus goes to the same column's arrow in the new table. A filtered column's arrow has a dot as well as a colour, and its tooltip gives the expression. The arrow has no text of its own, so copying the table does not copy it.
* **It is part of the state.** It is in the `columnExpressions` property of the configuration given to `onRefresh`, and is saved and restored with `storageKey` and by [`pivotViewer()`](#pivotviewer).

```javascript
$("#output").pivotUI(data, {
    rows: ["Province"],
    cols: ["Gender"],
    columnExpressions: {
        Female: ">= 1"                // only the provinces with at least one woman
    }
});
```

### Downloading the table as CSV or Excel

Set `exportFormats` and buttons appear under the renderer menu ([demo](examples/export.html)). One press downloads what the table shows, as a file ([`pivotViewer()`](#pivotviewer) turns them on for you):

```javascript
$("#output").pivotUI(data, {
    rows: ["Province"],
    cols: ["Party"],
    exportFormats: ["csv", "xlsx"],   // either one, or both. The default is [] (no buttons)
    exportFileName: "mps"             // saved as mps.csv or mps.xlsx. The default is "pivot"
});
```

* **Only what is shown.** The file has the rows and columns that are left after every filter (ticked values, expressions, the Totals filter and the column filters), in the order the table has them, with the totals. A record that a filter leaves out is not in it, and the records themselves are never in it, only the table made from them. It is the same whichever renderer is chosen: with a chart selected, the file holds the table the chart is drawn from.
* **The layout of the table.** One line for each column attribute (its name, then the label of every column), a line with the names of the row attributes, a line for each row of the table, and the Totals line. The labels of a row are repeated on every line, not left blank under the first, so each line stands alone and can be sorted or filtered in a spreadsheet. For the two records of the [first example](#pivot) (`rows: ["color"]`, `cols: ["shape"]`) the CSV file is:

```
shape,circle,triangle,Totals
color,,,
blue,1,,1
red,,1,1
Totals,1,1,2
```

* **Numbers, not formatted text.** A cell holds the number the aggregator gives (`1234.5`, not `1,234.5`, and `0.25`, not `25.0%`), so a spreadsheet can add it up. A cell with no records in it is empty.
* **The totals follow the table.** `rendererOptions: {table: {rowTotals: false, colTotals: false}}` leaves them out of the file as well. The word for them is the `totals` locale string.
* **CSV.** Comma separated, lines ended with CRLF, fields with a comma, a quote or a line break in quotes, and saved as UTF-8 with a byte order mark so that Excel shows accents and other scripts correctly. Text that begins with `=`, `+`, `-` or `@` (and is not just a number) gets an apostrophe in front of it, because a spreadsheet would otherwise run it as a formula, and the data cannot be trusted.
* **Excel needs SheetJS.** Load [SheetJS](https://sheetjs.com/) (the file that defines the global `XLSX`, for example `https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js`) and the Excel button appears. It is not bundled with PivotTableXP, and only its writing functions are used. Without it there is no Excel button, only the CSV one. It is looked for each time the table is drawn, so the order of the script tags does not matter. When you use a bundler, assign it yourself: `window.XLSX = XLSX`. The workbook has one sheet, `Pivot`. Text stays text (it is never read as a formula) and numbers are numbers.
* **The file name.** `exportFileName` is the name without its extension. Characters that file systems refuse (such as `/` and `:`) become `_`. `pivotViewer()` uses the title of the page.
* **Where they are.** The buttons are real `<button>` elements in the controls, so they are hidden with the controls (`showUI: false`, or the viewer's arrow). Their labels are `CSV` and `Excel`, and their tooltip is the `tipExport` locale string followed by the format.
* **Not part of the state.** The options are not saved with `storageKey` or by the viewer, and the file is not saved anywhere but the browser's download.
* **The TSV Export renderer is separate.** It shows tab separated text to copy and paste (see the [export example](examples/mps_export.html)), and does not download anything.

### `pivotViewer()`

`pivotViewer()` wraps `pivotUI()` to turn a page into a self-contained data viewer. It needs `dist/pivottablexp.viewer.js` and `dist/pivottablexp.viewer.css` (the layout), and looks best with [`pivottablexp.modern.css`](#the-modern-look) ([example](examples/viewer.html)):

```javascript
$("#output").pivotViewer(data, {pivotUI: {rows: ["color"], cols: ["shape"]}});
```

* The state is remembered between visits, per page URL.
* `Ctrl/Cmd+S` saves a copy of the page with the current state embedded, in a `<script type="application/json" id="pivotState">` element, so it opens in the same state. Browsers without the File System Access API download the file instead.
* `Ctrl/Cmd+R` resets to the initial state, `Ctrl/Cmd+H` (or the arrow at the left edge) shows/hides the controls. Remap them with `keys: {save: "s", reset: "r", toggle: "h"}`, or pass `keys: false` to disable them.
* The table is sized to fit the browser window (`fitToWindow: false` to disable).
* Buttons download the table as shown, as CSV and (when SheetJS is loaded) Excel, named after the page title. See [Downloading the table as CSV or Excel](#downloading-the-table-as-csv-or-excel). Pass `pivotUI: {exportFormats: []}` to remove them.
* Values of the form `<a href="https://...">text</a>` are shown as links; only plain `http(s)` links are converted (`linkLabels: false` to disable).
* `locale: "fr"` is the language of the interface: it is passed on to `pivotUI()` and translates the tooltip of the arrow that shows or hides the controls. Load the matching `pivottablexp.fr.js` first. The default is `"en"`.
* Other options: `storageKey`, `state` (initial state, defaults to the embedded one) and `fileName`. Options for `pivotUI()` go in `pivotUI`, and the viewer defaults to `sortAttributes`, `autoSortUnusedAttrs`, `menuLimit: 2000`, `value_z_to_a` sorting and `exportFormats: ["csv", "xlsx"]`.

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
