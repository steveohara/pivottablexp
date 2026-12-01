# Tests: always included, always run

Tests are part of every change. This overrides any general habit of adding tests only when asked: here they are always expected.
The whole suite takes about a second, so it runs every time (`npm run check`), not only at the end.

## What "included" means

- **New feature:** new tests in the same change. **Bug fix:** a test that fails without the fix. **Changed behaviour:** update the tests.
- Tests live **in the repository** under `tests/` as `<area>.spec.ts` and run with `npm test`. Do not leave them in `/tmp`.
- Run `npm run check` (typecheck, lint, tests) before saying a task is done, and report the result honestly. If something fails
  and your change did not cause it, say so and say why you think so.
- Do not "fix" a failing test by loosening it until it passes. Find out whether it is a real bug, a timing problem or a wrong
  expectation.

## How the tests are written

- Vitest in **jsdom** (`vitest.config.mts`). Import `describe`, `it`, `expect` and `beforeEach` from `vitest`; there are no globals.
- `tests/setup.ts` loads jQuery and jQuery UI as globals, because the jQuery UI browser build needs a global `jQuery`. Import the
  code under test from `../src/...`, not from `dist/`.
- `$.fn.pivotUI` renders after a short timer. Wait for it with `onRefresh` wrapped in a promise (the `refreshed()` helper in
  `tests/pivot.spec.ts`), not with a fixed sleep.
- Use a fresh element for each test (`$("<div>")`) and clear `localStorage` in a `beforeEach` when state saving is involved
  (jsdom keeps it between tests in a file).
- Test what a caller sees: the text of the rendered table, the values of aggregators, the saved state, the options passed to
  `onRefresh`. Not the internal shape of the DOM unless that is the feature.
- Cover the edges that bit before: ragged input (missing and `null` attributes), array of arrays, array of objects, a function
  input, an HTML table input, derived attributes, sorters, empty input, and values that look like HTML.
- `jsdom` has no layout, so anything that depends on sizes or positions (fit to window, filter box placement) is checked in a
  real browser, not in a spec.

## Real browser checks

A passing spec does not prove the built files work. Whenever you change `src/`, the build or the CSS:

- Rebuild (`npm run build`) and load the **built** `dist/` files in a real browser, with jQuery and jQuery UI from a CDN, the way a
  page does. Use the system Chrome, headless:
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --allow-file-access-from-files --user-data-dir=<temp dir> --virtual-time-budget=20000 --dump-dom file:///<page>.html`
  (the page writes its results into the DOM). Use `--screenshot=<file>` to look at a layout, and **look at the picture**.
- Check an old jQuery (1.11 with jQuery UI 1.11, which real pages still use) as well as the current one when you touch anything
  that calls jQuery.
- For a plugin or locale, check that it registers itself when loaded by a script tag after `pivottablexp.js`.
- For the examples site use `node scripts/examples-site.mjs check` (every page, no console errors) and `... shot` (a screenshot, in
  the `light` or `dark` theme). Headless Chrome will not render narrower than about 500 px, so check phone width with a temporary page
  holding a 390 px wide `<iframe>`, and delete it afterwards.
- Put throwaway pages and profiles in a temporary folder and delete them afterwards. Never write them into the repository.
- Browser checks that stay useful belong in the repository. Today they are run by hand; if you find yourself repeating one, offer to
  turn it into a script under `tests/`.

## Never touch real things

- Tests and examples use made-up data. No real names, emails or exported data from the developer's pages in the repository.
- Do not read or change `tmp.html` (the developer's own working page). It is not part of the project.
- Do not open the developer's saved pages or their browser profile. Use a fresh `--user-data-dir`.
- A test that writes to `localStorage` must clean up after itself.

## Making tests reliable

- No dates, random numbers or the network in a spec. Pass fixed values. Derived date attributes use UTC output in tests.
- Wait for a condition, not a fixed sleep.
- Keep a spec independent of the others in the file: no shared mutable state except fixtures that are never changed.
