---
name: asmeant-status
description: Shows where every Asmeant slice stands, without changing anything. Says first what is waiting on the owner. Lists each slice that is open or left behind, with its step, its task cards ticked, its slice issue, its branch and the folder on this machine where that branch is checked out, and the same for fix, task-card, exercise and setup branches. Warns where the branches, the slice map and the slice issues disagree. Use when opening a project to see what is in progress, before starting or carrying on a slice, or to find which worktree holds which branch.
---

# asmeant-status

Reports where each slice stands, so that anyone opening the project sees what is open and where its work is. The method explains why: [the slice map](../../method/asmeant.md#the-slice-map), [open slices at once](../../method/asmeant.md#open-slices-at-once) and [seeing what is open](../../method/asmeant.md#seeing-what-is-open). Links in this file are relative to it.

**Change nothing.** This skill only reads: no commit, no push, no edit to an issue, no branch or worktree removed. The one exception is the fetch below, which changes only the local record of what is pushed. Where it finds something to tidy, it says which skill or step does that.

## Before you start

- Read `asmeant.json`. If it is missing, say the project does not use Asmeant yet, offer `asmeant-setup`, and stop.
- Fetch from the remote with pruning, such as `git fetch --prune`, so that pushed branches and the base branch are current and branches deleted elsewhere drop out. If there is no remote, or the fetch fails, carry on with what is local and say so at the top of the report.
- Check whether GitHub can be reached, for example with `gh auth status`. If it cannot, carry on without the slice issues and pull requests, and say so at the top of the report. Without them, step 3 is skipped and the Issue column reads "unknown". Git still tells some steps: a research slice's answers are in its slice doc, and a slice branch whose own map marks it "Done" has been through `asmeant-close`. Any other slice whose doc has an "Approved" date gets the step "approved or later".

## Steps

1. **Read the base branch.** From the base branch named in `asmeant.json`, as pushed when there is a remote, read the brief at `paths.brief`: its slice map, its "Open slices" line, and its "Approved at Frame" date. If the brief there has no Frame date, report that the project is not framed yet, and stop: if the brief is approved on `asmeant/setup` but not merged, ask the owner to merge that branch; otherwise offer `asmeant-frame`.

2. **Read each slice branch.** List the `slice/*` branches, local and pushed. Where a branch has both copies, read the newer one, and note when the local copy has commits not pushed, or is behind. On each branch, read its own brief and its slice doc at `paths.slices`: the slice's row on the slice map, the slice doc's "Kind" line, if any, and its "Approved", "Fresh review" and "Slice issue" lines. Then give the slice one state, by [the rule the skills share](../../method/asmeant.md#seeing-what-is-open):
   - **Open:** its branch marks it "In progress" or "Done", and the base branch's slice map does not mark it "Done".
   - **Left behind:** the base branch marks it "Done", but its branch is still there. The owner merged it, and step 8 of `asmeant-close` removes the branch and any worktree.
   - **Unclear:** anything else. Say what you found. Two known cases: a branch whose row is "Planned" again, because `asmeant-shape` set the slice aside for a research slice and kept the branch for work to come back to; and a branch with no slice doc yet, because `asmeant-shape` has only just started it.

3. **Read the slice issues and pull requests.** Read the open issues titled "Slice NN: …", and any closed one whose slice branch, or any of whose `task/*` branches, is still there. From each, read how many task-card lines are ticked out of how many, the "Acceptance pack" line, how many acceptance pack comments the issue has (comments whose first line is the template's heading, `# Acceptance pack: slice NN, …`), and when the last one was posted, and every round on the Accept line. Read the comments on each open slice issue for a question to the owner that has no answer after it. Judge by what the comments say, not by who posted them: agents often post from the owner's own account. Look for a pull request into the base branch from each slice branch, each `fix/*` branch and `asmeant/setup`, and note which are drafts.

4. **Work out each open slice's step.** Go down the list for its kind, and take the last line that matches.

   For a slice that builds something:
   - no "Approved" date in the slice doc: **shaping**, in `asmeant-shape`;
   - approved, and no slice issue: **approved**, waiting for `asmeant-plan`;
   - a slice issue with an unticked task card: **building**, in `asmeant-build`, with how many are ticked;
   - every task card ticked, and no acceptance pack linked: **built**, waiting for `asmeant-prove`;
   - every line ticked, and the last one is a spike whose follow-on task cards are not written yet: **waiting for `asmeant-plan`**, to write them from the spike's answer;
   - an acceptance pack linked, and no acceptance on the Accept line: **waiting for Accept**;
   - the last round on the Accept line is a rejection, and the Accept line has as many rounds as the issue has acceptance pack comments, since `asmeant-prove` posts a new pack each round: **rejected**. If no task card is unticked and no task-card pull request has merged into the slice branch since the last acceptance pack comment was posted, by its time on GitHub: waiting for `asmeant-plan`, to turn the reasons into task cards. While a task card is unticked: being rebuilt, in `asmeant-build`. Otherwise: waiting for `asmeant-prove`;
   - the last round on the Accept line is "accepted": **accepted**, waiting for `asmeant-close`;
   - a pull request from the slice branch into the base branch is open: **waiting for the owner to merge**, with its number. A project may open one as a draft before Accept; then give the step above as well, such as "building, slice pull request open as a draft".

   For a research slice, whose slice doc says "Kind: research slice":
   - no "Approved" date: **shaping**, in `asmeant-shape`;
   - approved, and a question without its answer in the slice doc: **researching**, in `asmeant-shape`;
   - every question answered, and no acceptance pack: **answered**, waiting for `asmeant-prove`;
   - then **waiting for Accept**, **accepted** and **waiting for the owner to merge**, as for a slice that builds something;
   - rejected, counted as for a slice that builds something: **rejected**, back in `asmeant-shape`, until the slice branch has commits since the last acceptance pack comment was posted and every question is answered; then waiting for `asmeant-prove`.

5. **Match branches to folders.** Read `git worktree list --porcelain`. For every worktree, note its folder and the branch it has checked out, or that it is detached. Match each slice branch to its folder, and do the same for `task/*`, `fix/*`, `try/*` and `asmeant/setup` branches. Note a worktree git marks "prunable", whose folder is gone, and a branch whose pushed copy is gone: git marks its upstream "[gone]" in `git branch -vv`. A branch that was never pushed has no upstream, and is not gone.

6. **Look for disagreements**, and list each as a warning, with what tidies it:
   - an open slice issue with no slice branch, or a slice branch whose doc names a closed issue while the base branch does not mark the slice "Done": ask the owner which is right;
   - a slice left behind (step 2): step 8 of `asmeant-close`;
   - a `task/*` branch whose task card is ticked on the slice issue: step 6 of `asmeant-build`, or the spike steps there;
   - a `fix/*` branch whose pull request was merged: step 6 of `asmeant-fix`; closed without merging: the owner, who decides whether to delete it;
   - a `try/*` branch of a slice that is no longer open: the owner, who may delete it, since nothing from it is merged;
   - more slices open than the brief's "Open slices" line allows: the owner, as [open slices at once](../../method/asmeant.md#open-slices-at-once) says;
   - a local slice branch with commits not pushed: the session working on it;
   - a worktree whose folder is gone, or whose branch git marks "[gone]": the owner, who can remove it with `git worktree prune` or `git worktree remove`.

7. **Report.** Lead with one line: how many slices are open, out of the limit on the "Open slices" line, or out of two, the default, if the brief has no such line. Then **Waiting on you**, one line for each thing only the owner can do, with a link and the folder to do it in, or "Nothing is waiting on you":
   - a draft ready for Approve: the slice doc has a date on its "Fresh review" line and none on its "Approved" line;
   - a slice waiting for Accept;
   - a pull request into the base branch that is ready to merge, not a draft: a slice's, a fix's or the setup branch's;
   - a question on a slice issue with no answer yet, quoted in a few words.

   If GitHub could not be reached, say that this list leaves out pull requests and questions. Then one table, one row per slice, open ones first:

   | Slice | State | Step | Task cards ticked | Issue | Branch | Folder |
   |---|---|---|---|---|---|---|

   Use "none" in Folder when no worktree on this machine has the branch, and give the full path when one does. "None" covers worktrees of this repository only: a separate clone of it is not seen. Then a second table for the other branches: `fix/*`, `task/*`, `try/*` and `asmeant/setup`, each with its pull request, or "no pull request yet" for one still being worked on, and its folder. Then the warnings from step 6. Then the folder that has the base branch checked out, and whether it is behind the remote.

8. **Offer the next step** for each open slice, by its step: `asmeant-shape`, `asmeant-plan`, `asmeant-build`, `asmeant-prove` or `asmeant-close`. Name the folder to work in, so that the work goes on in the slice's own worktree. Do not run any of them: the owner chooses.

## Stop and ask

- The base branch's slice map and a slice branch's map disagree on a slice's number or topic: show both, and ask which stands. Do not guess which branch a slice is.
- Two slice branches carry the same slice number: show both, and ask the owner which one is the slice.
