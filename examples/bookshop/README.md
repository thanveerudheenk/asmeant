# Example: the bookshop, from setup to plan

This folder shows what Asmeant writes in a new project, up to the point where building starts. Hollowmere Books is a made-up bookshop in a made-up town. Its repository began with a README and nothing else.

The lead agent ran four skills in a scratch repository, following each `SKILL.md` as written: `asmeant-setup`, `asmeant-frame`, `asmeant-shape` for slice 01, and `asmeant-plan` for slice 01. The files those skills wrote were then copied here. There is no application code: the example stops after plan, before `asmeant-build` hands the first task card to an executor.

## Who played the owner

The owner's side came from a short script, written before any skill ran: [owner-answers.md](owner-answers.md). It holds the owner's cases, an answer to each question, and the approvals. Where a skill asked something the script did not answer, the answer was added during the run and marked as added.

The fresh reviews were done by fresh agents that had not written what they reviewed. The owner's part of merging `asmeant/setup` after Frame was done in the scratch repository, as the owner would.

## The files, and which skill wrote them

| File | Written by |
|---|---|
| [asmeant.json](asmeant.json) | `asmeant-setup`. In this run, `corePaths` started empty, because there was no code yet, and `asmeant-plan` added `src/db/**` and `src/stock/**` with the owner's say-so once task card 01 planned the stock count table. The skills have changed since: see "Things to know" below. |
| [AGENTS.md](AGENTS.md) | `asmeant-setup`, from [the template](../../templates/agents-md-section.md). |
| [docs/project.md](docs/project.md) | `asmeant-frame`, the project brief. `asmeant-shape` added rule R6 and marked slice 01 "In progress". |
| [docs/decisions/](docs/decisions/) | `asmeant-frame`: decision records 001 to 004, accepted at Frame. |
| [docs/launch-gate.md](docs/launch-gate.md) | `asmeant-setup` wrote the first line, the outside review of Core; `asmeant-frame` added two lines from the brief's launch gate seed. Today `asmeant-frame` writes the whole file, because the owner said the shop is for real users: see "Things to know" below. |
| [docs/research/01-ignoring-capitals.md](docs/research/01-ignoring-capitals.md) | Written by hand after the run, as `asmeant-shape` writes one now: a research note, short enough to be one paragraph. |
| [docs/slices/01-catalogue.md](docs/slices/01-catalogue.md) | `asmeant-shape` wrote "Owns", the behaviour sheet, the contract, the fresh review line, the Approved line and the decisions. `asmeant-plan` wrote the task-card list and the remaining risks. |
| [tasks/01-catalogue/](tasks/01-catalogue/) | `asmeant-plan`: two task cards, one of them Core. |
| [slice-issue.md](slice-issue.md) | `asmeant-plan`: the body of the slice issue. |

## What happened along the way

- **Frame:** the owner asked for one change before approving the brief: posting books became its own slice, after the staff order list. One policy answer the owner would not confirm, how long order records are kept, stayed under "Open questions" with its research mark.
- **Shape:** the fresh reviewer failed the first draft of the contract. It did not say what each page shows, or that out-of-stock books stay in search results, and its search would have missed accented capitals and treated `%` as a wildcard. The second round passed. At Approve, the owner changed D1, so the contract changed and was reviewed a third time.
- **Plan:** one fresh agent reviewed each task card on its own, and another checked that every behaviour-sheet row is covered. The coverage check passed at once. Both task cards failed their first round, mostly on checks that could never fail, such as a scope check run before anything was committed. They passed the second round, and a third round checked one last fix to how a scenario run shows that its test really ran.

## Things to know when reading it

- **The task cards are a snapshot taken after plan.** In a real project they live only while the slice is open: `asmeant-close` deletes the slice's task-card folder, and the slice doc then links to it at its last commit.
- **No slice issue was opened.** The scratch repository was not on GitHub, so `slice-issue.md` holds the body the issue would have had, and the slice doc and task cards say the issue was not opened. `asmeant-plan` now needs GitHub and stops without it, so a run like this one today would stop at plan until the repository is on GitHub.
- **Commit hashes, such as "Planned at: commit `7dd5363`", belong to the scratch repository's history**, which was deleted after the run. They are not commits in this repository.
- **The skills changed after this run.** Five changes reach these files:
  - On a new project, `asmeant-setup` now writes `verifyCommand` and `corePaths` as `set later by asmeant-frame`, and `asmeant-frame` sets them after the tools are decided and the rules are written. This run used the earlier setup, which asked for both: `owner-answers.md`, decision 004 and the `asmeant.json` row above record it as it happened. Run today, frame would set `npm run verify` after decision 004, and the Core paths after the rules, so `asmeant.json` would end the same.
  - Each task card now starts by checking that the executor is on its own branch.
  - Each scenario check's expected result names the tests it runs, and a run that matches no test is a failure.
  - A slice doc's "Last verified" reads "not yet, slice open" until `asmeant-close` stamps it with a date.
  - `asmeant-setup` no longer creates the launch gate. `asmeant-frame` asks whether the project is for real users, and creates the gate only if it is. The shop is, so the file would end the same. Its opening sentence was updated by hand to match the template, which now says the project launches on the day it first reaches real users.

  The slice doc and the two task cards were updated by hand for these changes after the run. `AGENTS.md` was updated to match its template, which now says that shape also adds rules to the brief, that a project can keep its own ID scheme, that the brief's "Open slices" line says how many slices may be open at once, and what happens with "Real users: no". The bookshop is a new project, so it uses the default numbering. `owner-answers.md` gained a note that plan has since gained a step, and the owner's answer to setup's `CLAUDE.md` question, which the run did not record.

- **Some parts were added by hand later**, when Asmeant gained research notes, Learning, security in the contract and amendments. No skill ran again. The slice doc says row B1 was checked again and passed, as a real one would; that review did not happen. They show what each part looks like:
  - in the project brief: the "Learning" line, the "Needs" column, and slice 06, which is deferred. The "Real users" line was added later still, with the change to the launch gate above, and the "Open slices" line after that, when each project got to choose its own limit;
  - the research note;
  - in the slice doc: the "Research" and "Learning" lines, decisions D5 to D7, the remaining risk about searches, row N3, "Options", the contract's "Security" part, the "Amended" line with its change to row B1, and "How it works". `asmeant-prove` writes "How it works" once the code is built; here it describes the planned code, and says so;
  - in the task cards: the "Kind" line, the scenario checks for the changed B1 and for N3, what to do about a problem outside the task card, and the two headings of the reviewer's report, in the notes of task card 02;
  - in the slice issue: the amendment;
  - in `owner-answers.md`: the answers behind these, each marked "Added after the run";
  - `AGENTS.md`, which again matches its template.

  Nothing else from the run was changed.
- **No `CLAUDE.md`.** The owner's answer to setup's `CLAUDE.md` question is yes, so in their repository setup writes a `CLAUDE.md` with the one line `@AGENTS.md`. It is left out here: inside this repository, Claude Code would load it and read the bookshop's rules as if they were this repository's own.
- **Not copied:** the scratch repository's README and the empty `.gitkeep` files `asmeant-setup` made to keep the folders.
