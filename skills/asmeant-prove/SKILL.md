---
name: asmeant-prove
description: Proves a built Asmeant slice. Runs every scenario check and the verify command on the slice branch, updates the slice doc's remaining risks, prepares a hands-on demo, posts the acceptance pack on the slice issue, and takes it to the owner at the Accept checkpoint. Use when every task card of a slice has merged into the slice branch, or again after a rejected slice is rebuilt.
---

# asmeant-prove

Shows the owner what the slice does, and takes it to Accept. The method explains why: [prove](../../method/asmeant.md#the-loop) and [the Accept checkpoint](../../method/asmeant.md#accept-checkpoint-2). Links in this file are relative to it.

## Before you start

- Read `asmeant.json`, the slice doc, the slice issue and the task cards in `paths.taskCards/NN-topic/`.
- If a task card on the slice issue is still unticked, stop and offer `asmeant-build`.
- Check that the repo is on GitHub and that you can create issues and pull requests there, for example with `gh auth status`. If not, stop: this skill needs GitHub, and there is no way round it. Tell the owner what is missing.
- Pull the latest slice branch `slice/NN-topic`, and work on it.

## Steps

1. **Run the verify command.** It must exit 0. If it fails, stop: that is work for `asmeant-build`.

2. **Run every scenario check**, from every task card's "Scenario checks" table. Every B and N row of the behaviour sheet must have run. A run passes only when its output shows the tests its expected result names, or that many tests, passing. A run that matches no test is a failure, even if the test runner reports a pass. Write down, for each row, the scenario, what was expected, the tests that ran, and what actually happened. A failed row needs a new or changed task card, written and reviewed as `plan` does and added to the slice doc's task-card list and the issue's checklist; then `asmeant-build` builds it. The slice is not offered for Accept until every row passes.

3. **Update the slice doc's "Remaining risks".** List what is still unproven, in plain words, and every Core protection a task card skipped, with the reason. Mark each item that must be done before launch. Commit and push, and note the commit hash.

4. **Prepare the demo.** Get the slice running locally with realistic sample data. Write a few steps for the owner to follow, then ways to try to break it: edge values, failed payments or inputs, two people at once, and each "must never happen" row. Follow the steps yourself before posting them. If the demo needs code the task cards did not build, such as sample data, write a task card for it first, as for a failed row in step 2.

5. **Post the acceptance pack** on the slice issue as a comment, from [the template](../../templates/acceptance-pack.md). Its remaining-risks part is a link to the slice doc's "Remaining risks" at the commit from step 3. Link the comment on the issue's "Acceptance pack" line.

6. **Accept checkpoint.** Tell the owner the pack is ready, and wait. Never mark the checkpoint passed for the owner.
   - On Accept: write "{date}: accepted" on the issue's Accept line, then offer `asmeant-close`.
   - On rejection: write the date and the owner's reasons on the Accept line, one line per round. Turn each reason into new or changed task cards, written and reviewed as `plan` does, and add them to the slice doc's task-card list and the issue's checklist. Then run `asmeant-build`, and `asmeant-prove` again.

## Stop and ask

- A scenario fails, and fixing it would change the approved behaviour: the owner decides.
- A rejection reason changes the behaviour sheet or the contract: show the owner the change, and record their approval as a decision in the slice doc, with the next number in the [ID scheme](../../method/asmeant.md#id-schemes) the brief gives, before writing task cards.
- The demo cannot run locally: say why, and recommend another way for the owner to try it.
