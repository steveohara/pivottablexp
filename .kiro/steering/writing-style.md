# Writing style: never use em dashes

**Never write an em dash (the long dash, U+2014) anywhere.** This is a standing rule for everything you generate: README and other
docs, example pages, error messages, code comments, commit messages, steering files, test names and output, and chat replies.

- Do not use `--` or `---` as a stand-in for a dash in prose either. A Markdown renderer can turn ` -- ` into a real em dash.
  (The `|---|---|` separator row of a Markdown table, a front matter fence and command-line flags such as `--save-dev` are fine.)
- Do not use a spaced en dash (U+2013) as a dash. A range such as `100–999` or `A–Z` may use an en dash, or say "100 to 999".
- Instead, use whatever the sentence actually needs:
  - a **full stop** and a new sentence: "Only the winner scores. Everyone who joined counts as played."
  - a **comma**: "Start the round, then the clock runs."
  - a **colon** for an explanation or a list label: "**Blocked**: the admin has closed that slot."
  - **brackets** for an aside: "Anyone signed in (the person being visited or a visitor) can start a game."
  - a **semicolon** between two closely linked clauses.
  - or reword so it is not needed.
- Keep prose plain and UK English, in short sentences.

## Check before you finish

Search for any that slipped in (this must print nothing):

```sh
grep -rIn "$(printf '\342\200\224')" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist --exclude-dir=.idea
grep -n " -- " README.md CONTRIBUTING.md .kiro/steering/*.md AGENTS.md
```

Text you did not write is left alone: README text carried over from PivotTable.js, licence files (`LICENSE.md`) and the translations in
`src/locales/` must be kept word for word. The check will therefore find some in files that came from PivotTable.js; only fix text you
wrote or changed. Older code comments may still use ` -- `. Leave them, but do not write new ones that way.
