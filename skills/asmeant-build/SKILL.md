---
name: asmeant-build
description: Builds an Asmeant slice one task card at a time. Dispatches a fresh executor in its own worktree for each task card, has a fresh reviewer check the result against the task card, then opens the pull request into the slice branch, merges it and ticks the slice issue. Use after plan has written the task cards and opened the slice issue. Never merges into the base branch.
---

# asmeant-build

Works through a slice's task cards, in order. The method explains why: [build](../../method/asmeant.md#the-loop), [branches and merges](../../method/asmeant.md#branches-and-merges) and [stop and hand back](../../method/asmeant.md#stop-and-hand-back). Links in this file are relative to it.

**Never merge into the base branch.** Only the owner does that.

## Before you start

- Read `asmeant.json`, the slice issue's task-card checklist, and the task-card folder `paths.taskCards/NN-topic/`.
- If there is no slice issue or no task cards, stop and offer `asmeant-plan`.
- Check that the repo is on GitHub and that you can create issues and pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- Pick the first unticked task card on the checklist. Every task card it depends on must already be merged into the slice branch.

## Steps, for each task card

1. **Make the worktree.** Pull the latest slice branch `slice/NN-topic`. Make a worktree outside the repo folder, on a new branch `task/NN-topic/NN-topic` from the slice branch. The task card's first step checks that the executor is on this branch.

2. **Dispatch the executor.** Start a fresh subagent in that worktree. Its whole brief is the task card: "Follow the task card at {path}. If a stop condition happens, stop and hand back." Add nothing from this conversation. If your tool has no subagents, ask the owner to open a new session in the worktree and give it that brief.

3. **Wait for the executor** to hand back: either every accept check passed and the work is committed, or a stop condition happened (see step 7).

4. **Fresh review.** Give a fresh agent that did not write the code the task card and the diff from the slice branch to the task-card branch. It checks the work against the task card: only files in scope changed, every step and accept check is met, every scenario check ran the tests its expected result names, tests that check a rule name it by number, and a Core task card carries every protection that applies. If it finds problems, send them to an executor to fix, then review again.

5. **Open the pull request and merge it.** Push the task-card branch and open a pull request into the slice branch. Its description says "Refs #{slice issue}", what the task card builds, and the result of each accept check. Before merging, run `verifyCommand` yourself on the task-card branch, whether or not the project has CI; it must exit 0. Merge into the slice branch when it passes and any CI checks pass.

6. **Tick and tidy.** Tick the task card on the slice issue, with the pull request number. Remove the worktree. Go on to the next task card.

7. **Hand-backs.** When an executor or reviewer hands back:
   - If the task card is wrong or too big, send it back to `asmeant-plan` to be rewritten or split. Never give it to a bigger model to push through.
   - If only the owner can answer, comment on the slice issue: what was done, what is blocked and why, and the question, with a recommended answer. Record the owner's answer as a decision in the slice doc, with the next number in the [ID scheme](../../method/asmeant.md#id-schemes) the brief gives, then go on.

When every task card is ticked, offer `asmeant-prove`.

## Stop and ask

- The same check still fails after two rounds of fixes: hand back to the owner, as in step 7.
- A fix would change the approved behaviour or contract: the owner decides.
- The next step needs a protected path, a gated command or anything that cannot be undone: ask the owner first.
