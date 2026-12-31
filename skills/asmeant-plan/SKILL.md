---
name: asmeant-plan
description: Turns an approved Asmeant slice into task cards, so that every behaviour-sheet row is a scenario check in some task card, has a fresh reviewer check them, and opens the slice issue. Use after the owner has approved a slice at Approve, to rewrite or split a task card that build handed back, or to amend an approved slice once the owner agrees to a change. Not for a slice that is not yet approved; use asmeant-shape for that.
---

# asmeant-plan

Writes a slice's task cards and opens its slice issue. The method explains why: [plan](../../method/asmeant.md#the-loop) and [task cards](../../method/asmeant.md#task-cards). Links in this file are relative to it.

## Before you start

- If more than one slice is open and the owner has not said which one this is for, ask. Work in that slice's own worktree or clone, never in a checkout another session is using. See [open slices at once](../../method/asmeant.md#open-slices-at-once).
- Read `asmeant.json`, the brief at `paths.brief`, and the slice doc at `paths.slices/NN-topic.md` on the slice branch `slice/NN-topic`.
- Number rules and decisions as the "ID scheme" line of the brief says, in the task cards and in the test names they ask for. With no such line, use the defaults, R1, R2… and D1, D2…, as the examples below do. See [ID schemes](../../method/asmeant.md#id-schemes).
- If the slice doc's "Approved" line has no date, stop and offer `asmeant-shape`.
- If the slice doc says "Kind: research slice", stop: it has no task cards. Offer `asmeant-prove`.
- If `verifyCommand` or `corePaths` in `asmeant.json` still reads `set later by asmeant-frame`, stop: task cards cannot be written without them. Offer `asmeant-frame`, which sets them.
- Check that the repo is on GitHub and that you can create issues and pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- Work on the slice branch, and commit everything below on it.
- **Models for subagents:** before you start a subagent, look up its role in `models` in `asmeant.json`, as [models for subagents](../../method/asmeant.md#models-for-subagents) says. With nothing set, name no model.
- **Is the slice issue already open?** If the slice doc's "Slice issue" line has an issue number, plan has run on this slice before, and you are here for one of these:
  - to rewrite or split a task card that `asmeant-build` handed back;
  - to add task cards for a failed scenario, a review finding or a rejection at Accept;
  - to write the task cards that waited for a spike;
  - to add a bug fix or refactor task card for something this slice needs put right;
  - to [amend the slice](#amending-an-approved-slice).

  Write and review only those task cards, then take the "issue already open" path in step 7. Never open a second issue for a slice.

## Steps

1. **Read what the task cards will need.** The slice doc, the decision records it names, `AGENTS.md`, and the code the slice will touch. Run the verify command and the test commands you will name, so the commands in each task card are checked, not guessed. On a project with no code yet, the first task card creates them: check what you can, such as the runtime's version and the built-in tools the task cards rely on.

2. **Split the work** into task cards in build order, each building part of the contract. Aim for about 400 changed lines per task card, tests included; past about 600, split it. Order them so the code builds after each one merges.
   - **Settle the list first.** Before you write any task card, write the list at `paths.taskCards/NN-topic/overview.md`. For each task card: its number and topic, what it builds, its files in scope, what it depends on, the B and N rows it covers, whether it is Core, whether it is standard or strong, and exactly what it provides to later task cards (files, names, signatures and sample data). Commit it, so that a new session can carry on from it. Change it whenever a task card is added, split or rewritten. `asmeant-close` deletes it with the folder.
   - **Standard or strong.** Mark a task card strong only when it needs judgment that no check can settle, such as the first screen of its kind with no design to copy, and give the reason. First make it as exact as you can, or split it. See [standard and strong](../../method/asmeant.md#standard-and-strong).
   - **More than about ten task cards:** show the owner the list, and recommend where to split the slice. If they agree, take the later part out by [amending this slice](#amending-an-approved-slice), and add it to the slice map as a new slice, with the next number never used and the right "Needs". If they do not, carry on.
   - **Spikes come first.** For each contract line marked "(guess: a spike will settle this)", and any other question only code can answer, write a spike: a task card of kind "spike", with the question as its goal. Do not write the task cards that depend on its answer yet. `asmeant-build` sends the answer back here, and you write them then.

3. **Write each task card** at `paths.taskCards/NN-topic/NN-topic.md` from [the template](../../templates/task-card.md), following its guidance. With about five task cards or fewer, write them yourself. With more, start a fresh task-card writer for each, without naming a model, so that it runs on the same one as this session. Give it the slice doc, the overview, the template, this step, the commands you checked in step 1 and the number of its one task card. It reads the code it needs, writes only its own file, commits nothing, and reports back briefly: the result, the path, what it is unsure about, any risk, and what needs the owner's decision. Tell it never to leave out a doubt, a risk or a decision to keep the report short. Then check that each "Current state" matches what the overview says the earlier task cards provide, and commit. Every task card has:
   - **Kind:** build, bug fix, refactor or spike. The template says what changes for each.
   - **Planned at:** the slice branch's current short commit hash and today's date, so the executor's drift check works.
   - **Branches:** `slice/NN-topic` and `task/NN-topic/NN-topic`.
   - **Core:** "yes" when any file in scope matches a pattern in `corePaths`. A Core task card names how it provides each Core protection that applies, and why it skips any other. If a task card creates code where a mistake does the most harm, such as money, stock, permissions or migrations, and no pattern matches it, ask the owner to add one to `corePaths` before you write the task cards.
   - **Executor:** "standard", or "strong" and why, from the overview.
   - **Built by an earlier task card:** when a task card relies on code that an earlier task card in this slice creates, its "Current state" lists exactly what that task card promises (files, names, signatures and sample data), marked "built by task card NN", with a command the executor runs to check it before the first step.
   - **Slice issue:** the number from the slice doc, if the issue is already open; otherwise step 7 fills it in.
   - **Scenario checks:** each expected result names the tests the run must show passing, or how many, such as "1 test passes: `R6: B2 a count of 0 gives "Out of stock"`". Check how your test runner reports a filter that matches no test; if it reports a pass, say in the task card what the output shows instead, so the executor can tell.
   - Copy in the contract part, the rule texts and the current state. Never write "see the slice doc".

4. **Cover every row.** Every expected outcome (B rows) and must-never-happen item (N rows) in the behaviour sheet becomes a scenario check in some task card. Check the list of row → task card in the overview against the task cards, and fix any row without one. A row that waits for a spike is listed as "waits for task card NN" until its own task card is written. A spike covers no row.

5. **Fill in the slice doc's "Task cards" table**, and add to its "Remaining risks" every Core protection a task card skips, with the reason.

6. **Fresh review.** Give each task card on its own to a fresh agent that did not write the task cards, one agent per task card so it sees no other, and ask whether an agent that has never seen the project could do it with only that file and the code. Then give a fresh agent the slice doc and every task card, with the overview's list of row → task card, and ask whether every B and N row is covered or marked as waiting for a spike, and whether "Core" is right for each. Fix what it finds, and review again until it passes. If you cannot start a fresh agent, ask the owner to open a new session for the review.

7. **Commit, push and open the slice issue.** Commit on the slice branch and push it; if it has no upstream yet, push with `git push -u origin slice/NN-topic`.
   - **First run:** open the slice issue on GitHub from [the template](../../templates/slice-issue.md): the links, the Approve line copied from the slice doc's "Approved" line and any "Amended" lines, and one unticked line per task card. Put the issue number on the slice doc's "Slice issue" line and on each task card, commit and push.
   - **Issue already open:** edit the existing issue's "Task cards" checklist; do not open a new issue. Add an unticked line for each new task card, in build order. For a rewritten task card, untick its line if it was ticked and say "rewritten" on it; for a split one, replace its line with one line per new task card. Leave the lines of merged task cards ticked. Add a comment on the issue saying which task cards changed and why.

8. **Hand over.** Offer `asmeant-build`, and ask the owner to run it in a new session in the slice's folder (in Claude Code, `/clear` starts one), so that it starts with [a small context](../../method/asmeant.md#keeping-context-small). First write down, in the slice doc or on the slice issue, anything the owner said that is in neither yet, and push it.

## Amending an approved slice

Do this when the approved behaviour sheet or contract has to change, whichever skill found it. The method explains why: [amending a slice](../../method/asmeant.md#amending-a-slice-after-approve).

1. **Ask the owner** on the slice issue, or directly if the issue is not open yet: what has to change, why, and a recommended change. Change nothing in the sheet or the contract until they say yes.
2. **Record it** in the slice doc as a new decision, with the next number in the ID scheme. Write a decision record too, with status "accepted {today}", if later slices must follow it. The record takes the next number not used on the base branch or on any open slice's branch ([open slices at once](../../method/asmeant.md#open-slices-at-once)).
3. **Change the behaviour sheet and the contract** to match. A changed row keeps its ID, a new row takes the next one, and a row that no longer applies is marked "Dropped, D#". A new or changed operation also changes the contract's Security part. If more than one slice is open and the change adds to this slice's "Owns", compare it with the "Owns" of each other open slice, as `asmeant-shape` does. If this slice would share anything with one of them, tell the owner, who chooses between waiting for that slice to merge and changing the amendment.
4. **Add the line** "Amended: {today}, D#, {the change in one line}" under "Approved:" in the slice doc, below any earlier one, and copy it to the Approve line of the slice issue if the issue is open.
5. **Mark earlier slice docs.** If the change alters a line of one, add "Changed by slice NN, D#" to the end of that line, as `asmeant-shape` does.
6. **Fresh review.** Give a fresh agent the slice doc, and ask it to check only the changed rows against the contract. Add the date and result to the "Fresh review" line. If a fix would change what the owner approved, go back to step 1.
7. **Rewrite or add task cards** for the changed rows, with steps 3 to 7 above. A task card that has already merged is not rewritten: write a new one that changes what it built.

## Stop and ask

- A row cannot be covered without changing the approved contract: the owner decides. Show the row and a recommended change, and if they agree, [amend the slice](#amending-an-approved-slice).
- The work needs a business decision the slice doc does not answer: ask the owner, on the slice issue if it is open yet, with a recommended answer, and record the answer as a decision in the slice doc.
- A task card cannot be kept under about 600 lines without leaving the code broken between two task cards: say why, and recommend how to split the work.
