# How we work: the definition of done

## Before you start

- Read how the area already works (the code, the README section, the example) and follow its patterns. Reuse helpers.
- Check the other steering files in this folder. They hold decisions that have already been made.
- If the request is ambiguous in a way that matters, ask. Otherwise choose a sensible default and say so afterwards.

## A task is done only when all of these are true

1. **It works**, for the person it is for (a developer embedding the plugin, or someone using a page built with it).
2. **`npm run check` passes** (typecheck, lint and the test suite), and the tests for what you changed are written. See `testing.md`.
3. **`dist/` is rebuilt** (`npm run build`) and in step with `src/`: `git diff --exit-code -- dist` is clean after a build.
   Never edit a file in `dist/` by hand.
4. **Formatting passes** (`npm run format:check`). Run `npm run format` to fix it.
5. **The README is updated** for anything that changes install, build, run, options, behaviour, files or the public API.
   See `docs.md`.
6. **An example is added or updated** in `examples/` for a new visible feature, and it loads without errors.
7. **Compatibility is kept** (`product.md`): the public API, the `dist/` file names and the jQuery range. A real browser check
   has been made for anything that touches the built files or the UI (see `testing.md`).
8. **Nothing in a new or changed UI is hover-only or colour-only**, and it has been looked at in a real browser if it is visual.
9. **No em dashes** anywhere you wrote (the check is in `writing-style.md`).
10. **Nothing is left running** that you started (servers, browsers) and temporary folders are removed. A dev server the developer
    started is untouched.
11. **Nothing is committed or pushed** unless the developer asked. The developer commits.

If you cannot do one of these, say which one and why. Do not claim done.

## Working style

- Keep changes small and in the style of the surrounding code. No drive-by refactors. No new dependencies without a reason.
- Fix the cause, not the symptom. If a test fails, find out why before changing the test.
- Look at what you built: load the built files in a browser, open the example, read the README text as a newcomer would, run
  the commands in the README as written.
- Prefer verifying with the real thing (a real browser, the built `dist/` files, a clean `npm ci`) to reasoning that it should work.
- The whole check takes a few seconds, so run `npm run check` every time, not only at the end.

## How to report back

- Short, plain, direct. Lead with the result. No filler and no restating the question. No em dashes.
- Say what was done in terms the developer cares about (what they can now do), then the choices made that they might want to
  change, then anything not done or not tested. Be honest about gaps (for example "not tried in Safari").
- List assumptions as assumptions, each one easy to reverse. Offer, do not impose, extras.
- Say whether anything is committed, and what needs doing to see the change (a rebuild, a page reload).
- When the developer gives a standing instruction ("always update the example", "use X"), add it to these steering files so it
  survives into the next session. Put it in `.kiro/steering/`, never in `AGENTS.md`, `CLAUDE.md` or the other agents' files: they
  only point here.

## Known gaps

- `ui.ts` (the filter boxes and drag and drop), `viewer.ts`, the renderer plugins (`c3`, `d3`, `gchart`, `plotly`, `export`) and
  the locales have no automated tests of their own beyond what `tests/pivot.spec.ts` exercises. When you work on one of these
  areas, add the matching tests as part of the change.
- The Google Charts renderer is not in the automated checks (it needs Google's loader). It was last checked by hand in headless Chrome
  with `examples/gchart.html`, which must use `google.charts.load` from `https://www.gstatic.com/charts/loader.js`. The old
  `www.google.com/jsapi` and `google.load` no longer work.
- Nothing has been tried in Safari or Firefox by an agent.
