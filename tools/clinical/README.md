# Clinical review document

`build-clinical-review.js` builds the document the reviewing clinician signs off. It covers every medically modified program, Senior Strength & Balance, the shared clinical text and, as an optional appendix, Care's injury content. Nothing in it is typed by hand: it reads the app's own source and calls the app's own functions, so what the clinician reads is what users see.

## Making the document

Run from the repo root (it needs `testHelpers.js` there):

```sh
node tools/clinical/build-clinical-review.js                        # the working tree
node tools/clinical/build-clinical-review.js --ref origin/Branch-1  # the live branch
```

- It writes `tools/clinical/out/clinical-review.md` (git-ignored), or into `--out <dir>`.
- With pandoc installed it also writes `clinical-review.docx`, styled by `reference.docx` in this folder: landscape Letter, 0.75 in margins, 11 pt body, 10 pt tables, table borders.
- With LibreOffice installed it also writes `clinical-review.pdf`.
- `--no-docx` and `--no-pdf` skip those.
- `--check` writes only the Markdown and exits with code 1 if anything is wrong: a medically modified program not placed in a Part, a rest, effort or lighter-week call that throws, or a review question with no day to sit under. `test-clinical-review-generator.js` runs it this way.

## Sending it

Send the docx and the pdf. The cover records the app version and commit the text was frozen at.

## After the clinician replies

Their tracked changes and comments become backlog items. Never paste them into `index.html` by hand.

## Questions for the clinician

`REVIEW_QUESTIONS` in the script holds questions keyed by `<program>.<day id>` (for example `bariatricEarly.d6`). Each one is printed under that day's table.
