# {Project name}: project brief

Approved at Frame: not yet
Last verified: not yet
Learning: {on or off}
Real users: {yes or no}
Open slices: {a whole number from 1, or "no limit"}{, any extra condition in the owner's words}
ID scheme: {how this project already numbers its rules and decisions, for example "rules are INV-1, INV-2…; decision records are ADR-NNN"}

> How to fill this in: `frame` writes this file once, and changes the "Real users" line if real users come later, `shape` adds any new always-true rule, marks its slice "In progress" on the slice map, updates the map when a slice is split or added, and changes the "Open slices" line when the owner says so, and `close` keeps it current after every slice. Leave "Approved at Frame" and "Last verified" reading "not yet" until the owner approves the brief at Frame; then `frame` sets both to that date. Replace each `>` guidance block with the real content, and delete the guidance. Until the owner confirms an answer, mark it: "(researched: {source})" for an answer that came from research, "(guess)" for the agent's own guess.
>
> "Learning" is on when the owner wants to understand how each slice is built, as well as what it does. `frame` asks, and recommends on. It adds an Options section and a How it works section to each slice doc, and exercises to the acceptance pack. With no such line, it is off.
>
> "Real users" says whether the project is for real users ("yes") or just for the owner to try out ("no"). `frame` asks, in the words "Is this for real users, or just for you to try out?" With "yes", the project has a launch gate. With "no", it has none: anything that must be done before launch is marked "before real users" and stays here or in the slice docs, until the owner wants real users and runs `frame` again, which changes the line and creates the gate. Once there is a gate, the line stays yes. With no such line, it counts as yes.
>
> "Open slices" says how many slices may be open at once: a whole number from 1, or "no limit", then any extra condition in the owner's words. For example: "Open slices: 1", "Open slices: 3, at most one each for the shop site and the stock system", or "Open slices: no limit". `frame` asks, in the words "How many slices may be open at once?", and recommends 2, or 1 if the owner is new to this way of working. Each extra slice costs the owner two more checkpoints. "No limit" removes only the count: `shape` still makes its other checks before a slice starts beside another. This line is the only place that holds the number. Only the owner changes it, at any time. With no such line, the limit is two.
>
> "ID scheme" is for an existing project that already numbers its always-true rules or its decisions. It keeps that numbering here and everywhere else, and this line is the one place that says so. On any other project, delete the line: rules are then R1, R2…, a slice's decisions D1, D2… and decision records 001, 002….

## Problem and outcome

> What goes here: the problem, who has it, and what is true once the project works.
>
> Example: Readers in a small town cannot tell whether the local bookshop has a book before they walk in, so they order from large online sellers instead. When this works, a reader can see what is in stock, buy it online and collect it or have it posted.

## Users and roles

> What goes here: each kind of user, what they need, and what they are allowed to do.
>
> Example:
> - **Customer:** browses, buys, and sees their own orders. Needs no account to browse.
> - **Staff:** marks orders as sent and updates stock counts.
> - **Manager:** everything staff can do, plus refunds and price changes.

## Scope

> What goes here: what is in the project now, what waits until later, and what it will never do. "Never" stops the same idea coming back every slice.
>
> Example:
> - **Now:** catalogue, basket, checkout, stock counts, staff order list.
> - **Later:** gift cards, a loyalty scheme.
> - **Never:** selling second-hand books on behalf of customers.

## Always-true rules

> What goes here: the rules that must hold everywhere, numbered R1, R2… across the whole project, or as "ID scheme" above says. Tests cite them by number, so a number is never reused: a rule that stops applying is marked "Retired", with the reason. A slice that needs a new rule adds it here with the next number.
>
> Example:
> - **R1** A book is never sold when its stock count is zero.
> - **R2** A book's stock count is never below zero.
> - **R3** An order is paid for at most once.
> - **R4** The price a customer pays is the price shown at checkout.
> - **R5** Only a manager can issue a refund.

## Constraints

> What goes here: limits the project must work within: budget, hosting, law, deadlines, tools the owner already pays for.
>
> Example: Hosting must cost under 30 a month. Card payments go through a payment provider; the shop never stores card details.

## Decisions

> What goes here: one line per binding decision, pointing to its decision record in `docs/decisions/`. The record holds the reasoning.
>
> Example: 001, take payment through the provider's hosted checkout page (`docs/decisions/001-hosted-checkout.md`).

## Open questions

> What goes here: questions not yet answered, who answers each one, and which slice needs the answer first.
>
> Example: Do customers pay postage on orders over a certain amount? The owner answers before slice 02, checkout.

## Slice map

> What goes here: the slices in build order, each with what the owner can try once it is done, and the slices it needs. Put something usable and demoable early.
>
> - **Number:** an ID, not a place in the order. A new slice takes the next number never used, and its row goes wherever it belongs. A skipped slice keeps its number, and no number is used twice.
> - **Research:** a slice that only answers questions, and builds nothing, has "(research)" after its topic.
> - **Needs:** the numbers of the slices this one depends on, or "none".
> - **Status:** Planned, In progress, Done, Deferred or Dropped. `shape` marks a slice "In progress" and `close` marks it "Done". Deferred and Dropped are the owner's choice, each with the date and a one-line reason.
>
> Example:
>
> | Slice | What the owner can try | Needs | Status |
> |---|---|---|---|
> | 01 Catalogue | Browse and search books, and see what is in stock | none | Done |
> | 02 Checkout | Put books in a basket and pay | 01 | In progress |
> | 04 Gift cards | Buy a gift card and spend it on a book | 02 | Deferred {YYYY-MM-DD}: the owner wants to see a month of sales first |
> | 03 Staff orders | See new orders, mark them as sent, issue a refund | 02 | Planned |

## Launch gate seed

> What goes here: the first "before launch" items found while framing. With "Real users: yes", `frame` copies each one to the launch gate (`docs/launch-gate.md`), which is the list that counts from then on. With "Real users: no", there is no launch gate yet: mark each item "before real users" and leave it here. A fix that turns up a "before launch" item adds it here too, the same way. `frame` copies them all onto the launch gate when the owner wants real users.
>
> Example: A lawyer has checked the returns policy. The payment provider's live account is approved.
