# CS 61A Exam Practice project instructions

## Project shape

- This is a dependency-free, static browser app. The deployed files are under `app/`; there is no build step.
- Do not migrate the app to React, a bundler, or a framework unless the user explicitly requests that change.
- The practice UI is primarily implemented in `app/app.js`, with supporting runners, modes, and integrations in sibling `app/*.js` files.
- Keep `app/vendor/` and the large vendored Python, Gleam, SQL, and CodeMirror bundles as vendored assets. Rebuild them only with the corresponding `tools/vendor_*.mjs` script.
- Run the app through HTTP for browser tests:
  `python3 -m http.server 8000 -d app`
  Then use `http://localhost:8000/`.
- The landing page and practice app are separate: `app/index.html` opens the landing page and links to `app/menu.html`.

## Script and data conventions

- Preserve script load order in `app/menu.html`. The base Python/Midterm 2 bank loads first, followed by the three `app/data/mt1_*.js` banks and `final_questions.js`; all banks and `in_scope.js` must load before `app/app.js`.
- Treat `app/data/questions.js` as the base Python and Midterm 2 source, `app/data/mt1_*.js` as Midterm 1 additions, `app/data/final_questions.js` as finals, and `app/data/gleam_questions.js` as the Gleam source. Never add Gleam questions to a Python bank.
- Keep the data model intact:
  - `TOPICS` describes topic choices.
  - `PROBLEMS` is one navigable question group shown in the left pane.
  - `QUESTIONS` is one answerable part in a problem group.
  - `ANSWER_KEY` is kept separate from questions and must remain the source of official answers.
- Link a part to a problem blank with `problem` and `blank`. Render code blanks as `⟦a⟧`; preserve the exam's numbered-question and blank-letter conventions.
- Use the existing inline markup: `` `code` ``, `**bold**`, `*italic*`, blank lines for paragraphs, and fenced code where the data file already supports it.
- Preserve separate question banks and language behavior. Python sets must not include SQL or Gleam questions. Full past Python exams stay separate from Gleam worksheet questions.
- Use `app/data/in_scope.js` to hide this semester's out-of-scope items. Do not remove out-of-scope content from the permanent banks. A typo or missing id can make hidden scope data become visible.
- Keep answer keys and accepted variants accurate. Multiple-choice `correct` is an index or array of indices; short answers and code use `accepted`.
- Course content is transcribed for a prototype and is not official CS 61A material. Do not introduce or weaken the repository's permissions caveat or publish exam text beyond the project's existing scope.

## State, UI, and safety

- Application state is mirrored to `localStorage` under the existing `cs61a-practice:v1` store key. Preserve migration and damaged-record handling in `app/app.js`.
- Session, practice, exam, and review state must remain isolated. Do not share answer, code, annotation, note, or handwriting state between unrelated sessions.
- Preserve stale-tab protection and storage-quota fallbacks. A save failure must not silently lose answers or submissions.
- Keep live exam behavior distinct from Practice and Review behavior, especially timers, Run Code availability, grading, frozen submission snapshots, and iPad handwriting.
- When changing rendering or state, consider desktop and iPad behavior, keyboard access, reduced motion, and the existing `localStorage` limits.
- Use existing helpers and DOM patterns in `app/app.js`; avoid introducing global mutable state or unrelated refactors.

## Study guides

- Study guides belong in `app/data/study_guides.js`, keyed by topic id from `questions.js`.
- Each topic uses short concept objects with `title`, `body`, optional `code`, and `pitfall`.
- Keep `body` concise and student-facing. Use the repository's inline markup and blank lines for paragraphs.
- Every `code` example is a self-contained Python doctest and must run with the course's Link and Tree classes.
- Run `npm run test:guides` from `tests/` after changing study-guide examples.

## Tests

- Tests use `puppeteer-core` and an installed Chrome. The test package is in `tests/`; it is not an app dependency.
- Install test dependencies with `cd tests && npm install`.
- Set `CHROME=/path/to/chrome` if Chrome is not discovered.
- Set `APP_URL=http://localhost:8000/` when using a served app; otherwise suites choose the app page and may be sensitive to `file://` restrictions.
- Run the smallest relevant suite first:
  `cd tests && node e2e/<suite>.test.js`
- Run `cd tests && npm run test:guides` for study-guide doctests.
- Use the relevant bank validators after data changes:
  - Python test suites: `node tests/verify_test_bank.js`
  - Gleam bank: `node tests/verify_gleam_bank.js`
  - SQL bank: `node tests/verify_sql_bank.js`
  - Scope: `node tests/verify_in_scope.js`
- Run `cd tests && npm test` for the complete suite only after targeted validation passes. It may require internet for Pyodide or Gleam browser runs.
- Add or update a focused e2e regression test when changing behavior covered by an existing suite. Prefer the nearest suite in `tests/e2e/`.
