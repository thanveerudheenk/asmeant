# Glossary

The words Asmeant uses, in alphabetical order.

## Accept

Checkpoint 2, at the end of each slice. The owner tries the built slice by hand, reads the acceptance pack, and then either accepts the slice or turns it back with reasons.

## Acceptance pack

What the agent hands the owner at Accept. It has any amendments since Approve, a scenario report that sets each expected outcome beside what really happened, the findings of the whole slice's security review, a demo the owner can try for themselves, and a link to the slice doc's list of the risks that are still open.

## Always-true rule

A rule that must hold everywhere in the project, numbered in the project brief so that tests can cite it. In a bookshop, R2 might be "a book's stock count is never below zero".

## Amendment

A change to a slice's behaviour sheet or contract after Approve, which only the owner can approve. It is recorded as a new decision and as an "Amended:" line in the slice doc, and listed in the acceptance pack.

## Approve

Checkpoint 1, at the start of each slice. The owner approves the slice's behaviour sheet, and its contract as a plain summary of what users can do. The owner approves behaviour, not technical detail. No code is written for the slice until this happens.

## Base branch

The branch the project's finished work lives on, usually `main`, named `baseBranch` in `asmeant.json`. Slice branches and fix branches are made from it and merge back into it. Only the owner merges into it, and agents never push to it.

## Behaviour sheet

The part of a slice's plan that says, in plain words, what the slice should do. It lists the expected outcomes, the business decisions only the owner can make, and the things that must never happen. In a bookshop, one such thing might be "a book is never sold when its stock count is zero".

## Bug fix

A change that puts right code that contradicts a slice doc, the project brief or a decision. It starts with a failing test that shows the bug, and does not edit that test. It is a task card when an open slice needs it, and a fix when none does.

## Checkpoint

A point where the work stops until the owner says yes. There are three: Frame, Approve and Accept. Only the owner passes one.

## Contract

The part of a slice doc that fixes what other code will rely on: the screens, routes and data shapes. Its Security part says, for each operation, who may call it, what data it reads and writes, and how someone could abuse it. The `asmeant-shape` skill drafts it alongside the behaviour sheet, and a fresh reviewer checks one against the other. At Approve, the owner sees it as a plain summary of what users can do.

## Core

The parts of a project where a mistake does the most harm, such as money, stock, permissions and data migrations. Each project names its own Core. In a bookshop, Core would be taking payment, counting stock and deciding which staff can issue refunds.

## Core protections

The extra safeguards for a task card that touches Core: database constraints, tests for race conditions, property-based tests, mutation proof that the tests catch a planted bug, and a review by a fresh agent that did not write the code. The task card carries every one that applies. Any it skips is named, with the reason, in the slice's remaining risks.

## Decision record

A short file in `docs/decisions/`, numbered 001, 002… unless the project has its own ID scheme, that records one binding decision: its context, the decision and its consequences. Once accepted it is never edited, except to mark it replaced; a new record replaces it and names the one it replaces. In a bookshop, one might be "take payment through the provider's hosted checkout page".

## Executor

A fresh agent that does the work of one task card, or one fix, in its own worktree on the task card's own branch. It sees only the task card and the files it names, and hands back to the lead agent when its accept checks pass or a stop condition happens. It is standard or, for work that needs judgment no check can settle, [strong](#strong-executor).

## Exercise

With Learning on, a small change the owner makes and tests for themselves, to see how the code works. The acceptance pack has one or two. Nothing from them is merged, or kept after the slice closes.

## Finding

One problem a reviewer reports. A **blocking** finding is a security hole, a wrong result or a broken rule, and is fixed before the work merges; in the security review of a whole slice, only the owner can choose to leave one. A **note** is anything else worth changing, and is fixed or listed in the remaining risks. No finding is dropped silently.

## Fix

A bug fix or a refactor made outside any open slice, with the `asmeant-fix` skill. It has its own branch, such as `fix/stock-label-at-zero`, a two-pass review, and a pull request into the base branch that the owner merges. It never changes what the software should do. In a bookshop, one might make a page show "Out of stock" where the slice doc already says it should.

## Frame

Checkpoint 0, once per project, before the first slice. The owner reads and approves the project brief.

## Fresh reviewer

An agent that did not write what it reviews, started with no context from the session that did. It checks the contract against the behaviour sheet, and the slice doc against any research notes, before Approve, checks that the task cards can be followed and cover every behaviour-sheet row, reviews each task card's work in two passes, and reviews the security of the whole slice before Accept. It also re-checks the changed rows of an amendment, and the questions and answers of a research slice.

## Gated commands

