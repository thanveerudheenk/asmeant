# Task card 02: Customers can browse, search and open books

Slice: 01 catalogue, slice issue: not opened (this example has no code host; the issue's body is in `slice-issue.md`)
Slice branch: `slice/01-catalogue`
Task-card branch: `task/01-catalogue/02-catalogue-pages`
Depends on: 01
Kind: build
Core: no
Executor: standard
Planned at: commit `7dd5363`, 2026-12-18

**To the executor.** Everything you need is in this file and the files it names. Work through the steps in order. After each step, run its check and compare the result with the expected one before you go on. If a stop condition happens, stop and hand back; do not improvise.

**First, check the branch.** Run `git branch --show-current`. It must print `task/01-catalogue/02-catalogue-pages`. If it prints anything else, stop and hand back: do not switch branches or make one.

**Then, check for drift.** Run `git diff --stat 7dd5363..HEAD -- package.json src/catalogue src/web`. Task card 01 creates `package.json` after this task card was written, so that file is expected to show; compare it with "Current state" below. If any file in scope differs from "Current state", or task card 01's code does not match it, that is a stop condition.

## Goal

Hollowmere Books is a small bookshop. People in its town buy books elsewhere because they cannot tell whether the shop has a book before they walk in. After this task card, anyone can open the shop's website, see every book with its price and whether it is in stock, search by title or author, and open a page for one book. Nothing can be bought yet. Task card 01 has already built the database, the sample books and the stock label; this task card builds the pages and routes on top of them.

## Contract part it builds

- Screens: book list, book page, "book not found" page. Plain HTML made on the server.
- `GET /` redirects to `/books`.
- `GET /books` lists every book by title, A to Z, ignoring capitals with the same folding as search; books with the same title are ordered by author, then id. Each book in the list shows its title, author, price and stock label, and links to its page.
- `GET /books?q={text}` lists the books whose title or author contains the text, in the same order and with the same details. The text is matched literally, with no wildcards, and capitals are ignored for every letter, including accented ones such as "Ë", by folding both sides in the app rather than in the database. Books with a stock count of zero are listed and found by search like any other book. With no match, the page says "No books match" and the text, and links to `/books`. An empty or spaces-only `q` lists every book.
- `GET /books/{id}` shows the book's title, author, price, description and stock label. An unknown or malformed id answers `404` with the "We can't find that book" page and a link to `/books`.
- Every page that shows stock uses `stockLabel(stockCount)`.
- Prices show in pounds with two decimals, such as "£8.99".
- Search text and book text are escaped before they go into a page.

## Rules kept

- **R6** The catalogue never shows a book as available when its stock count is zero. Tests that check it contain "R6:" in their name.

## Files

**In scope** (the only files to change or create):

- `package.json` (add one script)
- `src/catalogue/books.js` (create)
- `src/catalogue/books.test.js` (create)
- `src/web/pages.js` (create)
- `src/web/app.js` (create)
- `src/web/server.js` (create)
- `src/web/app.test.js` (create)

**Out of scope** (do not change, even if they look related):

- `src/db/` and `src/stock/`: Core code from task card 01. Use it; do not change it. If it seems wrong, that is a stop condition.
- `asmeant.json`, `AGENTS.md` and everything under `docs/` and `tasks/`.
- Baskets, checkout and staff pages: later slices.

## Current state

Task card 01 merges into `slice/01-catalogue` before this one starts. It builds what is listed here, which did not exist yet when this task card was written. Check each item before step 1.

- The project uses Node.js 24 or later and only its built-in modules (decision 004). Install nothing. Code is ES modules, two-space indents, single quotes, semicolons. Tests use `node:test` and `node:assert/strict`, sit next to the code, and are named `*.test.js`.
- `package.json` (built by task card 01) has `"type": "module"`, no dependencies, and one script: `"verify": "node --test"`.
- `.gitignore` (built by task card 01) ignores `node_modules/` and `*.sqlite`, so a database file made by `npm start` is never committed.
- `src/db/database.js` (built by task card 01) exports:
  - `openDatabase(path = ':memory:')`: opens a `node:sqlite` `DatabaseSync`, creates the `book` table if needed, and returns the database.
  - `addBook(db, { title, author, description, pricePence, stockCount })`: adds one book and returns its id.
  - The `book` table has columns `id`, `title`, `author`, `description`, `price_pence` and `stock_count`.
- `src/db/sample-books.js` (built by task card 01) exports `addSampleBooks(db)`. On an empty database it adds twelve made-up books and returns 12; if the `book` table already has a book, it adds nothing and returns 0, so a restart never adds them twice. The descriptions are written by task card 01, so tests read them with `getBook`, never as fixed text. Among the books:

  | Title | Author | Price (pence) | Stock |
  |---|---|---|---|
  | The Lighthouse Keeper | Ada Marlow | 899 | 2 |
  | The Clockmaker's Daughter | Ada Marlow | 999 | 7 |
  | The Lighthouse at Dusk | Mira Solberg | 1099 | 5 |
  | A Field Guide to Puddles | Tobias Wren | 1250 | 0 |
  | Knots and How to Tie Them | Hal Brannock | 550 | 0 |
  | Moths of the Northern Fells | Élodie Fairweather | 1499 | 1 |
  | Ëvenings in Port Lune | Élodie Fairweather | 1199 | 2 |
  | the quiet harbour | Priya Castell | 799 | 3 |
  | Under the Hollow Hill | Tobias Wren | 650 | 12 |

  In title order, with the folding below, the twelve are: A Field Guide to Puddles, Bread for Beginners, Ëvenings in Port Lune, Knots and How to Tie Them, Moths of the Northern Fells, Small Gardens, The Clockmaker's Daughter, The Lighthouse at Dusk, The Lighthouse Keeper, the quiet harbour, Under the Hollow Hill, Winter Birds. This order was worked out while planning with the comparison in step 1.
- `src/stock/label.js` (built by task card 01) exports `stockLabel(stockCount)`: "Out of stock" at 0, "Only 1 left" and "Only 2 left", "In stock" from 3. It throws `RangeError` for a count that is not a whole number of zero or more.

Check before step 1, from the repository root: `node -e "Promise.all(['./src/db/database.js','./src/db/sample-books.js','./src/stock/label.js'].map(p=>import(p))).then(([d,s,l])=>{const db=d.openDatabase();console.log(s.addSampleBooks(db), l.stockLabel(0), typeof d.addBook)})"` → prints `12 Out of stock function`.

## Commands

| Purpose | Command | Expected |
|---|---|---|
| Verify everything | `npm run verify` | exit 0 |
| This task card's tests | `node --test src/catalogue/books.test.js src/web/app.test.js` | all pass |
| One scenario | `node --test --test-name-pattern="B5" src/web/app.test.js` | 1 test passes, with a ✔ line naming the "B5" test |
| Run the site | `npm start` | prints the address; the site answers on port 3000 |

## Steps

### Step 1: Find and order books

In `src/catalogue/books.js`, export:

- `fold(text)`: returns `text.normalize('NFC').toLocaleLowerCase('en-GB')`. This is the one way capitals are ignored, for search and for sorting.
- `listBooks(db, query = '')`: reads every row of `book`, turns each into `{ id, title, author, description, pricePence, stockCount }`, and returns them sorted. Sort with `fold(a.title).localeCompare(fold(b.title), 'en-GB')`, then the same on `author`, then by `id`. If `query.trim()` is empty, return every book. Otherwise return only the books where `fold(title)` or `fold(author)` includes `fold(query.trim())`. Filter in JavaScript, not in SQL, so `%` and `_` are plain characters.
- `getBook(db, id)`: `id` is a whole number; returns the book in the same shape, or `undefined` if there is none.

In `src/catalogue/books.test.js`, using `openDatabase()` and `addSampleBooks(db)`:

- `listBooks(db)` gives the twelve titles in the order under "Current state";
- `listBooks(db, 'LIGHTHOUSE')` gives The Lighthouse at Dusk, then The Lighthouse Keeper;
- `listBooks(db, 'marlow')` gives The Clockmaker's Daughter, then The Lighthouse Keeper;
- `listBooks(db, 'ëVENINGS')` gives Ëvenings in Port Lune, and `listBooks(db, 'élodie')` gives both Élodie Fairweather books;
- `listBooks(db, '%')` and `listBooks(db, 'zebra')` give an empty list;
- `listBooks(db, '   ')` gives all twelve;
- `listBooks(db, 'puddles')` includes A Field Guide to Puddles, with `stockCount` 0. This test checks R6, so name it `R6: out-of-stock books stay in search results`;
- `getBook(db, 9999)` is `undefined`.

Check: `node --test src/catalogue/books.test.js` → all pass.

### Step 2: Make the pages

In `src/web/pages.js`, export functions that each return a whole HTML page as a string, with `<!DOCTYPE html>`, `<html lang="en-GB">`, `<meta charset="utf-8">` and a `<title>`:

- `escapeHtml(text)`: replaces `&` with `&amp;`, `<` with `&lt;`, `>` with `&gt;`, `"` with `&quot;` and `'` with `&#39;`. Every title, author, description and search text goes through it, so "The Clockmaker's Daughter" appears in the page as `The Clockmaker&#39;s Daughter`. Fixed page text, such as "We can't find that book", is written as it is, not escaped.
- `formatPrice(pence)`: `'£' + (pence / 100).toFixed(2)`, so 899 gives "£8.99" and 1250 gives "£12.50".
- `bookListPage({ books, query })`: a search form (`<form method="get" action="/books">` with `<input name="q">`, holding the escaped query), then one `<li>` per book with a link to `/books/{id}` on the title, the author, the price and `stockLabel(book.stockCount)`. If `query.trim()` is not empty and `books` is empty, show `No books match "{escaped query}".` and a link to `/books` reading "See every book".
- `bookPage(book)`: the title, author, price, description and `stockLabel(book.stockCount)`, and a link to `/books`.
- `notFoundPage()`: "We can't find that book", and a link to `/books`.

Import `stockLabel` from `../stock/label.js`. Never write a stock label any other way.

Check: `node -e "import('./src/web/pages.js').then(p=>console.log(p.formatPrice(899), p.escapeHtml('<a>')))"` → `£8.99 &lt;a&gt;`.

### Step 3: Route requests

In `src/web/app.js`, export `createApp(db)`, which returns a `(request, response)` handler for `node:http`:

- `GET /` → `302`, `Location: /books`.
- `GET /books` → `200`, `Content-Type: text/html; charset=utf-8`, `bookListPage({ books: listBooks(db, q), query: q })`, where `q` is the `q` search parameter or `''`. Read it with `new URL(request.url, 'http://localhost')`.
- `GET /books/{id}` → if `id` matches `^[1-9][0-9]*$` and `getBook` finds the book, `200` with `bookPage(book)`; otherwise `404` with `notFoundPage()`.
- Any other path, or any method other than `GET` → `404` with `notFoundPage()`.
- Every HTML response, `200` or `404`, sends `Content-Type: text/html; charset=utf-8`.

In `src/web/server.js`: open the database at `process.env.DB_PATH`, or `shop.sqlite` if it is not set; call `addSampleBooks(db)`; start `http.createServer(createApp(db))` on `process.env.PORT`, or `3000`; and print `Hollowmere Books is running at http://localhost:{port}/`.

In `package.json`, add the script `"start": "node src/web/server.js"`, and change nothing else.

Check: `npm start` (set `PORT` if 3000 is busy, and use that port in the URL below), then in a second terminal `node -e "fetch('http://localhost:3000/books').then(r=>r.text()).then(t=>console.log(t.includes('The Lighthouse Keeper')))"` → `true`. Stop the server, and check that `git status --short` does not list `shop.sqlite`.

### Step 4: Scenario tests

In `src/web/app.test.js`, start `http.createServer(createApp(db))` on port `0` in a `before` hook, with `db = openDatabase()` and `addSampleBooks(db)`, close it in `after`, and use `fetch`. Write one test for each row of "Scenario checks" below that runs in this file, and name it after its row, such as `B2, R6: a book with no stock stays in the list, labelled "Out of stock"`. Each test checks what its "Expected" cell says. Compare titles, authors and descriptions with `escapeHtml(value)`, and take stock counts and descriptions from `listBooks(db)` and `getBook(db, id)`, not from fixed text.

Also add, in `src/web/app.test.js`: `GET /` answers `302` with `Location: /books`; each row on `/books` links to `/books/{id}` for its book; `/books?q=%20%20` lists all twelve books. And in `src/catalogue/books.test.js`: with `addBook`, two books with the same title by different authors come out ordered by author, in a test named `B1: books with the same title are listed by author`.

Check: `node --test src/web/app.test.js` → all pass, and `npm run verify` → exit 0.

## Scenario checks

| Sheet row | Scenario | Runs as | Expected |
|---|---|---|---|
| B1, R6 | Open `/books` | `node --test --test-name-pattern="B1" src/web/app.test.js` | 1 test passes, named "B1, R6: …": `200`; the twelve titles appear in the order under "Current state"; each has its author, price and stock label |
| B1 (same title) | List two books that share a title | `node --test --test-name-pattern="B1" src/catalogue/books.test.js` | 1 test passes, `B1: books with the same title are listed by author` |
| B2, R6 | Open `/books`, look at A Field Guide to Puddles | `--test-name-pattern="B2"` | 1 test passes, named "B2, R6: …": listed, in its place by title, with "Out of stock" |
| B3, R6 | Open `/books`, look at Moths of the Northern Fells and The Lighthouse Keeper | `--test-name-pattern="B3"` | 1 test passes, named "B3, R6: …": "Only 1 left" and "Only 2 left" |
| B4, R6 | Open `/books`, look at the quiet harbour and Under the Hollow Hill | `--test-name-pattern="B4"` | 1 test passes, named "B4, R6: …": "In stock" for both |
| B5, R6 | Search `/books?q=LIGHTHOUSE` | `--test-name-pattern="B5"` | 1 test passes, named "B5, R6: …": only The Lighthouse at Dusk and The Lighthouse Keeper, with "£10.99", "£8.99" and their stock labels |
| B6, R6 | Search `/books?q=marlow`, and `/books?q=%C3%A9LODIE` ("éLODIE") | `--test-name-pattern="B6"` | 1 test passes, named "B6, R6: …": Ada Marlow's two books; Élodie Fairweather's two books; each with its stock label |
| B7 | Search `/books?q=zebra`, and `/books?q=%25` ("%") | `--test-name-pattern="B7"` | 1 test passes, named "B7: …": `200`, "No books match" with the search text, a link to `/books`, no book listed |
| B8, R6 | Open The Lighthouse Keeper's page | `--test-name-pattern="B8"` | 1 test passes, named "B8, R6: …": its title, "Ada Marlow", "£8.99", its description, "Only 2 left" |
| B9 | Open `/books/9999` and `/books/abc` | `--test-name-pattern="B9"` | 1 test passes, named "B9: …": `404`, "We can't find that book", a link to `/books` |
| N1, R6 | For every sample book with stock count 0, look at its row on `/books`, its row in a search for its title, and its page | `--test-name-pattern="N1"` | 1 test passes, named "N1, R6: …": "Out of stock" in all three, and never "In stock" or "Only" for that book |
| N3 | Open a link to `/books?q=<script>` | `--test-name-pattern="N3"` | 1 test passes, named `N3: search text is escaped`: the page holds `&lt;script&gt;`, never `<script>` from the search text |

Where a row gives only the pattern, the whole command is `node --test --test-name-pattern="{row}" src/web/app.test.js`. A run passes only when its output shows a ✔ line for the one test its expected result names. A run that matches no test is a failure, even though `node --test` reports a pass: its output then lists only the file name, and counts the file as one test.

## Core protections

None: no file in scope matches a Core path (`src/db/**`, `src/stock/**`). This task card only reads books through task card 01's functions and shows stock through `stockLabel`.

## Accept checks

All must pass before the pull request is opened:

- [ ] `npm run verify` exits 0
- [ ] Every scenario check above passes, and each run shows the tests its expected result names
- [ ] No file outside "In scope" has changed, committed or not: `git diff --name-only slice/01-catalogue` and `git status --short -uall` list only files in scope
- [ ] Every new test that checks a rule names it by R number
- [ ] `grep -rn --exclude="*.test.js" "Out of stock\|In stock\|left'" src/web src/catalogue`, in a POSIX shell such as Git Bash, finds nothing: labels come only from `stockLabel`
- [ ] `package.json` still has no dependencies

When every accept check passes, commit your work on the task-card branch and report back to the lead agent: what you did, the result of each check, and any problem you found outside this task card, which you did not fix. Do not open the pull request or merge; the lead agent does that after a fresh review.

## Stop conditions

Stop and hand back to the lead agent if:

- you are not on the branch `task/01-catalogue/02-catalogue-pages`;
- the code in "Current state" does not match what you find, including anything task card 01 built;
- this task card or the contract is silent or wrong on something the work depends on;
- the work would change the contract, break a rule listed above, or make a "must never happen" row possible;
- the work needs a file that is not in scope, or grows past about 600 changed lines;
- a check fails, and fixing it would change the expected behaviour;
- the same check still fails after two honest attempts;
- a problem outside this task card blocks the work: do not fix it here;
- the next step needs a protected path, a command that needs the owner's say-so, or anything that cannot be undone;
- the expected order of titles under "Current state" does not come out of the sort in step 1 on your Node.js version.

A hand-back says what was done, what is blocked and why, and the question, with a recommended answer. Leave the branch clean, with all work committed or none.

## Notes for maintainers

Search reads every book and filters in JavaScript, which is option A, the one the owner chose. That is fine for the few thousand books a small shop has; with many more, move the folding into a stored column. Slice 03 adds "add to basket" on these pages: an out-of-stock book must not get that button (R1).

What to look at closely in the review, under the two headings of the reviewer's report:

- **Pass 1: the task card.** The order of titles, accented capitals included, and that every scenario check ran the test it names.
- **Pass 2: code and security.** Every value written into a page goes through `escapeHtml` (N3), and no page writes a stock label except through `stockLabel` (R6).
