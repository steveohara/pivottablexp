## Issues

[Issues](https://github.com/steveohara/pivottablexp/issues/new) are the preferred way to communicate with the maintainer and users of PivotTableXP, rather than private email.

* Please read this repo's [guidelines regarding issues](SUPPORT.md).

## Pull Requests

[Pull requests](https://help.github.com/articles/using-pull-requests) to this project are very welcome! They are most likely to be merged in if they conform to this project's basic goals, scope and structure:

* If accepted, you agree that your pull-requests will be released to the world under the same license as the rest of the code: the [MIT license](LICENSE.md).
* It's probably best to [log an issue](https://github.com/steveohara/pivottablexp/issues/new) to report a bug or ask how something was meant to be done before jumping in and modifying the code, if only to confirm that there isn't another way to do what you're aiming for, and to increase the odds that your pull request will be merged :)
* Multiple small pull requests which aim to solve clearly-stated problems are preferable to large pull requests which make many unrelated changes
* The code for this project is written in TypeScript and thereafter compiled to Javascript, so submit modifications to the TypeScript files under `src` rather than to the automatically-generated Javascript files under `dist`.
  * The code is built with Vite (`npm run build`) and tested with the Vitest suite under `tests` (`npm test`). See the building/test section of the main [ReadMe](README.md) for details.
* The aim of this project is to have an extensible core component that fits into a single smallish file (the modules imported by [pivot.ts](src/pivot.ts)), which depends only on the jQuery and jQueryUI core. If you want to submit changes which depend on other libraries, please submit them as separate 'plugin' files like the Google Chart or D3 renderers.
* This is a cross-browser, client-side library with very little (if any) browser-specific shim code, so please try to submit modifications that work with as many browsers as possible and which don't require any server-side components