Commands agents may run only with the owner's say-so, such as pushing to the base branch or publishing. They are listed under `gatedCommands` in `asmeant.json`. In Claude Code the guard hook asks the owner before one runs; with other tools agents follow the list as a written rule.

## Guard hook

The part of the Claude Code plugin that asks the owner before an agent edits a protected path or runs a gated command. It is a safety net against mistakes, not a security boundary.

## Hand back

To stop and pass the work back, instead of guessing. An executor hands back to the lead agent; the lead agent hands back to the owner, on the slice issue, when only the owner can answer. A hand-back says what was done, what is blocked and why, and the question, with a recommended answer.

## How it works

With Learning on, the section of a slice doc that explains what was built: how a request flows through it, its key parts, what was hard, the trade-offs, what breaks first, and what to look at again. `asmeant-prove` writes it.

## ID scheme

How a project numbers its always-true rules and its decisions, so that tests and docs can cite them. The defaults, for a new project, are R1, R2… for rules, D1, D2… for a slice's decisions and 001, 002… for decision records. An existing project keeps the numbering it already has, such as INV-1, INV-2… for rules and ADR-NNN for decision records. The "ID scheme" line of the project brief is the one place that says so; with no such line, the defaults apply.

## Last verified

A line near the top of the project brief and of each slice doc, giving the date the doc was last checked against the code. A slice doc's line reads "not yet, slice open" until `asmeant-close` stamps it. Each later slice that marks a line in it "Changed by" updates the date when it closes.

## Launch

The day the project first reaches real users. Making the code public, as open source, is not a launch.

## Launch gate

The checklist of everything that must be done before launch. Every project has one unless its brief says "Real users: no". The `asmeant-frame` skill creates it, with the outside review of Core as its first line, and adds the items from the launch gate seed; slices add to it as they close, and so can a fix. With "Real users: no" there is no launch gate file: what would go on it is marked "before real users" in the brief and the slice docs. When the owner wants real users, they run `asmeant-frame` again: once no slice and no fix pull request is open, it changes the line to yes and copies it all onto a new gate. Once a project has a launch gate, it keeps it.

## Launch gate seed

The section of the project brief that lists the first things to do before launch, found while framing. With real users, `asmeant-frame` copies each one to the launch gate. With "Real users: no", each one is marked "before real users" and stays in the seed, and a fix adds what it turns up there too, until `asmeant-frame` creates the gate.

## Lead agent

The agent session the owner talks to. It runs the skills, writes the docs and task cards, starts researchers, task-card writers, executors and fresh reviewers, merges task-card pull requests into the slice branch, and keeps the slice issue current.

## Learning

An optional path for an owner who wants to understand what was built. When it is on, each slice doc has an Options section before Approve and a How it works section at prove, and the acceptance pack has one or two exercises. The "Learning" line of the project brief turns it on or off, and the owner can choose differently for one slice. With no such line, it is off.

## Needs

The column of the slice map that lists the slices a slice depends on, by number. A slice starts only when every slice it needs is done, meaning its slice pull request has merged, unless the owner chooses another way. In a bookshop, the refunds slice needs the checkout slice.

## Options

With Learning on, the section of a slice doc that sets out two or three real ways to build the slice, with a recommendation. The owner chooses one at Approve. In a bookshop, one slice might choose between searching in the app and searching in the database.

## Outside reviewer

A human who did not build the project, and who reviews the Core code before launch. The owner arranges it, and it is always the first line of the launch gate.

## Owner

The one person who decides what is built. The owner passes the three checkpoints, makes the business decisions, and is the only one who merges into the base branch.

## Project brief

The file `docs/project.md`, which describes the whole project: the problem, the users, the scope, the rules that are always true, the constraints, the decisions made so far, the open questions, the slice map and the launch gate seed. It also says whether Learning is on, whether the project is for real users, and how many slices may be open at once. The `asmeant-frame` skill writes it once, and changes its "Real users" line if real users come later, the `asmeant-shape` skill adds new rules, marks the slice it starts and writes the "Open slices" line again if the owner changes the limit, and the `asmeant-close` skill keeps it current.

## Protected paths

Files agents may not edit without the owner's say-so, such as `asmeant.json` or the CI workflows. They are listed as glob patterns under `protectedPaths` in `asmeant.json`. In Claude Code the guard hook asks the owner before an edit to one; with other tools agents follow the list as a written rule.

## Real users

The line of the project brief that says whether the project is for real users ("yes") or just for the owner to try out ("no"). The `asmeant-frame` skill asks, in the words "Is this for real users, or just for you to try out?". With "yes", or with no such line, the project has a launch gate. With "no", it has none, and anything that must be done before launch is marked "before real users" instead. When the owner wants real users, they run `asmeant-frame` again: once no slice and no fix pull request is open, it changes the line to yes and creates the gate.

