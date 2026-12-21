# Slice {NN}: {Topic}

Last verified: not yet, slice open
Slice issue: {#issue number}
Slice branch: `slice/{NN}-{topic}`
Task cards: `tasks/{NN}-{topic}/` while the slice is open; after close, a link to that folder at its last commit
Rules this slice relies on: {rule numbers from the project brief, for example R1, R2, R3}
Research: {link to each research note, or "none needed" and why in a few words}
Kind: research slice
Learning: {on or off}

> How to fill this in: save as `docs/slices/{NN}-{topic}.md`. `shape` writes "Owns", the behaviour sheet and the contract, `plan` writes the task-card list, and `close` stamps "Last verified". Leave "Last verified" reading "not yet, slice open" until then: `close` of this slice replaces it with the date, and `close` of any later slice that marks a line here updates that date. Replace each `>` guidance block with the real content, and delete the guidance.
>
> Once the slice is accepted, a later slice that changes one of its decisions or contract lines, or a line of "How it works", adds "Changed by slice {NN}, D{n}" to the end of that line, naming the later slice and its decision, and leaves the rest of the line as it was. A refactor that keeps behaviour the same does not edit this doc, except to fix the path of a file it moves.
>
> Delete the line "Kind: research slice" and the "Questions" section, unless this slice only answers questions and writes no code. A research slice keeps both, and leaves out the behaviour sheet, the contract, the task cards, and the "Task cards" and "Learning" lines above.
>
> "Learning" comes from the project brief, unless the owner chooses differently for this slice at Approve. If it is off, delete the "Options" and "How it works" sections; if the brief has it off too, or does not mention it, delete the line as well.
>
> The examples number rules R1, R2… and decisions D1, D2…, the defaults. If the project brief has an "ID scheme" line, use that numbering instead.

## Owns

> What goes here: the screens, routes, data and rules (by number) this slice makes or is the main place to define, so a search for any of them finds this doc. A later slice whose contract or rules overlap this list reads this doc first.
>
> Example:
> - Screens: basket, checkout, order confirmation
> - Routes: `POST /basket/items`, `POST /checkout`, `POST /payments/callback`
> - Data: order, stock hold
> - Rules: R1, R2, R3

## Questions

> Research slice only. What goes here: the questions the slice answers, and what each answer decides. The owner approves them at Approve. `shape` fills in the answers after that, each with a link to the research note that holds the detail.
>
> Example:
>
> | ID | Question | What it decides | Answer |
> |---|---|---|---|
> | Q1 | What tax is due on a book posted abroad? | Whether the shop posts abroad at all | |
> | Q2 | Which postal services track parcels abroad, and for how much? | What the customer pays for postage | |

Fresh review of the questions: {YYYY-MM-DD}, {result}
Approved: {YYYY-MM-DD}, {approved, or what the owner changed}

## Behaviour sheet

The owner approves this section at Approve.

### Owner's cases

> What goes here: two or three cases the owner writes before reading the agent's draft, in their own words. Each one appears again below as at least one expected outcome.
>
> Example: "I order the last copy of a book. My friend tries to order it a minute later and is told it is sold out."

### Expected outcomes

> What goes here: what the slice does, one row each, in plain words. Every row becomes a scenario check in some task card, so give each an ID.
>
> Example:
>
> | ID | When | Then | Rule |
> |---|---|---|---|
> | B1 | A customer pays for the last copy of a book | The order is confirmed and the stock count goes to zero | R2 |
> | B2 | Another customer then opens that book | They see "out of stock" and cannot add it to the basket | R1 |
> | B3 | A customer's payment fails | No order is made, and the stock count is unchanged | R3 |

### Decisions for the owner

> What goes here: the business decisions only the owner can make, usually three to seven, each with a recommended answer. The owner's answer is filled in at Approve.
>
> Example:
>
> | ID | Question | Recommended answer | Owner's answer |
> |---|---|---|---|
> | D1 | Can a customer reserve a book that is out of stock? | No, not in this slice: show "out of stock" and offer to email when it is back | |
> | D2 | How long does a book stay in a basket before someone else can buy it? | 15 minutes | |

### Must never happen

> What goes here: outcomes that would be a serious failure, each with the rule it protects, and every abuse case from the contract's Security part, with the operation it guards. Each one also becomes a scenario check.
>
> Example:
> - **N1** Two customers both pay for the last copy. (R1)
> - **N2** A customer is charged twice for one order. (R3)
> - **N3** Someone who is not the payment provider tells the shop that an order is paid. (abuse of `POST /payments/callback`)
> - **N4** One visitor holds every copy of a book without paying. (abuse of `POST /checkout`)

## Options

> Only with Learning on. What goes here: two or three real ways to build this slice, each able to meet the whole behaviour sheet, then a recommendation. `shape` writes it, and the owner chooses at Approve. The choice becomes one of the slice's decisions, or a decision record if later slices must follow it.
>
> Example:
>
> | | A. Hold the stock at checkout | B. Check the stock when payment arrives |
> |---|---|---|
> | How it works | Starting checkout sets the copies aside for 15 minutes | Anyone can start to pay; the first payment to arrive gets the book |
> | Cost | Nothing extra to run | Card fees on every refund |
> | Complexity | A hold that has to end on time | Simple, until a late payment has to be refunded |
> | Speed | One more write at checkout | Nothing extra |
> | Risks | One visitor holds many copies | A customer pays, then hears the book is gone |
> | Locks us into | Every later way to buy must use the same hold | Refunds from the first day |
>
> Recommended: A. Nobody should pay for a book and then lose it.

## Contract

> How to fill this in: `shape` drafts the contract alongside the behaviour sheet. A fresh reviewer checks it against the sheet before the owner sees either: every expected outcome has a way to happen, nothing here allows what the sheet forbids, and the Security part leaves out no operation and no likely abuse.

Fresh review against the behaviour sheet: {YYYY-MM-DD}, {result}
Approved: {YYYY-MM-DD}, {approved, or what the owner changed; filled in by `shape` at Approve}
Amended: {YYYY-MM-DD}, D{n}, {the change in one line}

> "Amended" lines: one for each change to the behaviour sheet or contract that the owner approved after Approve, oldest first. Delete the line above until there is one. The sheet and the contract are changed to match: a changed row keeps its ID, and a row that no longer applies is marked "Dropped, D{n}".
>
> Example: Amended: {YYYY-MM-DD}, D5, a customer is told why their payment failed, not only that it did.

### What users can do

> What goes here: the plain summary the owner approves at Approve. Behaviour only, no technical detail.
>
> Example: A customer can add books to a basket, change quantities and pay. Staff can see each new order.

### Technical part

> What goes here: what other code will rely on: screens, routes, data shapes, events. Point to the source of detail rather than repeating it. Name it the way a search finds it, as a route, a type, a schema or the tests named after a rule, rather than as a file path, which a refactor can move. Mark a line that rests on a question only code can answer "(guess: a spike will settle this)", with the question; take the mark off once the spike has answered it.
>
> Example:
> - Screens: basket, checkout, order confirmation.
> - Routes: `POST /basket/items`, `POST /checkout`, `POST /payments/callback`.
> - Data: an order has items, a total, and a status of `pending`, `paid` or `cancelled`. The `Order` type is the source of detail, and the tests named "R3:" check it.

#### Security

> What goes here: one row for each operation, meaning each route, command or job someone can set off: who may call it, what data it reads and writes, and how someone could abuse it. Each abuse case becomes a "must never happen" row above, named here. If an operation has nothing worth abusing, say why.
>
> Example:
>
> | Operation | Who may call it | Reads and writes | How someone could abuse it |
> |---|---|---|---|
> | `POST /checkout` | Any customer | Reads stock; writes an order and a stock hold | Hold every copy and never pay: N4 |
> | `POST /payments/callback` | Only the payment provider, checked by its signature | Writes an order's status | Send a false "paid" message: N3 |

## Decisions

> What goes here: every decision made during the slice: the owner's answers above, answers the owner gives later on the slice issue, and technical choices made since. This is the slice's only list of decisions; the slice issue links here. A binding one also gets a decision record.
>
> Example, with a line a later slice changed:
>
> | ID | Decision | Made by | Date | Decision record |
> |---|---|---|---|---|
> | D1 | No reservations for out-of-stock books in this slice. Changed by slice 05, D2 | Owner | {YYYY-MM-DD} | none |
> | D3 | Hold basket stock with a row lock, not a counter in memory | Lead agent | {YYYY-MM-DD} | 004 |

## Task cards

> What goes here: the task cards in build order, written by `plan`. Progress is tracked on the slice issue's checklist, not here.
>
> Example:
>
> | Order | Task card | Builds | Depends on | Core |
> |---|---|---|---|---|
> | 01 | Basket | Adding and changing basket items | none | no |
> | 02 | Stock hold | Holding stock while a basket waits | 01 | yes |
> | 03 | Checkout and payment | Paying, and confirming the order | 02 | yes |

## How it works

> Only with Learning on. `prove` writes this from the code as built, in plain words, for an owner who does not read code. Name parts by route, type and tests named after a rule, not by file path. "Last verified" at the top covers this section too. Cover each of these in a short paragraph:
>
> - **The flow:** what happens, step by step, when someone uses the slice.
> - **The key parts:** each one, and what it is for.
> - **What was hard, and how it was solved.**
> - **Trade-offs made,** and where the build departed from the chosen option.
> - **What breaks first** under load or growth.
> - **What to look at again later,** and what would be the sign to do it.
>
> Example, for the flow: `POST /checkout` locks the stock of each book in the basket, checks the count, and writes a hold that ends in 15 minutes. The customer then pays on the provider's page. `POST /payments/callback` marks the order as paid and turns the hold into a sale.

## Remaining risks

> What goes here: what is still unproven, in plain words, kept current through the slice. This is the slice's only list of risks; the slice issue and the acceptance pack link here. Name every Core protection a task card skipped, with the reason, and every review finding that was not fixed. Mark a risk that must be dealt with before launch "before launch", and `close` adds it to the launch gate. If the brief says "Real users: no", there is no launch gate: mark it "before real users" instead, and it stays here until the owner wants real users and `frame` copies it onto a new gate.
>
> Example: The payment callback is tested against the provider's test mode only. Before launch: test one real payment end to end (added to the launch gate).
>
> The same risk, in a project with "Real users: no": The payment callback is tested against the provider's test mode only. Before real users: test one real payment end to end.
