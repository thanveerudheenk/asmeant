# Acceptance pack: slice {NN}, {topic}

> How to fill this in: `prove` posts this as a comment on the slice issue when every task card has merged into the slice branch. It is everything the owner needs at Accept. Delete the guidance blocks.

## What changed for users

> What goes here: two or three plain sentences on what users can now do. No technical detail.
>
> Example: Customers can put books in a basket and pay. While they pay, the books are held for them for 15 minutes.

## Amendments since Approve

> What goes here: every "Amended:" line from the slice doc, so the owner judges the slice against the sheet as it is now. If there are none, write "None: this is the sheet you approved."
>
> Example: D5, {YYYY-MM-DD}: a customer is told why their payment failed, not only that it did. Changed row B3.

## Scenario report

> What goes here: every row of the behaviour sheet as amended, the owner's cases included, with what was expected beside what actually happened when it ran on the slice branch, and the tests that ran. A row whose run matched no test is a failure.
>
> Example:
>
> | Row | Scenario | Expected | Tests that ran | Actual | Result |
> |---|---|---|---|---|---|
> | B1 | Pay for the last copy | Order confirmed, stock 0 | 1: `B1, R2: paying for the last copy confirms the order` | Order confirmed, stock 0 | Pass |
> | B3 | Payment fails | No order, stock unchanged | 1: `B3, R3: a failed payment makes no order` | No order, stock unchanged | Pass |
> | N1 | Two customers pay for the last copy at once | One succeeds, stock 0 | 2, both named "N1, R1:" | One succeeds, stock 0 | Pass |

## Answers

> Research slice only: this takes the place of the amendments, the scenario report, the security review and the demo. Otherwise delete it. What goes here: each approved question, its answer in a sentence or two, how sure it is, and a link to the research note at the commit `prove` ran on.
>
> Example:
>
> | Question | Answer | How sure | Detail |
> |---|---|---|---|
> | Q1 What tax is due on a book posted abroad? | None in the first country on the owner's list, which does not tax printed books | Researched; an accountant has not confirmed it | {link to the research note} |

## Security review

> What goes here: what the fresh review of the whole slice found, one row per finding, and what was done about it. If it found nothing, say so and say what was checked.
>
> Example:
>
> | Finding | Kind | What was done |
> |---|---|---|
> | Anyone with the link to an order confirmation could see the customer's address | Blocking | Fixed in task card 04: the page shows only the titles and the total |
> | Nothing limits how often one visitor can start a checkout | Note | Not fixed: in the remaining risks, marked "before launch", so it goes on the launch gate at close |

## Try it yourself

> What goes here: how to run the slice locally with realistic sample data, then a few things to try, then ways to try to break it. The owner should go beyond the list.
>
> Example:
> 1. Run `npm run demo`, then open the address it prints. The sample shop has 40 books; "The Lighthouse Keeper" has one copy left.
> 2. Buy "The Lighthouse Keeper" with the test card `4242 4242 4242 4242`.
> 3. In a second browser window, open the same book. It should say "out of stock".
>
> Try to break it: change quantities halfway through checkout, pay with the failing test card, leave a basket for 20 minutes and come back.

## Change it yourself

> Only with Learning on; otherwise delete this section. What goes here: one or two exercises, each a small change the owner can make and test to see how the code works. Give the exact steps. The owner works on a branch of its own, `try/{NN}-{topic}`, which is never merged and is deleted at close.
>
> Example:
> 1. Run `git switch -c try/02-checkout slice/02-checkout`.
> 2. Find `HOLD_MINUTES` and change 15 to 1. Start the shop, begin to pay for the last copy, wait two minutes, and look at the book in a second window. What does it say now, and why?
> 3. Run `npm run verify`. Which tests notice the change, and which rule do they name?

## Remaining risks

> What goes here: a link to the "Remaining risks" section of the slice doc, at the commit `prove` ran on, so the owner reads the list as it stood when the slice was proven. Do not copy the list here: the slice doc keeps the only copy.
>
> Example: [Slice 02 remaining risks, at commit `3f9c2ab`](https://github.com/{owner}/{repo}/blob/3f9c2ab/docs/slices/02-checkout.md#remaining-risks)

## Your decision

Accept, or reject with your reasons. A rejection becomes new task cards, or new research for a research slice, and then a new acceptance pack. Before you decide, you can ask "why?" about any technical choice, and get an answer in plain words, with the trade-off.
