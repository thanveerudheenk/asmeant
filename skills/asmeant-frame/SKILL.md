---
name: asmeant-frame
description: Interviews the owner, one question at a time, to write an Asmeant project brief, the first decision records and, for a project with real users, the launch gate, and ends at the Frame checkpoint, where the owner approves the brief. Use once per project, after setup and before the first slice, for a new idea or an existing codebase, and again when a project framed without real users is about to get them. Not otherwise for a project whose brief is already approved; use asmeant-shape to start a slice.
---

# asmeant-frame

Writes the project brief and takes it to the owner at Frame. The method explains why: [frame](../../method/asmeant.md#the-loop), [the Frame checkpoint](../../method/asmeant.md#frame-checkpoint-0) and [the launch gate](../../method/asmeant.md#launch-gate). Links in this file are relative to it.

## Before you start

- Switch to the branch `asmeant/setup`, or make it from the latest base branch if it does not exist, for example because it was merged and deleted after Frame. If it exists, merge the latest base branch into it first, so that you read the brief as it is now. Commit everything below on it.
- Read `asmeant.json`. If it is missing, stop and offer `asmeant-setup`.
- Read the brief at `paths.brief`. If "Approved at Frame" has a date (it reads "not yet" until Frame), the project is framed. Then:
  - if `verifyCommand` or `corePaths` in `asmeant.json` still reads `set later by asmeant-frame`, do only step 6, then step 9;
  - if the brief says "Real users: no" and the owner now wants real users, or the brief does not say "no" and there is no launch gate at `paths.launchGate`, or a pull request from `asmeant/setup` that changes the line to yes is still open, follow [when real users come later](#when-real-users-come-later);
  - otherwise stop and offer `asmeant-shape`.

  If a draft exists, carry on from it.

## Steps

1. **Pick the mode**, and tell the owner which one and why.
   - **Greenfield:** there is no application code yet. Ask about every section of the brief, and about the tools to build with, which become a decision record. `setup` has left the verify command and the Core paths as `set later by asmeant-frame`; step 6 sets them.
   - **Existing codebase:** first read the code, README, docs, tests, schemas and CI. Draft every section you can from them, and mark each drafted answer "(researched: {file})". Look for how the project already numbers its always-true rules and its decisions, and the last number it used for each: step 4 keeps that numbering. Ask only about the gaps and the answers you are unsure of.

2. **Interview the owner, one question at a time**, working through the sections of [the brief template](../../templates/project.md) in order. Each question:
   - asks one thing, in plain words;
   - comes with a recommended answer and a one-line reason, which the owner can accept or change;
   - waits for the answer before the next question.

3. **Research before a policy question.** Before asking about refunds, returns, data retention, privacy, age limits, tax, or anything else that law or a provider's rules may decide, look it up, for the place where the business operates; ask the owner where that is if you do not know. Put what you found in the recommendation, with sources. Until the owner confirms an answer, mark it "(researched: {source})" if it came from research, or "(guess)" if it is your own.

4. **Write the brief** at `paths.brief` from the template, section by section as the answers come in. As the template says:
   - number the always-true rules R1, R2…, each one something a test could check;
   - on an existing codebase that already numbers its rules or its decisions, keep its [ID scheme](../../method/asmeant.md#id-schemes) instead. Write it on the brief's "ID scheme" line, for example "rules are INV-1, INV-2…; decision records are ADR-NNN". Never renumber what is there, and give anything new the next free number. What the project does not number keeps the default. If it numbers the same thing in two ways, ask the owner which one to carry on with;
   - on any other project, delete the "ID scheme" line: the defaults apply;
   - order the [slice map](../../method/asmeant.md#the-slice-map) so that something the owner can use and demo comes early. Fill in "Needs" for every slice, with the numbers of the slices it depends on or "none", and check that no slice comes before one it needs. A slice that only answers questions, and builds nothing, has "(research)" after its topic. Every slice is "Planned", unless the owner defers or drops one: then give the date and their reason in one line;
   - put anything still unanswered under "Open questions", with who answers it and which slice needs it first.

   Then ask one more question: should Learning be on? Recommend "on", with the reason: the owner sees the real options before each slice is built, and reads how it works afterwards, so they do not accept it blind. Say what it costs: more to read at Approve and Accept. Write the answer on the brief's "Learning" line. See [Learning](../../method/asmeant.md#learning).

   Then ask, in these words: "Is this for real users, or just for you to try out?" Explain the two answers. **Yes:** the project gets a launch gate, a checklist of everything to do before the first real user arrives, starting with an outside review of the Core code. **No:** there is no launch gate yet; anything that must be done before real users is kept in the brief and the slice docs, marked "before real users", and moves onto a launch gate when the owner changes the answer to yes. Recommend from what the owner has said about users; if you are not sure, recommend yes, which keeps the gate. Write "Real users: yes" or "Real users: no" on the brief. See [launch gate](../../method/asmeant.md#launch-gate).

   Then ask, in these words: "How many slices may be open at once?" Explain that a slice is open from when `asmeant-shape` starts it until the owner merges its slice pull request. Recommend 2, or 1 if the owner is new to this way of working. Recommend a higher number only when the parts are separate programs, such as a shop site and a stock system, and the owner has time for the checkpoints. Say what each extra slice costs: two more checkpoints, Approve and Accept, which only the owner can pass. The answer is a whole number from 1, or "no limit", and the owner may add a condition in their own words. Write it on the brief's "Open slices" line, such as "Open slices: 2" or "Open slices: 3, at most one each for the shop site and the stock system". Say that they can change it at any time. See [open slices at once](../../method/asmeant.md#open-slices-at-once).

5. **Write a decision record** for each binding decision, from [the template](../../templates/decision-record.md), numbered 001, 002… in `paths.decisions`, or in the brief's ID scheme if it has one, with status "proposed". List each one under the brief's "Decisions". A decision that already has a record keeps it: list that record, and do not write a second one. If the project keeps its records in a folder other than `paths.decisions`, ask the owner whether to point `paths.decisions` there, so the numbers stay in one series.

6. **Set what setup left for later.** If `verifyCommand` or `corePaths` in `asmeant.json` reads `set later by asmeant-frame`, set it now, once the tools to build with are decided and the rules are written. Ask one question for each, with a recommended answer and a reason:
   - **Verify command:** the one command, for the tools you decided, that will build the project and run every check and test, such as `npm run verify`. The first task card creates it.
   - **Core paths:** glob patterns for the folders that will hold the code where a mistake does the most harm, such as the code that keeps a money, stock or permission rule. Base them on the tools you decided, and give the rule numbers each pattern protects. An empty list is allowed only if no rule needs Core protection.

   Show the changed `asmeant.json`, and write it only after the owner says yes. It is usually a protected path, so the owner is asked again before the edit.

7. **Create the launch gate, if the project has real users.**
   - **"Real users: yes":** create the launch gate at `paths.launchGate` from [the template](../../templates/launch-gate.md). Fill in the project name, keep the first line (the outside review of Core), and delete the guidance and the example lines. If the file already exists, leave it; if the outside review of Core is not on it, ask to add that line. Then copy each item of the brief's launch gate seed to it, as an unticked line ending "Set by: project brief, launch gate seed." An item that already ends with its own "Set by", such as one a fix added, keeps that one.
   - **"Real users: no":** do not create it. Mark each item of the brief's launch gate seed "before real users", and leave it there. If a launch gate file already exists, for example from an earlier version of `setup`, ask the owner whether to delete it; first move any line on it other than the outside review of Core to the launch gate seed, marked the same way. If the owner wants to keep the file, the project keeps its gate: change the line to "Real users: yes", and say so.

8. **Frame checkpoint.** Give the owner the brief's path and a short summary: the rules, the ID scheme if the project has its own, the slice map, the decisions, the verify command and Core paths, whether Learning is on, whether the project is for real users and so has a launch gate, how many slices may be open at once, the open questions, and every answer still marked "(researched…)" or "(guess)". Ask them to approve the brief or say what to change.
   - On a change: make it, then ask again.
   - On approval, and only then: drop the marks on the answers the owner confirmed, and move any they would not confirm to "Open questions". Set "Approved at Frame" and "Last verified" to today, and set each decision record you wrote to "accepted {today}".

   If the owner asks "why?" about any technical choice, answer in plain words, with the trade-off. Never mark the checkpoint passed for the owner.

9. **Commit and hand over.** Commit on `asmeant/setup`, and list the files written. Push the branch and open a pull request from it into the base branch, for the owner to merge; if the repo is not on GitHub yet, ask the owner to merge it locally. Never merge it yourself. Once it is merged, offer `asmeant-shape` for the first slice on the slice map.

## When real users come later

Do this when the brief says "Real users: no" and the owner now wants the project to reach real users, or when the brief does not say "no" and the launch gate is missing. Work on `asmeant/setup`, as "Before you start" says. If the pull request from step 2 of this section is already open, from an earlier run, start at step 3 of this section, and skip any item already on the launch gate.

1. **Check that nothing is open**, if the brief says "Real users: no". No slice may be open: a slice is open when its `slice/*` branch marks it "In progress" or "Done" and the slice map on the base branch does not yet mark it "Done", so a slice that `asmeant-close` has closed but the owner has not merged counts. No pull request from a `fix/*` branch may be open. If anything is open, name each one and what to do first: finish the slice and have the owner merge its slice pull request, or have the owner merge or close the fix pull request. Then stop, and run this section again once nothing is open. Switching happens at most once in a project, so waiting costs little, and afterwards every item marked "before real users" is on the base branch.
2. **Change the line, and open the pull request at once.** If the brief says "Real users: no", confirm with the owner, then change it to "Real users: yes". If the brief has no "Real users" line, add "Real users: yes". Commit, push `asmeant/setup`, and open its pull request into the base branch now, before anything else, so that `asmeant-close` and `asmeant-fix` see the change is coming and wait for it. Open it as a draft, with "Do not merge yet: the launch gate is still to come" in its description, so that the owner does not merge the line without the gate.
3. **Create the launch gate**, as in step 7 above for "Real users: yes", with the outside review of Core as its first line and every item of the brief's launch gate seed after it.
4. **Copy every item marked "before real users"** in each slice doc in `paths.slices` on the base branch onto the launch gate, as an unticked line ending "Set by: slice NN, {remaining risks, or the decision's number}". A slice that starts while this pull request is open adds its own items when `asmeant-close` runs for it, after this pull request has merged.
5. **Show the owner** the new launch gate, and say that the project launches only when every line is ticked, the outside review of Core first.
6. **Commit and hand over.** Commit on `asmeant/setup` and push it, to the pull request opened in step 2 of this section. Take the "Do not merge yet" line out of its description, mark it ready for review, and ask the owner to merge it. Never merge it yourself.

A project that has a launch gate keeps it: do not change "Real users: yes" back to "no".

## Stop and ask

- An answer contradicts an earlier answer or a numbered rule: show both, and ask which stands.
- The owner wants to start building before approving the brief: explain that no slice starts before Frame ([checkpoints](../../method/asmeant.md#checkpoints)), and ask what would let them approve it.
