---
name: asmeant-prove
description: Proves a built Asmeant slice. Runs every scenario check and the verify command on the slice branch, has a fresh reviewer check the security of the whole slice, updates the slice doc's remaining risks, prepares a hands-on demo, posts the acceptance pack on the slice issue, and takes it to the owner at the Accept checkpoint. Use when every task card of a slice has merged into the slice branch, when a research slice has its answers, or again after a rejected slice is rebuilt.
---

# asmeant-prove

Shows the owner what the slice does, and takes it to Accept. The method explains why: [prove](../../method/asmeant.md#the-loop), [reviews](../../method/asmeant.md#the-whole-slice) and [the Accept checkpoint](../../method/asmeant.md#accept-checkpoint-2). Links in this file are relative to it.

## Before you start

- If more than one slice is open and the owner has not said which one this is for, ask. Work in that slice's own worktree or clone, never in a checkout another session is using. See [open slices at once](../../method/asmeant.md#open-slices-at-once).
- Read `asmeant.json`, the brief's "Real users" line, and the slice doc. If the slice doc says "Kind: research slice", follow [a research slice](#a-research-slice) below, which has no task cards and may have no slice issue yet.
- Read the slice issue and the task cards in `paths.taskCards/NN-topic/`. If a task card on the slice issue is still unticked, stop and offer `asmeant-build`.
- Check that the repo is on GitHub and that you can create issues and pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- **Models for subagents:** before you start a subagent, look up its role in `models` in `asmeant.json`, as [models for subagents](../../method/asmeant.md#models-for-subagents) says. With nothing set, name no model.
- Pull the latest slice branch `slice/NN-topic`, if it has been pushed, and work on it.

## Steps

1. **Run the verify command.** It must exit 0. If it fails, stop: that is work for `asmeant-build`.

2. **Run every scenario check**, from every task card's "Scenario checks" table; a spike or a refactor has none. Every B and N row of the behaviour sheet, as amended, must have run. A run passes only when its output shows the tests its expected result names, or that many tests, passing. A run that matches no test is a failure, even if the test runner reports a pass. Write down, for each row, the scenario, what was expected, the tests that ran, and what actually happened. A failed row needs a new or changed task card: run `asmeant-plan` for it, which writes and reviews it and adds it to the slice doc's task-card list and the issue's checklist; then `asmeant-build` builds it. The slice is not offered for Accept until every row passes.

3. **Review the security of the whole slice.** Some holes appear only when task cards are put together. Give a fresh agent that wrote none of the code the slice doc's contract, with its Security part, the whole slice diff (`git diff {base branch}...slice/NN-topic`), and the review rules: the files under `reviewRules` in `asmeant.json`, or the security half of [the default checklist](../../templates/review-checklist.md) if there are none or they say nothing about security. If your tool has a security review command of its own (in Claude Code, `/security-review`), run it as part of this. Each finding is "blocking" or "note", as in `asmeant-build`.
   - **Blocking:** write a task card for it, as for a failed row in step 2, and start again at step 1 once it is built. If you recommend leaving it instead, ask the owner.
   - **Anything not fixed** goes in the slice doc's "Remaining risks", marked if it must be dealt with before launch, as step 4 says.
   - Keep every finding, with what was done about it, for the acceptance pack.

4. **Update the slice doc.** Under "Remaining risks", list what is still unproven, in plain words, every Core protection a task card skipped, with the reason, and every review finding that was not fixed. Mark each item that must be done before launch "before launch", or "before real users" if the brief says "Real users: no". With "no" there is no launch gate, and `asmeant-frame` copies these items onto one when the owner wants real users. If the slice doc says "Learning: on", also write its "How it works" section from [the template](../../templates/slice.md), in plain words, from the code as it is now and not from the plan. Name routes, types and tests named after a rule, not file paths. Commit and push, and note the commit hash.

5. **Prepare the demo.** Get the slice running locally with realistic sample data. Write a few steps for the owner to follow, then ways to try to break it: edge values, failed payments or inputs, two people at once, and each "must never happen" row. Follow the steps yourself before posting them. If the demo needs code the task cards did not build, such as sample data, write a task card for it first, as for a failed row in step 2.

6. **Post the acceptance pack** on the slice issue as a comment, from [the template](../../templates/acceptance-pack.md). List every "Amended:" line of the slice doc under "Amendments since Approve", so the owner judges the slice against the amended sheet. If the slice doc says "Learning: on", add one or two exercises under "Change it yourself": small changes the owner can make and test, with the exact steps. Do each one yourself first, on a branch you then delete. With Learning off, delete that section. The pack's remaining-risks part is a link to the slice doc's "Remaining risks" at the commit from step 4. Link the comment on the issue's "Acceptance pack" line.

7. **Accept checkpoint.** Tell the owner the pack is ready, and wait. Never mark the checkpoint passed for the owner. If they ask "why?" about any technical choice, answer in plain words, with the trade-off.
   - On Accept: write "{date}: accepted" on the issue's Accept line, then offer `asmeant-close`, in a new session in the slice's folder (in Claude Code, `/clear` starts one).
   - On rejection: write the date and the owner's reasons on the Accept line, one line per round. Run `asmeant-plan` to turn each reason into new or changed task cards. Then run `asmeant-build`, and `asmeant-prove` again.

## A research slice

If the slice doc says "Kind: research slice", there is no code to prove. See [research](../../method/asmeant.md#research). Check GitHub and pull the slice branch as above, then, in place of steps 1 to 6:

1. If any question in the slice doc has no answer, stop and offer `asmeant-shape`.
2. Push the slice branch. If the slice doc's "Slice issue" line has no number, open the slice issue from [the template](../../templates/slice-issue.md), with the Approve line copied from the slice doc's "Approved" line and "None: research slice" under "Task cards", and put its number in the slice doc.
3. Update "Remaining risks" with what is still a guess and what would settle it. Commit, push, and note the commit hash.
4. Post the acceptance pack. "Answers" takes the place of the scenario report, the security review and the demo: each question, its answer, how sure it is, and a link to the research note at that commit.

Then do step 7. On Accept, also set each decision record the slice wrote to "accepted {today}". On rejection, write the reasons on the Accept line and go back to `asmeant-shape`: there are no task cards to write.

## Stop and ask

- A failed scenario, a review finding or a rejection reason cannot be fixed without changing the approved behaviour sheet or contract: ask the owner on the slice issue, with a recommended change. If they agree, run [the amendment steps](../asmeant-plan/SKILL.md#amending-an-approved-slice) in `asmeant-plan` before writing task cards.
- The demo cannot run locally: say why, and recommend another way for the owner to try it.
