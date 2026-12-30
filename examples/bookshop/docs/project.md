# Hollowmere Books: project brief

Approved at Frame: 2026-12-18
Last verified: 2026-12-18
Learning: on
Real users: yes
Open slices: 2

## Problem and outcome

People in Hollowmere order books from large online sellers, because they cannot tell whether Hollowmere Books has a book before they walk in. When this works, a reader can see what is on the shop's shelves, buy it online, and collect it in the shop or have it posted.

## Users and roles

- **Customer:** browses the catalogue and buys as a guest. Needs no account.
- **Staff:** changes stock counts and marks orders as collected or sent.
- **Manager:** the owner. Everything staff can do, plus refunds and price changes.

## Scope

- **Now:** the catalogue with stock counts, a basket and checkout, collecting in the shop or posting, a staff order list, refunds.
- **Later:** gift cards, a loyalty scheme.
- **Never:** selling second-hand books on behalf of customers, or selling for other shops.

## Always-true rules

- **R1** A book is never sold when its stock count is zero.
- **R2** A book's stock count is never below zero.
- **R3** An order is paid for at most once.
- **R4** The price a customer pays is the price shown at checkout.
- **R5** Only the manager can issue a refund.
- **R6** The catalogue never shows a book as available when its stock count is zero. Added by slice 01.

## Constraints

- Hosting costs under 30 pounds a month.
- Card details never reach the shop's computers. Payment goes through a payment provider's hosted checkout page (decision 001).
- No hard deadline. The owner would like customers browsing online within two months.
- A customer who buys online can cancel within 14 days of receiving the book, and gets a refund (decision 003).
- In-shop sales go through the shop's till, which does not talk to the website. Staff change stock counts by hand after an in-shop sale.

## Decisions

- 001, take payment through a payment provider's hosted checkout page (`docs/decisions/001-hosted-checkout.md`).
- 002, customers buy as guests, with no accounts (`docs/decisions/002-guest-checkout.md`).
- 003, online orders can be cancelled within 14 days of delivery, for a full refund (`docs/decisions/003-cancellation-period.md`).
- 004, build with Node.js and its built-in SQLite, as server-made pages on one small server (`docs/decisions/004-tech-stack.md`).

## Open questions

- How long are order records kept? Six years from the end of the financial year they belong to (researched: GOV.UK, "Running a limited company: company and accounting records", https://www.gov.uk/running-a-limited-company/company-and-accounting-records). The owner's accountant confirms, before slice 03, the first slice that stores orders.
- What does posting cost the customer? The owner answers before slice 05, posting.

## Slice map

| Slice | What the owner can try | Needs | Status |
|---|---|---|---|
| 01 Catalogue | Browse and search books, and see what is in stock | none | In progress |
| 02 Stock counts | Staff sign in and change a book's stock count | 01 | Planned |
| 03 Basket and checkout | Put books in a basket, pay, and collect them in the shop | 01 | Planned |
| 04 Staff orders and refunds | See new orders, mark them as collected, and issue a refund | 02, 03 | Planned |
| 05 Posting | Choose to have books posted, pay for postage, and staff mark posted orders as sent | 03, 04 | Planned |
| 06 Gift cards | Buy a gift card, and spend it on a book | 03 | Deferred 2026-12-18: the owner wants to see people buying online first |

## Launch gate seed

- A lawyer has checked the returns and privacy wording on the site.
- The payment provider has approved the shop's live account.
