# Slice 01: Catalogue

Last verified: {YYYY-MM-DD, stamped by `close` of this slice, and of any later slice that marks a line here}
Slice issue: not opened (this example has no code host; the issue's body is in `slice-issue.md`)
Slice branch: `slice/01-catalogue`
Task cards: `tasks/01-catalogue/` while the slice is open; after close, a link to that folder at its last commit
Rules this slice relies on: R2, R6

## Owns

- Screens: book list (all books, and search results), book page, "book not found" page
- Routes: `GET /`, `GET /books`, `GET /books/{id}`
- Data: book, with its stock count
- Rules: R6, and the database constraint for R2

## Behaviour sheet

The owner approves this section at Approve.

### Owner's cases

1. "I search for 'lighthouse' and find The Lighthouse Keeper, with its price, and it tells me there are only two copies left."
2. "A book we've sold out of still shows in the list, but it says out of stock, so nobody walks in for it."
3. "Someone types the author's name instead of the title, and still finds the book."

### Expected outcomes

| ID | When | Then | Rule |
|---|---|---|---|
| B1 | A customer opens the catalogue | Every book is listed by title, A to Z, ignoring capitals, each with its title, author, price and stock label | R6 |
| B2 | A book's stock count is zero | It stays in the list, in its usual place, labelled "Out of stock" (owner's case 2) | R6 |
| B3 | A book has one or two copies | It is labelled "Only N left", where N is its stock count (owner's case 1) | R6 |
| B4 | A book has three or more copies | It is labelled "In stock" | R6 |
| B5 | A customer searches for part of a title, in any mix of capitals, such as "lighthouse" | Every book whose title contains it is listed, with price and stock label (owner's case 1) | R6 |
| B6 | A customer searches for part of an author's name | Every book by a matching author is listed (owner's case 3) | R6 |
| B7 | A search matches no book | The page says "No books match" and the search text, with a link back to every book | |
| B8 | A customer opens one book | Its page shows the title, author, price, description and stock label (owner's case 1) | R6 |
| B9 | A customer opens a book that does not exist | A "We can't find that book" page, with a link back to every book | |

### Decisions for the owner

| ID | Question | Recommended answer | Owner's answer |
|---|---|---|---|
| D1 | How should a book's stock show? | "In stock" at four or more; "Only N left" at one to three; "Out of stock" at zero. Never the exact count above three | "Only N left" at one or two copies, not three; "In stock" from three; "Out of stock" at zero |
| D2 | Do out-of-stock books stay in the list and in search results? | Yes, in their usual place, labelled "Out of stock", so customers know the shop carries them | As recommended |
| D3 | What does search match? | Any part of the title or the author's name, ignoring capitals | As recommended |
| D4 | In what order are books listed? | By title, A to Z, ignoring capitals | As recommended |

### Must never happen

- **N1** A book whose stock count is zero shows as "In stock" or "Only N left". (R6)
- **N2** A stock count below zero is stored. (R2)

## Contract

Fresh review against the behaviour sheet: 2026-12-18, passed in round three. Round one found the list, search and book page fields missing, out-of-stock books not named in search results, and search that folded only A to Z capitals and treated `%` as a wildcard; round three checked the owner's change to D1.
Approved: 2026-12-18, approved with one change: D1, "Only N left" from two copies down, not three.

### What users can do

A customer can see every book the shop sells, with its price and whether it is in stock, search by title or author, and open a page for one book. Nobody needs an account. Nothing can be bought yet, and stock counts are changed only by staff, from slice 02.

### Technical part

- Screens: book list, book page, "book not found" page. Plain HTML made on the server (decision 004).
- Routes:
  - `GET /` redirects to `/books`.
  - `GET /books` lists every book by title, A to Z, ignoring capitals with the same folding as search; books with the same title are ordered by author, then id. Each book in the list shows its title, author, price and stock label, and links to its page.
  - `GET /books?q={text}` lists the books whose title or author contains the text, in the same order and with the same details. The text is matched literally, with no wildcards, and capitals are ignored for every letter, including accented ones such as "Ë", by folding both sides in the app rather than in the database. Books with a stock count of zero are listed and found by search like any other book. With no match, the page says "No books match" and the text, and links to `/books`. An empty or spaces-only `q` lists every book.
  - `GET /books/{id}` shows the book's title, author, price, description and stock label. An unknown or malformed id answers `404` with the "We can't find that book" page and a link to `/books`.
- Data: a `book` has an id, a title, an author, a description, a price in pence (a whole number above zero), and a stock count (a whole number, zero or more). A `CHECK` constraint in the database keeps the stock count at zero or more (R2). The schema the app creates on start is the source of detail, and the tests named "R2:" check it.
- Stock label: `stockLabel(stockCount)` gives "Out of stock" at zero, "Only N left" at one or two (so "Only 1 left" at one), and "In stock" from three. Every page that shows stock uses it. The tests named "R6:" check it.
- Prices show in pounds with two decimals, such as "£8.99".
- Search text and book text are escaped before they go into a page.

## Decisions

| ID | Decision | Made by | Date | Decision record |
|---|---|---|---|---|
| D1 | "Only N left" at one or two copies; "In stock" from three; "Out of stock" at zero. The exact count is never shown above two | Owner | 2026-12-18 | none |
| D2 | Out-of-stock books stay in the list and in search results, in their usual place | Owner | 2026-12-18 | none |
| D3 | Search matches any part of the title or the author's name, ignoring capitals | Owner | 2026-12-18 | none |
| D4 | Books are listed by title, A to Z, ignoring capitals | Owner | 2026-12-18 | none |

## Task cards

| Order | Task card | Builds | Depends on | Core |
|---|---|---|---|---|
| 01 | Books and stock | The project, the book table with its stock count constraint, sample books, and the stock label | none | yes |
| 02 | Catalogue pages | The book list, search, the book page and the "book not found" page | 01 | no |

## Remaining risks

- **Race test skipped** in task card 01: nothing in this slice changes a stock count after a book is added, so there is nothing to race. Slice 02 adds the first change to stock counts, and its task cards must add the race test.
- The outside review of the Core code (`src/db/`, `src/stock/`) is still to come. It is already on the launch gate.
- Search reads every book on each request. That is fine for the few thousand books the shop has, but it has not been tried with more.
