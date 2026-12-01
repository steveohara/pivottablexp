# Safety, privacy and destructive actions

This repository holds a library and its build. It holds no live data, but the pages built with it can show real people's data, and
the machine it is developed on holds the developer's own files.

## The developer's machine and files

- **`tmp.html` is the developer's own working page** (untracked). Do not read it for anything but the task it was given for, do not
  edit, move or delete it, and never commit it.
- **Never touch the developer's browser profile, saved pages or exports.** Use a fresh temporary `--user-data-dir` for any browser
  check, and delete it afterwards.
- **Never stop or kill a process you did not start.** Check with `lsof -ti tcp:<port>` and the parent process before killing
  anything. Servers and browsers you start are stopped before you finish.
- **Do not install anything globally or change settings outside this folder.**
- **Never edit `.idea/`.** It is the IDE's, and it is git-ignored.

## Git

- Do not commit, amend, rebase, push or change branches unless the developer asked. Leave changes in the working tree and list what
  changed. When commits are asked for, stage files **by name**, never `git add -A`, and never include `tmp.html`.
- `origin` is `steveohara/pivottablexp`, a standalone repository. There is no `upstream` remote, and nothing is ever pushed to the original project.
- No destructive git commands (`reset --hard`, `clean`, force push, `branch -D`) unless asked in so many words.
- Work that is large or risky goes on its own branch.

## Dependencies and the supply chain

- Add a dependency only with a reason, and look at its licence and maintenance first (`tech.md`).
- Commit the lock file with `package.json`. Use `npm ci` in CI. Do not run `npm audit fix --force`.
- Do not run install scripts or `npx` packages from a source you have not checked.
- Never put a token, a key or a password in code, config, a test, an example, a screenshot or a commit message.

## Data the library handles

The records a page gives the plugin are untrusted. They may hold real personal data, and they may hold hostile text.

- **Never turn a record value or an attribute name into HTML.** Use `.text()`, `textContent` and `.attr()` (`tech.md`).
- **Saved state holds no records.** `extractState` is a whitelist. If you add a thing to it, check that it cannot hold data from
  the records, other than the names of attributes and the values the person filtered on.
- **A page saved by the viewer contains its data.** It is the developer's page, not the library's, but the saved copy must only
  add the state element. The state is written with `<` escaped so it can never close the script element.
- **Links** in data are converted only when they are a plain `http(s)` anchor (`viewer.ts`). Never widen it to other schemes,
  and keep `rel="noopener noreferrer"` on links that open a new tab.
- **`localStorage`** holds the UI state under the storage key the page chose. Treat what is read back as untrusted: it is parsed,
  then passed through the whitelist.

## Destructive actions in the code

- **Reset** removes the saved state for the page and reloads it. It never touches the data or the saved copies of the page.
- Anything new that deletes or overwrites something the user made (a saved state, a file) must say what it will do first, and
  must be undoable or confirmed.
- Never write over a file the person chose without the browser's own save dialog (`showSaveFilePicker`) or a normal download.

## Secrets and examples

- Examples and tests use made-up data only. No real names, emails, numbers or exported data.
- Quote and escape anything untrusted before putting it into a shell command.
