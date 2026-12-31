# Task card 01: Books are stored with a stock count that can never go below zero

Slice: 01 catalogue, slice issue: not opened (this example has no code host; the issue's body is in `slice-issue.md`)
Slice branch: `slice/01-catalogue`
Task-card branch: `task/01-catalogue/01-books-and-stock`
Depends on: none
Kind: build
Core: yes
Executor: standard
Planned at: commit `7dd5363`, 2026-12-18

**To the executor.** Everything you need is in this file and the files it names. Work through the steps in order. After each step, run its check and compare the result with the expected one before you go on. If a stop condition happens, stop and hand back; do not improvise.

**First, check the branch.** Run `git branch --show-current`. It must print `task/01-catalogue/01-books-and-stock`. If it prints anything else, stop and hand back: do not switch branches or make one.

**Then, check for drift.** Run `git diff --stat 7dd5363..HEAD -- package.json .gitignore src/db src/stock`. If a file in scope has changed since this task card was written, compare it with "Current state" below. If they no longer match, that is a stop condition.

## Goal

Hollowmere Books is a small bookshop. Its website will show customers which books are in stock. The repository has no application code yet. This task card lays the ground every later task card builds on: the Node.js project, the database table for books, a few sample books for demos, and the one function that turns a stock count into the words customers see. Two rules must be impossible to break from the start: a stock count is never below zero, and a book with no stock is never shown as available. Once this is merged, `npm run verify` runs every test, and the next task card can build the catalogue pages on top.

## Contract part it builds

- Data: a `book` has an id, a title, an author, a description, a price in pence (a whole number above zero), and a stock count (a whole number, zero or more). A `CHECK` constraint in the database keeps the stock count at zero or more (R2). The schema the app creates on start is the source of detail, and the tests named "R2:" check it.
- Stock label: `stockLabel(stockCount)` gives "Out of stock" at zero, "Only N left" at one or two (so "Only 1 left" at one), and "In stock" from three. Every page that shows stock uses it. The tests named "R6:" check it.

## Rules kept

- **R2** A book's stock count is never below zero. Test names start "R2:".
- **R6** The catalogue never shows a book as available when its stock count is zero. Test names start "R6:".

## Files

**In scope** (the only files to change or create):

- `package.json` (create)
- `.gitignore` (create)
- `src/stock/label.js` (create)
- `src/stock/label.test.js` (create)
- `src/db/database.js` (create)
- `src/db/database.test.js` (create)
- `src/db/sample-books.js` (create)
- `src/db/sample-books.test.js` (create)

**Out of scope** (do not change, even if they look related):

- `asmeant.json`, `AGENTS.md` and everything under `docs/` and `tasks/`: project docs, not code.
- Web pages, routes and search: task card 02 builds them.
- Any way to change a stock count after a book is added: slice 02 builds that.

## Current state

- The repository has no application code. At the root are `README.md`, `AGENTS.md`, `asmeant.json`, `docs/` and `tasks/`. There is no `package.json` and no `src/` folder.
- The project uses Node.js 24 or later and only its built-in modules (decision 004 in `docs/decisions/004-tech-stack.md`): `node:sqlite` for the database, `node:test` and `node:assert/strict` for tests. Install nothing. There is no `node_modules`.
- Code is ES modules (`import`/`export`), two-space indents, single quotes, semicolons.
- On Node.js 24, `node:sqlite` may print an `ExperimentalWarning`. It is harmless and not a stop condition.
- `node:sqlite` gives `DatabaseSync`: `new DatabaseSync(path)` opens a database, `db.exec(sql)` runs SQL, and `db.prepare(sql)` gives a statement with `.run(...)`, `.get(...)` and `.all(...)`. A broken `CHECK` makes `.run` throw an error whose message contains "CHECK constraint failed". This was tried on Node 26 while planning.
- Prices are whole pence. Stock counts are whole numbers.

## Commands

| Purpose | Command | Expected |
|---|---|---|
| Verify everything | `npm run verify` | exit 0 |
| Stock label tests | `node --test src/stock/label.test.js` | all pass |
| Database tests | `node --test src/db/database.test.js src/db/sample-books.test.js` | all pass |
| Only the tests for one rule | `node --test --test-name-pattern="R2:"` | all pass, with a ✔ line for each test named "R2:" |

## Steps

### Step 1: Create the project files

Create `package.json`:

```json
{
  "name": "hollowmere-books",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "verify": "node --test"
  }
}
```

Create `.gitignore` with two lines: `node_modules/` and `*.sqlite`.

Check: `npm run verify` → exit 0 (no tests exist yet, so none run).

### Step 2: Add the stock label

In `src/stock/label.js`, export `stockLabel(stockCount)`:

- `0` → `'Out of stock'`
- `1` → `'Only 1 left'`, `2` → `'Only 2 left'`
- `3` or more → `'In stock'`
- anything that is not a whole number of zero or more (`-1`, `1.5`, `'2'`, `NaN`, `undefined`) → throw a `RangeError`. A bad count must never turn into a label.

In `src/stock/label.test.js`, add tests whose names start "R6:" and then the behaviour-sheet row they prove:

- `R6: B2 a count of 0 gives "Out of stock"`;
- `R6: B3 counts of 1 and 2 give "Only 1 left" and "Only 2 left"`;
- `R6: B4 counts of 3 and more give "In stock"` (3, 4 and 100);
- `R6: N1 property: no count of 0 is ever shown as available`: for 2,000 whole numbers drawn at random from 0 to 100,000 inclusive, plus 0, 1, 2 and 3 always, the label is `'Out of stock'` exactly when the count is 0, and is never `'In stock'` or starts with `'Only'` when the count is 0;
- `R6: a bad count throws RangeError`, for each bad input above.

Use `Math.random()` for the property test, and put the drawn number in the assertion message, so a failure shows the input.

Check: `node --test src/stock/label.test.js` → all pass.

### Step 3: Add the database and the book table

In `src/db/database.js`, export `openDatabase(path = ':memory:')`. It opens a `DatabaseSync` at `path`, creates the table if it does not exist, and returns the database:

```sql
CREATE TABLE IF NOT EXISTS book (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL CHECK (length(trim(title)) > 0),
  author TEXT NOT NULL CHECK (length(trim(author)) > 0),
  description TEXT NOT NULL DEFAULT '',
  price_pence INTEGER NOT NULL CHECK (typeof(price_pence) = 'integer' AND price_pence > 0),
  stock_count INTEGER NOT NULL CHECK (typeof(stock_count) = 'integer' AND stock_count >= 0)
);
```

Also export `addBook(db, { title, author, description = '', pricePence, stockCount })`, which inserts one book and returns its new id as a number (`Number(result.lastInsertRowid)` from `.run()`). The default matters: binding `undefined` would break the `NOT NULL` on `description`.

In `src/db/database.test.js`, add tests whose names start "R2: N2":

- adding a book with stock count 0 works, and reading it back gives 0;
- adding a book with stock count -1 throws, with "CHECK constraint failed" in the message;
- changing a book's stock count to -1 with `UPDATE book SET stock_count = -1 WHERE id = ?` throws in the same way, and the count is unchanged afterwards;
- a stock count of 1.5 throws;
- a property test: for 500 whole numbers drawn at random from -1,000 to 1,000 inclusive, adding a book succeeds exactly when the number is zero or more, and the table never holds a negative count (`SELECT count(*) FROM book WHERE stock_count < 0` gives 0).

Add one test, not named after a rule, that a price of 0 is refused.

Check: `node --test src/db/database.test.js` → all pass.

### Step 4: Add sample books for demos

In `src/db/sample-books.js`, export `addSampleBooks(db)`. If the `book` table is empty, it adds the twelve books below with `addBook` and returns 12; if the table has any book, it adds nothing and returns 0. Every book is made up. Give each a one-sentence description of your own.

| Title | Author | Price (pence) | Stock |
|---|---|---|---|
| The Lighthouse Keeper | Ada Marlow | 899 | 2 |
| A Field Guide to Puddles | Tobias Wren | 1250 | 0 |
| The Clockmaker's Daughter | Ada Marlow | 999 | 7 |
| Moths of the Northern Fells | Élodie Fairweather | 1499 | 1 |
| Bread for Beginners | Sam Okonjo | 1699 | 4 |
| the quiet harbour | Priya Castell | 799 | 3 |
| Under the Hollow Hill | Tobias Wren | 650 | 12 |
| Knots and How to Tie Them | Hal Brannock | 550 | 0 |
| The Lighthouse at Dusk | Mira Solberg | 1099 | 5 |
| Ëvenings in Port Lune | Élodie Fairweather | 1199 | 2 |
| Small Gardens | Priya Castell | 1850 | 9 |
| Winter Birds | Mira Solberg | 1350 | 1 |

These rows are chosen for the demo and the scenarios in task card 02: two books with no stock, books with one and two copies, a title in lower case, titles and authors that start with an accented capital, two titles that contain "Lighthouse", and authors with more than one book.

In `src/db/sample-books.test.js`, test that the first call on an empty database returns 12 and adds 12 books, that a second call returns 0 and leaves 12, and that "The Lighthouse Keeper" has stock count 2.

Check: `node --test src/db/sample-books.test.js` → all pass. Once it passes, stage everything with `git add -A`, so step 5 can tell whether its changes were undone.

### Step 5: Mutation proof

Show that the key tests catch a broken rule. Do each change, run the check, then undo the change exactly.

1. In `src/db/database.js`, change `stock_count >= 0` to `stock_count >= -1`. Run `node --test --test-name-pattern="R2:"` → a ✖ line names at least one failing test that starts with "R2:", not just the file. Undo it.
2. In `src/stock/label.js`, make a count of 0 give `'Only 0 left'` instead of `'Out of stock'`. Run `node --test --test-name-pattern="R6:"` → a ✖ line names at least one failing test that starts with "R6:", not just the file. Undo it.

Write down, for your report, which tests failed for each change.

Check: `git diff --stat` prints nothing (the files match what you staged in step 4), and `npm run verify` → exit 0.

## Scenario checks

| Sheet row | Scenario | Runs as | Expected |
|---|---|---|---|
| B2 | A book with stock count 0 gets its label | `node --test --test-name-pattern="R6: B2"` | 1 test passes, `R6: B2 a count of 0 gives "Out of stock"`: "Out of stock" |
| B3 | Books with one and two copies get their labels | `node --test --test-name-pattern="R6: B3"` | 1 test passes, `R6: B3 counts of 1 and 2 give "Only 1 left" and "Only 2 left"` |
| B4 | Books with three and more copies get their label | `node --test --test-name-pattern="R6: B4"` | 1 test passes, `R6: B4 counts of 3 and more give "In stock"` |
| N1 | Any stock count of zero, among 2,000 random counts | `node --test --test-name-pattern="R6: N1"` | 1 test passes, `R6: N1 property: no count of 0 is ever shown as available`: never "In stock" or "Only N left" at zero |
| N2 | Storing or updating a stock count to below zero | `node --test --test-name-pattern="R2: N2"` | The 5 tests from step 3 pass, each named "R2: N2…": refused by the database, and no negative count is stored |

A run passes only when its output shows a ✔ line for each test its expected result names, or that many ✔ lines. A run that matches no test is a failure, even though `node --test` reports a pass: its output then lists only the file name, and counts the file as one test.

## Core protections

- **Constraint:** the `CHECK` on `stock_count` in step 3 makes a negative or fractional count impossible to store (R2). The `RangeError` in step 2 stops a bad count from becoming a label.
- **Race test:** skipped. Nothing in this task card, or in slice 01, changes a stock count after a book is added, so there are no competing actions to race. Slice 02 adds the first change to stock counts and must add the race test. This skip is in the slice's remaining risks.
- **Property tests:** the random stock counts in steps 2 and 3.
- **Mutation proof:** step 5.
- **Fresh review:** by a reviewer that did not write this code, before the pull request merges. The lead agent arranges it.

## Accept checks

All must pass before the pull request is opened:

- [ ] `npm run verify` exits 0
- [ ] Every scenario check above passes, and each run shows the tests its expected result names
- [ ] No file outside "In scope" has changed, committed or not: `git diff --name-only slice/01-catalogue` and `git status --short -uall` list only files in scope
- [ ] Every new test that checks a rule names it by R number
- [ ] Step 5's two mutations each made a test fail, and both are undone
- [ ] `package.json` has no `dependencies` or `devDependencies`

When every accept check passes, commit your work on the task-card branch and report back to the lead agent: what you did, the result of each check, and any problem you found outside this task card, which you did not fix. Do not open the pull request or merge; the lead agent does that after a fresh review.

## Stop conditions

Stop and hand back to the lead agent if:

- you are not on the branch `task/01-catalogue/01-books-and-stock`;
- the code in "Current state" does not match what you find;
- this task card or the contract is silent or wrong on something the work depends on;
- the work would change the contract, break a rule listed above, or make N1 or N2 possible (a book with no stock shown as available; a stock count below zero stored);
- the work needs a file that is not in scope, or grows past about 600 changed lines;
- a check fails, and fixing it would change the expected behaviour;
- the same check still fails after two honest attempts;
- a Core protection that applies cannot be provided;
- a problem outside this task card blocks the work: do not fix it here;
- the next step needs a protected path (`asmeant.json`), a command that needs the owner's say-so, or anything that cannot be undone;
- `node:sqlite` is missing or does not enforce the `CHECK` constraints on your Node.js version, or the tests need any package from outside Node.js.

A hand-back says what was done, what is blocked and why, and the question, with a recommended answer. Leave the branch clean, with all work committed or none.

## Notes for maintainers

Slice 02 adds the first code that changes a stock count. It must go through the database, so the `CHECK` stays the last line of defence, and it must add a race test with two changes to the last copy at once. Reviewers: check that nothing turns a stock count into words except `stockLabel`, so R6 holds on every page.
