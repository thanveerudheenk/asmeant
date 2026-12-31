---
name: asmeant-build
description: Builds an Asmeant slice one task card at a time. Dispatches a fresh executor in its own worktree for each task card, has a fresh reviewer check the result against the task card and then for code quality and security, then opens the pull request into the slice branch, merges it and ticks the slice issue. Use after plan has written the task cards and opened the slice issue. Never merges into the base branch.
---

# asmeant-build

Works through a slice's task cards, in order. The method explains why: [build](../../method/asmeant.md#the-loop), [branches and merges](../../method/asmeant.md#branches-and-merges), [reviews](../../method/asmeant.md#reviews) and [stop and hand back](../../method/asmeant.md#stop-and-hand-back). Links in this file are relative to it.

**Never merge into the base branch.** Only the owner does that.

## Before you start

- If more than one slice is open and the owner has not said which one this is for, ask. Work in that slice's own worktree or clone, never in a checkout another session is using. See [open slices at once](../../method/asmeant.md#open-slices-at-once).
- Read `asmeant.json`, the slice issue's task-card checklist, and the task-card folder `paths.taskCards/NN-topic/`.
- If the slice doc says "Kind: research slice", stop: there is nothing to build. Offer `asmeant-prove`.
- If there is no slice issue or no task cards, stop and offer `asmeant-plan`.
- Check that the repo is on GitHub and that you can create issues and pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- **Models for subagents:** before you start a subagent, look up its role in `models` in `asmeant.json`, as [models for subagents](../../method/asmeant.md#models-for-subagents) says. With nothing set, name no model.
- Pick the first unticked task card on the checklist. Every task card it depends on must already be merged into the slice branch or, for a spike, answered.

## Steps, for each task card

1. **Make the worktree.** Pull the latest slice branch `slice/NN-topic`. Make a worktree outside the repo folder, on a new branch `task/NN-topic/NN-topic` from the slice branch. The task card's first step checks that the executor is on this branch.

2. **Dispatch the executor.** Start a fresh subagent in that worktree, in the role of `strongExecutor` if the task card's "Executor" line says strong, and `executor` if it says standard or there is no such line. Its whole brief is the task card: "Follow the task card at {path}. If a stop condition happens, stop and hand back." Add nothing from this conversation. If your tool has no subagents, ask the owner to open a new session in the worktree and give it that brief.

3. **Wait for the executor** to hand back: either every accept check passed and the work is committed, or a stop condition happened (see step 7). It may also report a problem it found outside the task card.

4. **Fresh review, in two passes.** Give a fresh agent that did not write the code the task card, the executor's report with the output of each scenario check it ran, the diff from the slice branch to the task-card branch, and the review rules: every file under `reviewRules` in `asmeant.json` or, if it is not there, [the default checklist](../../templates/review-checklist.md). If the project's own rules say nothing about security, add the checklist's security half. Ask for a report with one heading for each pass:
   - **"Pass 1: the task card".** Only files in scope changed, every step and accept check is met, every scenario check ran the tests its expected result names, tests that check a rule name it by number, and a Core task card carries every protection that applies.
   - **"Pass 2: code and security".** The code against the review rules. If your tool has review commands of its own (in Claude Code, `/code-review` and `/security-review`), run them as part of this pass, and put what they find in the report. On a Core task card, the reviewer also tries to find a way to break each rule the task card keeps.

   Each finding is marked "blocking" (a security hole, a wrong result or a broken rule) or "note". Send every blocking finding to an executor to fix, then run both passes again. Have each note fixed too, or add it to "Remaining risks" in the slice doc, on the slice branch. Drop nothing silently.

5. **Open the pull request and merge it.** Push the task-card branch and open a pull request into the slice branch. Its description says "Refs #{slice issue}", what the task card builds, the result of each accept check, and the reviewer's report under its two headings, with what was done about each finding. Before merging, run `verifyCommand` yourself on the task-card branch, whether or not the project has CI; it must exit 0. Merge into the slice branch when it passes and any CI checks pass.

6. **Tick and tidy.** Tick the task card on the slice issue, with the pull request number. Remove the worktree, and delete the task-card branch, local and pushed, as [deleting a merged branch](../../method/asmeant.md#branches-and-merges) says. Go on to the next task card. On a long slice, suggest a new session to the owner after every five or so: the slice issue shows which task card is next.

7. **Hand-backs.** When an executor or reviewer hands back:
   - If the task card is wrong or too big, send it back to `asmeant-plan` to be rewritten or split. Never give it to a bigger model to push through: only `asmeant-plan` marks a task card strong, and only when the work itself needs judgment.
   - If it reports a problem outside the task card, sort it as under "A problem outside the task card" below.
   - If only the owner can answer, comment on the slice issue: what was done, what is blocked and why, and the question, with a recommended answer. Record the owner's answer as a decision in the slice doc, with the next number in the [ID scheme](../../method/asmeant.md#id-schemes) the brief gives, then go on.
   - **Going on after a hand-back.** The executor sees only the task card, so write every answer and change into the task card first, and update its "Planned at" line. Then remove the old worktree and branch, and start again at step 1 from the latest slice branch. If the work already committed on the branch is still right, keep the branch instead: merge the latest slice branch into it, and say under "Current state" in the task card which steps are done.

### A spike

A task card of kind "spike" answers a question with code that is thrown away. Do steps 1 to 3 as usual, then, in place of steps 4 to 6:

1. Check that the executor's answer fits the question, and that what it ran shows it. If not, send it back.
2. Record the answer as a decision in the slice doc, on the slice branch, with the next number: the answer, what showed it, and "spike, task card NN".
3. Do not push the branch, open a pull request or merge. Remove the worktree and delete the branch. If some of its code is worth having, a later task card writes it again, with tests and a review.
4. Tick the task card on the slice issue: "answered, D#, not merged".
5. If the answer changes the approved behaviour sheet or contract, ask the owner, as under "Stop and ask". If it fits, take "(guess: a spike will settle this)" off the contract line.
6. Offer `asmeant-plan`, to write the task cards that waited for the answer.

### A problem outside the task card

When an executor or a reviewer finds a problem that is not part of the task card, do not let it be fixed on the way. Sort it, and ask the owner on the slice issue, with a recommended answer. See [work outside the slice](../../method/asmeant.md#work-outside-the-slice).

- **A bug in earlier work:** the code contradicts a slice doc, the brief or a decision.
  - This slice needs it fixed, or this slice built the code: `asmeant-plan` adds a task card of kind "bug fix" to this slice, starting with a failing test. If it blocks a task card, build it first.
  - It is not: `asmeant-fix`, later or alongside this slice.
- **A change to how earlier work behaves.**
  - This slice needs it: [amend this slice](../asmeant-plan/SKILL.md#amending-an-approved-slice).
  - It does not: add a new slice to the slice map, with the next number not used on the base branch or on any open slice's branch. Never slip it into this slice.
- **A refactor:** better code, same behaviour.
  - This slice needs it: `asmeant-plan` adds a task card of kind "refactor" to this slice.
  - It does not: `asmeant-fix`, later.

List anything put off for later in the slice doc's "Remaining risks".

When every task card is ticked, and none is still waiting to be written, offer `asmeant-prove`, and ask the owner to run it in a new session in the slice's folder (in Claude Code, `/clear` starts one). First write down, in the slice doc or on the slice issue, anything the owner said that is in neither yet, and push it.

## Stop and ask

- The same check still fails after two rounds of fixes: hand back to the owner, as in step 7.
- The work would change the approved behaviour sheet or contract: ask the owner on the slice issue, with a recommended change. If they agree, run [the amendment steps](../asmeant-plan/SKILL.md#amending-an-approved-slice) in `asmeant-plan` before any more task cards are built.
- The next step needs a protected path, a gated command or anything that cannot be undone: ask the owner first.