## Refactor

A change to how code is laid out that keeps what it does the same. Every existing test still passes, unedited.

## Remaining risks

The list, in each slice doc, of what is still unproven about the slice, in plain words, including every Core protection a task card skipped and why. The acceptance pack links to it. A risk that must be dealt with before launch is marked "before launch", and goes on the launch gate when the slice closes. If the brief says "Real users: no", it is marked "before real users" instead, and stays here.

## Research note

A dated record of what was looked up for a slice: the question, the options, the sources and a recommendation, with every claim marked "(researched: source)" or "(guess)". It lives in `docs/research/`, and is never updated after the checkpoint it was written for. What it decided is kept current in the slice doc and the decision records.

## Researcher

A fresh agent that answers one research question in a research note of its own, when a slice has more than one, and reports back to the lead agent briefly, with every doubt it has.

## Research slice

A slice that answers questions and writes no code. The owner approves a list of questions, Q1, Q2…, at Approve and reads the answers at Accept. It has no behaviour sheet, contract or task cards, and skips `plan` and `build`.

## Review checklist

Asmeant's default list of what to look for in code, in two halves, security and quality: `templates/review-checklist.md`. Pass 2 of a review uses it when a project has no `reviewRules` of its own.

## Review rules

A project's own review and coding rules, as files or folders listed under `reviewRules` in `asmeant.json`. They take the place of the review checklist. The setting is optional.

## Scenario check

One row of the behaviour sheet turned into a check in a task card: the scenario, the command that runs it, and the expected result, which names the tests that must pass. A run that matches no test is a failure. In a bookshop, one might check that a book with no stock shows "Out of stock".

## Slice

One feature or module, designed, built and accepted as a whole. A bookshop might have one slice for the catalogue and another for checkout. More than one slice can be open at once, up to the limit on the "Open slices" line of the project brief; with no such line, the limit is two. At any limit, a new slice starts only when everything it needs is done, and its "Owns" list may share nothing with any open slice's. A slice is open from the moment `asmeant-shape` marks it "In progress" until the owner merges its slice pull request.

## Slice branch

The branch a slice is built on, named `slice/NN-topic`, such as `slice/02-checkout`. It is made from the base branch, and only the owner merges it back, after Accept. Then `close` deletes it. Each task card has its own branch, named `task/NN-topic/NN-topic` for the slice and then the task card, such as `task/02-checkout/02-stock-hold`, which merges into the slice branch.

## Slice doc

The file `docs/slices/NN-topic.md` for one slice. It lists what the slice owns, then holds its behaviour sheet, contract, decisions, task-card list and remaining risks. It is the only place the slice's decisions and risks are kept. A later slice that changes one of its lines marks the line "Changed by slice NN, D#", with the later decision's number, rather than rewriting it.

## Slice issue

The one GitHub issue for each slice. It holds a checklist of the slice's task cards, the results of both checkpoints, and links to the slice doc and the acceptance pack. The slice's decisions and remaining risks are in the slice doc, not here.

## Slice map

The table of slices in the project brief, in build order. Each row has what the owner can try once the slice is done, the slices it needs, and its status: Planned, In progress, Done, Deferred or Dropped. The brief's "Open slices" line says how many slices may be open at once. A slice counts as Done only once its slice pull request has merged. A deferred or dropped slice carries a date and a one-line reason. A slice's number is its ID, not its place in the order, and is never used again.

## Spike

A task card for a question that only code can answer. Its branch is never merged: the answer is recorded as a decision in the slice doc, and the branch is deleted. In a bookshop, one might find out whether the payment provider's test mode can send a failed payment.

## Strong executor

An executor on a stronger model, for a task card that needs judgment no check can settle, such as the first screen of its kind with no design to copy. `plan` marks the task card "strong" and says why, and `models` in `asmeant.json` can name the model.

## Task card

One unit of agent work. A task card is one self-contained file that an agent can follow without any other context, and it becomes one pull request into the slice branch. It is one of four kinds: build, bug fix, refactor or spike. A spike is never merged.

## Task-card writer

A fresh agent that writes one task card, on a slice with more than about five, from the list the lead agent has settled.

## Two-pass review

How a fresh reviewer checks the work of each task card and each fix. Pass 1 checks it against the task card. Pass 2 checks the code and its security, against the project's review rules or the review checklist. The report has a heading for each pass.

## Verify command

The one command that builds the project and runs all its checks and tests, such as `npm run verify`, named `verifyCommand` in `asmeant.json`. It must exit 0 before any task-card pull request merges.
