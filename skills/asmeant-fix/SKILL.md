---
name: asmeant-fix
description: Makes a bug fix or a behaviour-preserving refactor that belongs to no open Asmeant slice, on its own fix/ branch, with a fresh two-pass review, and opens a pull request for the owner to merge. Use when the code contradicts a slice doc, the project brief or a decision, or when code needs a better layout and must keep doing the same thing. Not for a change in behaviour; use asmeant-shape. Not for something an open slice needs; asmeant-plan adds a task card to that slice. Never merges into the base branch.
---

# asmeant-fix

Makes one small change outside any slice. The method explains why: [work outside the slice](../../method/asmeant.md#work-outside-the-slice) and [reviews](../../method/asmeant.md#reviews). Links in this file are relative to it.

**Never merge into the base branch.** Only the owner does that.

## Before you start

- Read `asmeant.json`, and the brief at `paths.brief` on the base branch. If `asmeant.json` is missing, stop and offer `asmeant-setup`. If the brief has no "Approved at Frame" date, stop and offer `asmeant-frame`: fix runs only after Frame. If `verifyCommand` or `corePaths` still reads `set later by asmeant-frame`, stop and offer `asmeant-frame`.
- Check that the repo is on GitHub and that you can create pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- **Models for subagents:** before you start a subagent, look up its role in `models` in `asmeant.json`, as [models for subagents](../../method/asmeant.md#models-for-subagents) says. With nothing set, name no model.
- Find the open slices. The base branch does not show them, so look for open slice issues, and at `slice/*` branches: a slice is open when its `slice/*` branch marks it "In progress" or "Done" and the slice map on the base branch does not yet mark it "Done". [`asmeant-status`](../asmeant-status/SKILL.md) applies the same rule. Read the base branch's map, not git's record of merged branches, which a squash merge leaves wrong.
- Read every slice doc in `paths.slices` whose "Owns" list covers the code you would change, on the base branch and on each open slice's branch.
- **Check that it belongs here.**
  - An open slice needs it, or built the code and is not merged yet: stop. It is a task card in that slice. Offer `asmeant-plan`.
  - It would change what the software does: stop. It is a new slice, or an [amendment](../../method/asmeant.md#amending-a-slice-after-approve) to an open one. Recommend which.
  - Otherwise it is one of two kinds. A **bug fix** puts right code that contradicts a slice doc, the brief or a decision: find the line it contradicts. A **refactor** changes how the code is laid out, and nothing a user or other code can notice. If you cannot find a line the code contradicts, it is not a bug fix: ask the owner what should happen.

## Steps

1. **Make the branch.** Pull the latest base branch. Make a worktree outside the repo folder, on a new branch `fix/topic` from it, where the topic is short, lower case and joined by hyphens, such as `fix/stock-label-at-zero`.

2. **Draft the pull request description first.** It stands in for a task card, so write it for someone who has seen nothing else:
   - the kind, bug fix or refactor, and the goal in two or three sentences;
   - for a bug fix, the line the code contradicts, quoted, with a link to its doc; for a refactor, what becomes simpler;
   - the files in scope, and what is out of scope;
   - whether the executor is standard, or strong and why: see [standard and strong](../../method/asmeant.md#standard-and-strong);
   - the rules it must keep, by number, with their text;
   - whether a file in scope matches `corePaths`. If one does, every [Core protection](../../method/asmeant.md#core-protections) that applies, how it is provided, and the reason for each one skipped;
   - the accept checks: `verifyCommand` exits 0, only files in scope changed, and the checks for its kind in step 3;
   - first, check that `git branch --show-current` prints `fix/topic`. Last, report what was done, the result of each check, and any problem found outside the files in scope, which is not fixed here;
   - stop and hand back if the branch is wrong, the work needs a file out of scope, would change behaviour or grows past about 600 lines, or the same check still fails after two honest attempts.

3. **Do the work.** Start a fresh subagent in the worktree, in the role of `executor`, or `strongExecutor` if the draft says strong, and give it the draft as its whole brief. If your tool has no subagents, ask the owner to open a new session in the worktree and give it that brief.
   - **Bug fix:** first add a test that shows the bug, named after the rule or behaviour-sheet row it checks, run it, and see it fail for the right reason. Commit it. Then fix the code, without editing that test.
   - **Refactor:** run the existing tests first; they must all pass. If none covers the code, add tests of what it does now, and commit them before you change anything. Then refactor. Every existing test still passes, unedited.
   - Change no slice doc, except to fix the path of a file that moved.

4. **Fresh review, in two passes.** As in step 4 of [asmeant-build](../asmeant-build/SKILL.md), with the draft description in place of the task card: "Pass 1: the pull request description", then "Pass 2: code and security". Fix every blocking finding, then run both passes again. Fix each note too, or list it under "Remaining risks" in the pull request description, where the owner sees it before merging. If one must be dealt with before launch, step 5 adds it to the launch gate.

5. **Open the pull request.** Merge the latest base branch into the fix branch, and read the brief there, so that you see its "Real users" line as it is now. If a note must be dealt with before launch, add it now, just before the pull request opens, as a line ending "Set by: the pull request for fix/topic". The file you add it to is then in scope too.
   - If a pull request from `asmeant/setup` that changes the line to yes is open, stop: ask the owner to merge that one first, then start this step again.
   - If the brief says "Real users: no", there is no launch gate: add the line to the brief's "Launch gate seed", marked "before real users", where `asmeant-frame` finds it when the owner wants real users.
   - Otherwise, add it to the launch gate at `paths.launchGate`. If that file does not exist, stop and offer `asmeant-frame`, which creates it; once its pull request merges, start this step again.

   Then run `verifyCommand` yourself on the branch; it must exit 0. Push the branch, and open a pull request from it into the base branch straight away. Use the description, and add the result of each accept check, every Core protection skipped, and the reviewer's report with what was done about each finding. If the problem was found while building a slice, say "Refs #{slice issue}". Ask the owner to merge it.

6. **After the owner merges.** Remove the worktree and delete the branch, local and pushed, as [deleting a merged branch](../../method/asmeant.md#branches-and-merges) says. If a slice is open and touches the same code, merge the base branch into its slice branch, run `verifyCommand` there, and say so on its slice issue.

## Stop and ask

- The change grows past about 600 changed lines, or would change behaviour: it is not a fix. Stop, and recommend where it goes: an amendment to an open slice, or a new slice on the slice map.
- A refactor cannot keep an existing test passing without editing it: it may be changing behaviour. Show the owner the test and why.
- The doc looks wrong, not the code: the owner decides which stands. Changing the doc is a change in behaviour, so it goes through a slice.
- A Core protection that applies cannot be provided, or the same check still fails after two honest attempts: hand back to the owner, with what was done, what is blocked and why, and a recommended answer.
- The next step needs a protected path, a gated command or anything that cannot be undone: ask the owner first.
