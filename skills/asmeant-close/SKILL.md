---
name: asmeant-close
description: Closes an Asmeant slice after the owner accepts it. Merges the latest base branch into the slice branch, deletes the task-card folder, updates "Last verified" on every slice doc the slice touched, adds the slice's before-launch items to the launch gate if the project has one, marks the slice done on the slice map, opens the slice pull request for the owner to merge, and removes the slice branch and its worktree once the owner has merged it. Use only after the owner has accepted the slice at Accept.
---

# asmeant-close

Tidies an accepted slice and hands it to the owner to merge. The method explains why: [close](../../method/asmeant.md#the-loop), [open slices at once](../../method/asmeant.md#open-slices-at-once), [docs by lifetime](../../method/asmeant.md#docs-by-lifetime) and [launch gate](../../method/asmeant.md#launch-gate). Links in this file are relative to it.

**Never merge into the base branch.** Only the owner does that.

## Before you start

- If more than one slice is open and the owner has not said which one to close, ask. Work in that slice's own worktree or clone, never in a checkout another session is using.
- Read `asmeant.json`, the brief, the slice doc and the slice issue.
- If the issue's Accept line does not record the owner's acceptance, stop: close runs only after Accept.
- Check that the repo is on GitHub and that you can create issues and pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- Pull the latest slice branch `slice/NN-topic`, and work on it.

## Steps

1. **Bring the slice branch up to date.** Merge the latest base branch into the slice branch, before anything else, so that the steps below read the brief as it is now. The base branch may have moved on since the slice started: a fix may have merged, [other slices](../../method/asmeant.md#open-slices-at-once) may have closed, or `asmeant-frame` may have changed the brief's "Real users" line.
   - **The slice map** may conflict, because each slice marks itself on it. Keep this slice's row from this branch, and every other slice's row from the base branch. The one exception is a row that this branch itself added or changed, such as a new slice or a deferral: keep that as this branch left it. If both sides changed the same row, see "Stop and ask". Keep what both sides added elsewhere in the brief, such as a new rule from each.
   - **The "Open slices" line** may conflict, if the owner changed it on both sides. See "Stop and ask".
   - **The launch gate** may conflict, if both sides added lines. Keep every line from both sides.
   - **Numbers:** check that no new rule, decision record or slice this slice numbered has the same number as one on the base branch. If one does, see "Stop and ask".
   - **Any other conflict:** see "Stop and ask".

   Then run `verifyCommand` on the slice branch; it must exit 0. If it does not, hand back to the owner with what fails and a recommended fix. The steps after this one change only docs.

2. **Delete the task-card folder** `paths.taskCards/NN-topic/`. First note the current commit hash, and change the slice doc's "Task cards" line to a link to that folder at that commit on GitHub, which keeps the commit after the slice branch is deleted in step 8, even when the owner squashes the merge. A research slice has no folder and no such line: skip this step.
   If Learning was on and the owner did the exercises, ask them whether the exercise branch, `try/NN-topic`, can go, then delete it. Nothing from it is merged.

3. **Update "Last verified"** to today on every slice doc the slice touched: its own, where it still reads "not yet, slice open", and each earlier one with a line marked "Changed by slice NN". The date covers "How it works" too, if the doc has that section: check that it still holds, and mark any line this slice changed "Changed by slice NN, D#".

4. **Add to the launch gate, if the project has one.** Read the brief's "Real users" line now, after the merge in step 1, not as it stood before: `asmeant-frame` may have changed it to yes since this slice started.
   - **A pull request from `asmeant/setup` that changes the line to yes is open:** stop. Ask the owner to merge it first, then start again at step 1.
   - **The brief says "Real users: no":** there is no launch gate. Check that each item in the slice doc that must be done before launch is marked "before real users", and leave it in "Remaining risks". `asmeant-frame` copies it onto the launch gate when the owner wants real users.
   - **Otherwise:** for each item in the slice doc marked "before launch" or "before real users", in capitals or not, add an unticked line to the launch gate at `paths.launchGate`, ending "Set by: slice NN, {remaining risks, or the decision's number}". If the file does not exist, stop and offer `asmeant-frame`, which creates it; once its pull request merges, start again at step 1.

5. **Update the brief.** Mark the slice "Done" on the slice map. Check that any rule or binding decision the slice added is in the brief, take any open question the slice answered off "Open questions", and set its "Last verified" to today.

6. **Commit, push and open the slice pull request** from the slice branch into the base branch. Its description says "Closes #{slice issue}", what changed for users, and links to the acceptance pack and the slice doc. Ask the owner to merge it.

7. **While the pull request waits.** If it stops merging cleanly before the owner merges it, because the base branch moved on, for example when another slice merged first, do step 1 again on the slice branch. Push, and tell the owner.

8. **After the owner merges.** If the base branch is not the repository's default branch, "Closes" does nothing, so close the slice issue by hand, with a link to the pull request. Change the issue's "Slice doc", "Decisions" and "Remaining risks" links to the slice doc on the base branch. Then tidy the branch, so that a slice branch still there always means a slice still open; `asmeant-status` reports any left behind:
   - if this machine has a worktree on the slice branch, move to a folder outside it, check that it has no uncommitted changes, and remove it, never with force. If it has changes, or the removal refuses, ask the owner. If the slice branch is checked out in the main checkout instead, and no other session is using it, check that it is clean and switch it to the base branch. If git refuses because the base branch is checked out elsewhere, detach it at the base branch's pushed commit instead, such as `git switch --detach origin/{base branch}`. If another session may be using it, ask the owner;
   - delete the slice branch, local and pushed, as [deleting a merged branch](../../method/asmeant.md#branches-and-merges) says.

   Then offer `asmeant-shape` for the next slice: name the first row of the [slice map](../../method/asmeant.md#the-slice-map) that is "Planned", is not open on a slice branch, and whose "Needs" are all "Done". If other slices are still open, name them: the next slice can start beside them, if the brief's "Open slices" line allows one more, everything it needs is "Done" and its "Owns" list shares nothing with any open slice's, which `asmeant-shape` checks. If every "Planned" slice still needs something, say what each one waits for, and ask the owner which to do. If none is left, say so, and point to the launch gate, or, with "Real users: no", to the items marked "before real users".

## Stop and ask

- Both sides changed the same row of the slice map, or the "Open slices" line: show the owner both, and ask which stands.
- The slice branch conflicts with the base branch anywhere but the brief and the launch gate: hand back to the owner with what conflicts and a recommended fix. Do not resolve a conflict in a Core path without the owner.
- The merge in step 1 shows that this slice and another one took the same number for a new rule, decision record or slice: hand back to the owner, with a recommended new number for this slice's one. Tests and docs may already cite it.
- The owner has not merged the slice pull request: wait. Do not merge it for them.
