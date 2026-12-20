---
name: asmeant-close
description: Closes an Asmeant slice after the owner accepts it. Deletes the task-card folder, updates "Last verified" on every slice doc the slice touched, adds the slice's before-launch items to the launch gate, marks the slice done on the slice map, and opens the slice pull request for the owner to merge. Use only after the owner has accepted the slice at Accept.
---

# asmeant-close

Tidies an accepted slice and hands it to the owner to merge. The method explains why: [close](../../method/asmeant.md#the-loop), [docs by lifetime](../../method/asmeant.md#docs-by-lifetime) and [launch gate](../../method/asmeant.md#launch-gate). Links in this file are relative to it.

**Never merge into the base branch.** Only the owner does that.

## Before you start

- Read `asmeant.json`, the brief, the slice doc and the slice issue.
- If the issue's Accept line does not record the owner's acceptance, stop: close runs only after Accept.
- Check that the repo is on GitHub and that you can create issues and pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- Pull the latest slice branch `slice/NN-topic`, and work on it.

## Steps

1. **Delete the task-card folder** `paths.taskCards/NN-topic/`. First note the current commit hash, and change the slice doc's "Task cards" line to a link to that folder at that commit, where git history keeps it. A research slice has no folder and no such line: skip this step.
   If Learning was on and the owner did the exercises, ask them whether the exercise branch, `try/NN-topic`, can go, then delete it. Nothing from it is merged.

2. **Update "Last verified"** to today on every slice doc the slice touched: its own, where it still reads "not yet, slice open", and each earlier one with a line marked "Changed by slice NN". The date covers "How it works" too, if the doc has that section: check that it still holds, and mark any line this slice changed "Changed by slice NN, D#".

3. **Add to the launch gate.** For each "before launch" item in the slice doc, add an unticked line to the launch gate at `paths.launchGate`, ending "Set by: slice NN, {remaining risks, or the decision's number}".

4. **Update the brief.** Mark the slice "Done" on the slice map. Check that any rule or binding decision the slice added is in the brief, take any open question the slice answered off "Open questions", and set its "Last verified" to today.

5. **Commit, push and open the slice pull request** from the slice branch into the base branch. Its description says "Closes #{slice issue}", what changed for users, and links to the acceptance pack and the slice doc. Ask the owner to merge it.

6. **After the merge.** If the base branch is not the repository's default branch, "Closes" does nothing, so close the slice issue by hand, with a link to the pull request. Then offer `asmeant-shape` for the next slice: name the first row of the [slice map](../../method/asmeant.md#the-slice-map) that is "Planned" and whose "Needs" are all "Done". If every "Planned" slice still needs something, say what each one waits for, and ask the owner which to do. If none is left, say so, and point to the launch gate.

## Stop and ask

- The slice branch conflicts with the base branch: hand back to the owner with what conflicts and a recommended fix. Do not resolve a conflict in a Core path without the owner.
- The owner has not merged the slice pull request: wait. Do not merge it for them.
