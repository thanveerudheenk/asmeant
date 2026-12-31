# Task card {NN}: {What will be true when this is done}

Slice: {slice NN} {slice topic}, slice issue {#issue number}
Slice branch: `slice/{slice NN}-{slice topic}`
Task-card branch: `task/{slice NN}-{slice topic}/{NN}-{topic}`
Depends on: {task card numbers, or "none"}
Kind: {build, bug fix, refactor or spike}
Core: {yes or no}
Executor: {standard, or strong and why}
Planned at: commit `{short hash}`, {YYYY-MM-DD}

> How to fill this in: save as `tasks/{slice NN}-{slice topic}/{NN}-{topic}.md`. Write it for an executor that has seen nothing else: not the planning conversation, the slice doc or the other task cards. A capable agent follows clear instructions well but fills gaps badly, so put everything it needs in this file. Aim for about 400 changed lines, tests included; past about 600, split it. Replace each `>` guidance block, and delete the guidance, the examples and this note.
>
> **Kind** says what changes:
> - **build** makes part of the contract. Fill in everything.
> - **bug fix** puts right code that breaks what a slice doc, the project brief or a decision says. "Contract part it builds" quotes the line the code breaks. Step 1 adds a failing test that shows the bug, and that test is the scenario check.
> - **refactor** changes how code is laid out, not what it does. "Contract part it builds" and "Scenario checks" read "None: refactor. Every existing test still passes, unedited."
> - **spike** answers one question that only code can answer, and its code is thrown away. "Goal" holds the question and what depends on the answer. Leave out "Contract part it builds", "Scenario checks", "Core protections" and "Notes for maintainers". Its only accept checks are: the question is answered, what was run shows the answer, and the work is committed on this branch. Say so to the executor: "Do not push this branch. It is never merged. Report the answer, and what you ran that shows it."

> **Executor** says which kind of agent builds this. Write "standard" unless the work needs judgment that no check can settle, such as "strong: the first screen of its kind, with no design to copy". Make the task card as exact as you can first: a picture to match, or sizes, spacing, wording and states that are written down, leave less to judge.

**To the executor.** Everything you need is in this file and the files it names. Work through the steps in order. After each step, run its check and compare the result with the expected one before you go on. If a stop condition happens, stop and hand back; do not improvise.

**First, check the branch.** Run `git branch --show-current`. It must print `task/{slice NN}-{slice topic}/{NN}-{topic}`. If it prints anything else, stop and hand back: do not switch branches or make one.

**Then, check for drift.** Run `git diff --stat {planned-at hash}..HEAD -- {files in scope}`. If a file in scope has changed since this task card was written, compare it with "Current state" below. If they no longer match, that is a stop condition.

## Goal

> What goes here: two to five sentences on what is wrong or missing, what it costs, and what is true once this is merged. The executor needs the intent to make good small judgments.
>
> Example: A customer can pay for a book that someone else is already paying for, because nothing holds the stock while a basket waits. Two customers could pay for the last copy (N1). After this task card, stock is held for 15 minutes when checkout starts, and released if payment fails or time runs out.

## Contract part it builds

> What goes here: the part of the slice's contract this task card builds, copied in, since the executor will not read the slice doc.
>
> Example: `POST /checkout` holds every basket item's stock for 15 minutes (decision D2) and returns `409` with the titles that are out of stock.

## Rules kept

> What goes here: each rule this task card must keep, by its number in the project brief, with its text copied in. Name tests after the rule they check: a test's name contains the rule number and a colon, such as "R2:" or "B2, R2:", or "INV-2:" in a project whose brief has that ID scheme.
>
> Example:
> - **R1** A book is never sold when its stock count is zero. Test names contain "R1:".
> - **R2** A book's stock count is never below zero. Test names contain "R2:".

## Files

**In scope** (the only files to change or create):

> Example:
> - `src/checkout/hold.ts` (create)
> - `src/checkout/hold.test.ts` (create)
> - `src/checkout/routes.ts`

**Out of scope** (do not change, even if they look related):

> Example:
> - `src/payments/`: the payment callback belongs to task card 03.
> - The order table's columns: changing them would change the contract.

## Current state

> What goes here: the facts the executor needs, copied in, never "see the slice doc". The files involved and what each does; short excerpts of the code as it is now, with `file:line`, so the executor can tell it is in the right place; the project conventions that apply, each with one file to copy the pattern from.
>
> Example: `src/checkout/routes.ts:20-48` handles `POST /checkout` and reads stock without locking it. Database access goes through `src/db/tx.ts`; copy the pattern in `src/catalogue/stock.ts:12-30`.

## Commands

> What goes here: the exact commands for this project, checked while planning, not guessed.
>
> Example:
>
> | Purpose | Command | Expected |
> |---|---|---|
> | Verify everything | `npm run verify` | exit 0 |
> | This task card's tests | `npm test -- src/checkout` | all pass |

## Steps

> What goes here: small steps, each ending in a check with an expected result, so the executor never has to judge whether a step worked. Order them so the code still builds after every step. A bug fix starts with a step that adds a failing test showing the bug; later steps do not edit that test.

### Step 1: {Do one thing}

> Example: Add `holdStock(basketId)` in `src/checkout/hold.ts`. It locks each item's stock row, checks the count, and records a hold that ends in 15 minutes.

Check: `{command}` → {expected result}

### Step 2: {Do the next thing}

Check: `{command}` → {expected result}

## Scenario checks

> What goes here: the rows of the behaviour sheet this task card proves, each as a scenario that runs before the pull request is opened. Each expected result names the tests the run must show passing, or how many, and then what they check. Say what the output shows when the filter matches no test, if the test runner reports that as a pass.
>
> Example:
>
> | Sheet row | Scenario | Runs as | Expected |
> |---|---|---|---|
> | B2 | The last copy is held by one basket; another customer opens the book | `npm test -- hold.scenario` | 1 test passes, `B2, R1: a held last copy shows "Out of stock"`: "Out of stock", and it cannot be added |
> | N1 | Two checkouts for the last copy start at the same moment | `npm test -- hold.race` | 2 tests pass, both named "N1, R1:": exactly one checkout succeeds; stock is 0, not -1 |

A run passes only when its output shows the tests its expected result names, or that many tests, passing. A run that matches no test is a failure, even if the test runner reports a pass.

## Core protections

> What goes here: for a Core task card, each protection that applies and how this task card provides it, and each one skipped, with the reason. The reason also goes in the slice's remaining risks. For a task card that is not Core, one line saying why: "None: no file in scope matches a Core path."
>
> Example:
> - **Constraint:** a database check keeps the stock count at zero or above.
> - **Race test:** the N1 scenario above, with one copy left so a broken lock gives -1.
> - **Property test:** random sequences of hold, pay and expire never leave stock below zero.
> - **Mutation proof:** remove the lock and show that the race test fails.
> - **Fresh review:** by a reviewer that did not write this code, who also tries to find a way to oversell the last copy.

## Accept checks

All must pass before the pull request is opened:

- [ ] `{verify command}` exits 0
- [ ] Every scenario check above passes, and each run shows the tests its expected result names
- [ ] No file outside "In scope" has changed, committed or not: `git diff --name-only {slice branch}` and `git status --short -uall` list only files in scope
- [ ] Every new test that checks a rule names it by its rule number
- [ ] For a bug fix: the failing test came first, and the fix does not edit it
- [ ] {Any check specific to this task card}

When every accept check passes, commit your work on the task-card branch and report back to the lead agent: what you did, the result of each check, anything you are unsure about, and any problem you found outside this task card, which you did not fix. Do not open the pull request or merge; the lead agent does that after a fresh review.

## Stop conditions

Stop and hand back to the lead agent if:

- you are not on the branch `task/{slice NN}-{slice topic}/{NN}-{topic}`;
- the code in "Current state" does not match what you find;
- this task card or the contract is silent or wrong on something the work depends on;
- the work would change the contract, break a rule listed above, or make a "must never happen" row possible;
- the work needs a file that is not in scope, or grows past about 600 changed lines;
- a check fails, and fixing it would change the expected behaviour;
- the same check still fails after two honest attempts;
- a Core protection that applies cannot be provided;
- a problem outside this task card blocks the work: do not fix it here;
- the next step needs a protected path, a command that needs the owner's say-so, or anything that cannot be undone;
- {a stop condition specific to this task card, for example: "the provider's test mode cannot send a failed payment"}.

A hand-back says what was done, what is blocked and why, and the question, with a recommended answer. Leave the branch clean, with all work committed or none.

## Notes for maintainers

> What goes here: for whoever changes this code later: what future changes will interact with it, what a reviewer should look at closely in each pass of the review (pass 1 checks the work against this task card, pass 2 checks the code and its security), and anything deliberately left for later, with the reason.
>
> Example: If reservations are added later (decision D1), they must use the same hold, or stock will be counted twice. Reviewers, pass 1: check that every path that ends a hold releases its stock. Pass 2: check that one visitor cannot hold every copy.

> Before handing this task card to an executor, check:
> - Could an agent that has never seen this project do it with only this file and the code?
> - Does every step end in a check with an expected result, not a judgment such as "make sure it works"?
> - Does every step name exact files and functions?
> - Are the stop conditions about this task card's real risks?
> - Is the planned-at commit filled in, and does the drift check list the same files as "In scope"?
> - Does the branch check name this task card's branch?
> - Does every scenario check's expected result name its tests, or how many?
> - Is the file free of secrets? Name where a credential lives, never its value.
