---
name: asmeant-frame
description: Interviews the owner, one question at a time, to write an Asmeant project brief, the first decision records and the first launch gate items, and ends at the Frame checkpoint, where the owner approves the brief. Use once per project, after setup and before the first slice, for a new idea or an existing codebase. Not for a project whose brief is already approved; use asmeant-shape to start a slice.
---

# asmeant-frame

Writes the project brief and takes it to the owner at Frame. The method explains why: [frame](../../method/asmeant.md#the-loop) and [the Frame checkpoint](../../method/asmeant.md#frame-checkpoint-0). Links in this file are relative to it.

## Before you start

- Switch to the branch `asmeant/setup`, or make it from the base branch if it does not exist. Commit everything below on it.
- Read `asmeant.json`. If it is missing, stop and offer `asmeant-setup`.
- Read the brief at `paths.brief`. If "Approved at Frame" has a date, stop: the project is framed, so offer `asmeant-shape`. If a draft exists, carry on from it.

## Steps

1. **Pick the mode**, and tell the owner which one and why.
   - **Greenfield:** there is no application code yet. Ask about every section of the brief, and about the tools to build with, which become a decision record. Keep them in step with the verify command in `asmeant.json`.
   - **Existing codebase:** first read the code, README, docs, tests, schemas and CI. Draft every section you can from them, and mark each drafted answer "(researched: {file})". Ask only about the gaps and the answers you are unsure of.

2. **Interview the owner, one question at a time**, working through the sections of [the brief template](../../templates/project.md) in order. Each question:
   - asks one thing, in plain words;
   - comes with a recommended answer and a one-line reason, which the owner can accept or change;
   - waits for the answer before the next question.

3. **Research before a policy question.** Before asking about refunds, returns, data retention, privacy, age limits, tax, or anything else that law or a provider's rules may decide, look it up, for the place where the business operates; ask the owner where that is if you do not know. Put what you found in the recommendation, with sources. Until the owner confirms an answer, mark it "(researched: {source})" if it came from research, or "(guess)" if it is your own.

4. **Write the brief** at `paths.brief` from the template, section by section as the answers come in. As the template says:
   - number the always-true rules R1, R2…, each one something a test could check;
   - order the slice map so that something the owner can use and demo comes early, every slice "Planned";
   - put anything still unanswered under "Open questions", with who answers it and which slice needs it first.

5. **Write a decision record** for each binding decision, from [the template](../../templates/decision-record.md), numbered 001, 002… in `paths.decisions`, with status "proposed". List each one under the brief's "Decisions".

6. **Add the launch gate items.** Copy each item of the brief's launch gate seed to the launch gate at `paths.launchGate`, as an unticked line ending "Set by: project brief, launch gate seed." If the launch gate does not exist, create it first, as `setup` does.

7. **Frame checkpoint.** Give the owner the brief's path and a short summary: the rules, the slice map, the decisions, the open questions, and every answer still marked "(researched…)" or "(guess)". Ask them to approve the brief or say what to change.
   - On a change: make it, then ask again.
   - On approval, and only then: drop the marks on the answers the owner confirmed, and move any they would not confirm to "Open questions". Set "Approved at Frame" and "Last verified" to today, and set each decision record to "accepted {today}".

   Never mark the checkpoint passed for the owner.

8. **Commit and hand over.** Commit on `asmeant/setup`, and list the files written. Push the branch and open a pull request from it into the base branch, for the owner to merge; without a code host, ask the owner to merge it. Never merge it yourself. Once it is merged, offer `asmeant-shape` for the first slice on the slice map.

## Stop and ask

- An answer contradicts an earlier answer or a numbered rule: show both, and ask which stands.
- The owner wants to start building before approving the brief: explain that no slice starts before Frame ([checkpoints](../../method/asmeant.md#checkpoints)), and ask what would let them approve it.
