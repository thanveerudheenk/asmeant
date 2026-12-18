# Glossary

The words Asmeant uses, in alphabetical order.

## Accept

Checkpoint 2, at the end of each slice. The owner tries the built slice by hand, reads the acceptance pack, and then either accepts the slice or turns it back with reasons.

## Acceptance pack

What the agent hands the owner at Accept. It has three parts: a scenario report that sets each expected outcome beside what really happened, a demo the owner can try for themselves, and a link to the slice doc's list of the risks that are still open.

## Approve

Checkpoint 1, at the start of each slice. The owner approves the slice's behaviour sheet, and its contract as a plain summary of what users can do. The owner approves behaviour, not technical detail. No code is written for the slice until this happens.

## Behaviour sheet

The part of a slice's plan that says, in plain words, what the slice should do. It lists the expected outcomes, the business decisions only the owner can make, and the things that must never happen. In a bookshop, one such thing might be "a book is never sold when its stock count is zero".

## Contract

The part of a slice doc that fixes what other code will rely on: the screens, routes and data shapes. The `asmeant-shape` skill drafts it alongside the behaviour sheet, and a fresh reviewer checks one against the other. At Approve, the owner sees it as a plain summary of what users can do.

## Core

The parts of a project where a mistake does the most harm, such as money, stock, permissions and data migrations. Each project names its own Core. In a bookshop, Core would be taking payment, counting stock and deciding which staff can issue refunds.

## Core protections

The extra safeguards for a task card that touches Core: database constraints, tests for race conditions, property-based tests, mutation proof that the tests catch a planted bug, and a review by a fresh agent that did not write the code. The task card carries every one that applies. Any it skips is named, with the reason, in the slice's remaining risks.

## Frame

Checkpoint 0, once per project, before the first slice. The owner reads and approves the project brief.

## Launch gate

The checklist of everything that must be done before the project goes public. The `asmeant-setup` skill creates it, with the outside review of Core as its first line. The `asmeant-frame` skill adds the first items from the project brief, and slices add to it as they close.

## Project brief

The file `docs/project.md`, which describes the whole project: the problem, the users, the scope, the rules that are always true, the constraints, the decisions made so far, the open questions, the slice map and the first launch gate items. The `asmeant-frame` skill writes it once, and the `asmeant-close` skill keeps it current.

## Slice

One feature or module, designed, built and accepted as a whole. A bookshop might have one slice for the catalogue and another for checkout.

## Slice branch

The branch a slice is built on, named `slice/NN-topic`, such as `slice/02-checkout`. It is made from the base branch, and only the owner merges it back, after Accept. Each task card has its own branch, named `task/NN-topic/NN-topic` for the slice and then the task card, such as `task/02-checkout/02-stock-hold`, which merges into the slice branch.

## Slice doc

The file `docs/slices/NN-topic.md` for one slice. It lists what the slice owns, then holds its behaviour sheet, contract, decisions, task-card list and remaining risks. It is the only place the slice's decisions and risks are kept. A later slice that changes one of its lines marks the line "Changed by slice NN, D#" rather than rewriting it.

## Slice issue

The one GitHub issue for each slice. It holds a checklist of the slice's task cards, the results of both checkpoints, and links to the slice doc and the acceptance pack. The slice's decisions and remaining risks are in the slice doc, not here.

## Task card

One unit of agent work. A task card is one self-contained file that an agent can follow without any other context, and it becomes one pull request into the slice branch.
