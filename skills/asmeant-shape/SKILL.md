---
name: asmeant-shape
description: Starts the next slice of an Asmeant project. Collects the owner's own cases, researches what the brief does not answer, checks earlier slice docs that overlap, drafts the behaviour sheet and contract, checks that it owns nothing an open slice owns, has a fresh reviewer check one against the other, and takes them to the owner at the Approve checkpoint. Use when the owner wants to start a slice and the project brief is approved. Does not write task cards; plan does that after Approve.
---

# asmeant-shape

Starts a slice and takes it to the owner at Approve. The method explains why: [shape](../../method/asmeant.md#the-loop), [open slices at once](../../method/asmeant.md#open-slices-at-once), [the Approve checkpoint](../../method/asmeant.md#approve-checkpoint-1) and [keeping slice docs current](../../method/asmeant.md#keeping-slice-docs-current). Links in this file are relative to it.

## Before you start

- Read `asmeant.json` and the brief at `paths.brief` on the base branch. If the brief there has no "Approved at Frame" date, stop. If it is approved on `asmeant/setup` but not yet merged, ask the owner to merge that branch first; otherwise offer `asmeant-frame`.
- Number rules and decisions as the "ID scheme" line of the brief says. With no such line, use the defaults: R1, R2… for rules, D1, D2… for this slice's decisions and 001, 002… for decision records. R, D and D# below stand for whichever applies. See [ID schemes](../../method/asmeant.md#id-schemes).
- **Find the slices that are already open.** The base branch does not show them: "In progress" is written on a slice's own branch. Look at `slice/*` branches, local and pushed: a slice is open when its `slice/*` branch marks it "In progress" or "Done" and the slice map on the base branch does not yet mark it "Done". This is the rule [`asmeant-status`](../asmeant-status/SKILL.md) applies; run it to see them all, with their folders. Read the base branch's map, not git's record of merged branches, which a squash merge leaves wrong. A slice stays open until the owner merges its slice pull request. Never start a slice that is already open; carry on with it instead, whatever the limit below says.
- **Check the limit before a new slice starts.** The limit is the "Open slices" line of the brief on the base branch: a whole number from 1, or "no limit", then any extra condition in the owner's words. With no such line, the limit is two. This line counts, even if an older Asmeant section in the project's `AGENTS.md` still gives a fixed limit. If an open slice's own branch changed the line, as `git diff {base branch}...slice/NN-topic` shows, and the base branch does not have that change yet, show the owner both lines and ask which one counts. A branch that is only behind the base branch has changed nothing. Then count the open slices. See [open slices at once](../../method/asmeant.md#open-slices-at-once).
  - **Fewer are open than the number, or the line says "no limit":** a new slice can start. If any slice is open, name each one, and ask the owner whether to carry on with one of them or start a new slice beside them. With a limit of 1, a new slice can start only when none is open.
  - **As many are open as the number, or more:** the limit is reached, and no new slice starts. Say so, name the open slices, and offer the owner two choices: carry on with one of them, or change the limit. If they change it, make this check again with the new limit. Otherwise, start no slice.

  Only the owner changes the limit. "No limit" removes only the count. At every limit, a new slice must also pass three more checks: the extra condition, if the line has one, and what the slice needs, both below, and what it owns, at the end of step 5.
- **Numbers are shared with every open slice.** A new rule, decision record or slice takes the next number not used on the base branch or on any open slice's branch.
- Pick the slice: the first row of the [slice map](../../method/asmeant.md#the-slice-map) that is "Planned", is not open on a slice branch, and whose "Needs" are all "Done" on the base branch, or the one the owner names. Confirm it with the owner. Its number `NN` and its topic (short, lower case, words joined by hyphens) follow the slice map.
- **Check the extra condition,** if the "Open slices" line has one, such as "at most one each for the shop site and the stock system". If this slice, beside the ones already open, would break it, the slice does not start. Say which open slice stands in the way, and offer the owner three choices: pick another slice, carry on with an open one, or change the condition.
- **Check what it needs.** If a slice in its "Needs" is not "Done" on the base branch, stop: a slice that is still open is not done. Offer the owner three choices, with a recommendation and a reason. If the slice it needs is itself open, choice 2 does not apply, because that slice owns the part:
  1. do the needed slice first;
  2. build here the minimum part this slice needs, and list that part under "Owns". The later slice marks it "Changed by" when it arrives;
  3. plan again: split or reorder the slices, and update the slice map.

  After 1 or 3, pick again, and make these two checks for the slice you pick.
- **Make the slice's folder and branch.** Each slice works in a worktree of its own beside the project's main checkout, the first folder `git worktree list` shows, wherever this session is running, and named after that folder and the slice's number as its branch writes it: for a project in `bookshop/`, `slice/02-checkout` goes in `../bookshop-02`, and with an ID scheme that writes slices as `S2`, `slice/S2-checkout` goes in `../bookshop-S2`. Use a worktree even when no other slice is open, so that every slice's folder can be found from its number alone.
  - **The branch does not exist yet:** fetch, then make both from the latest base branch: `git worktree add --no-track -b slice/02-checkout ../bookshop-02 origin/{base branch}`, or from the local base branch if the project has no remote. `--no-track` keeps the new branch from tracking the base branch. The first push sets its own upstream: `git push -u origin slice/02-checkout`.
  - **The branch exists,** because `shape` is run again on this slice: do not make it. Work in the folder where `git worktree list` shows it checked out. If none has it, add one for it at the same path: `git worktree add ../bookshop-02 slice/02-checkout`.
  - **The folder exists and holds something else,** or the owner wants the slice somewhere else, or in a clone: ask the owner, and use what they name. Tell them that `asmeant-status` shows only worktrees of this repository, so it will not find a clone.

  Tell the owner the folder's full path, and that a new session, after the session is cleared, should be started in that folder to carry on the slice. Commit everything below on the slice branch, in that folder.
- **Bring the slice map up to date** on that branch. Mark this slice "In progress" at once, and commit, so that other agents see it is open. After choice 2, take the slice it no longer waits for out of this slice's "Needs". After choice 3, change the rows as agreed. If the owner has deferred or dropped a slice, write the date and their reason in its row; if they take one up again, set it back to "Planned". Only the owner decides these.
- **Write the new limit,** if the owner changed the number or the condition above, or chose a line the base branch does not have yet: put it on the "Open slices" line of the brief on this slice's branch, and commit. If the brief has no such line, add it below "Real users". This does not change the base branch until the slice merges.
- **Offer to update an older `AGENTS.md`.** Do this if the brief on this slice's branch has an "Open slices" line, but the Asmeant section of the project's `AGENTS.md`, between its markers, does not mention that line. The section comes from an earlier version of Asmeant, and may still give a fixed limit that contradicts the brief. Tell the owner, and show them the change: the two rules on open slices from [the template](../../templates/agents-md-section.md) take the place of the old rule, or are added under "Rules" if there is no old one. Make the change on this slice's branch, and commit it, only after they say yes. Change nothing else in the file. If they say no, leave it, and say that agents will still read the old rule there.
- If the slice is marked "(research)" on the slice map, follow the steps as [a research slice](#a-research-slice) changes them.

## Steps

1. **Ask for the owner's cases first.** Before you draft anything, ask the owner for two or three cases in their own words. Do not suggest any. Wait for them, and write them down as given.

2. **Gather what the slice inherits.** Read the brief's rules, scope, decisions and open questions that touch this slice, and the decision records it names. If this slice now needs one of the open questions answered first, ask the owner before you draft anything. Write the answer where it belongs in the brief, and take the question off "Open questions". On an existing codebase, read the code the slice will touch.

3. **Research, when the slice needs it.** Does the slice depend on something the brief does not answer: a technology, a provider, a law, or how others solve the same problem?
   - **No:** say so in one line to the owner. In step 5, write "none needed", and why in a few words, on the slice doc's "Research" line. Skip the note.
   - **Yes:** write a research note at `paths.research/NN-{research topic}.md` from [the template](../../templates/research-note.md), where `NN` is this slice's number and the topic names what was researched, such as `01-ignoring-capitals.md`. It has the question, the options, the sources and a recommendation. Mark every claim "(researched: {source})" or "(guess)". One note covers one topic; a slice may have more than one. In step 5, link each on the slice doc's "Research" line. Read earlier notes on the same topic first, and do not change them: they are dated records.
   - **Only code can answer it:** do not write code now. When you draft the contract in step 5, mark the line that depends on it "(guess: a spike will settle this)", with the question, and tell the owner at Approve. `asmeant-plan` writes the spike.
   - **The question is too big** to settle on the way to building this slice: recommend a [research slice](#a-research-slice) first. If the owner agrees, add its row to the slice map with "(research)" after its topic, add its number to this slice's "Needs", and set this slice aside as "Planned". Carry on with the research slice on a branch of its own, in its own folder by the same rule, with the same changes to the brief and `AGENTS.md`, and tell the owner its path. Then move out of this slice's folder. Unless it holds work to come back to, check that the folder has no uncommitted changes, remove it without force, and delete this slice's branch.

4. **Check for overlap.** List the screens, routes, data and rules the slice is likely to touch. Search the slice docs in `paths.slices` for each one, and read every slice doc whose "Owns" list overlaps. Note each of their decisions or contract lines the new slice would change.

5. **Write the slice doc** at `paths.slices/NN-topic.md` from [the template](../../templates/slice.md):
   - **Last verified:** "not yet, slice open". `close` stamps the date.
   - **Owns:** the screens, routes, data and rules this slice will make or define.
   - **Behaviour sheet:** expected outcomes B1, B2…, each with its rule, and every owner's case in at least one row; decisions for the owner D1, D2…, usually three to seven, each with a recommended answer; must never happen N1, N2…, each with the rule it protects, or the operation it guards from abuse.
   - Make each change to an earlier slice's decision or contract line a decision for the owner, naming the old line, such as "Slice 02, D1 says no reservations. Allow them now?"
   - **Contract:** "What users can do" in plain words, and the technical part, pointing to the sources of detail. Its **Security** part takes each operation, meaning each route, command or job someone can set off, and says who may call it, what data it reads and writes, and how someone could abuse it. Make each abuse case a must-never-happen row, and name the row beside it. If you would leave one open for now, make it a decision for the owner; if they agree, it goes in "Remaining risks" with that decision's number, not on the sheet. See [the contract's Security part](../../method/asmeant.md#the-contracts-security-part).
   - **Learning:** if the brief says "Learning: on", keep the template's "Learning" line and write the "Options" section. Give two or three real ways to build the slice, each able to meet the whole behaviour sheet; never add a weak one to make the others look good. For each: how it works in plain words, cost, complexity, speed, risks, and what it locks the project into. End with a recommendation. Draft the contract for the option you recommend, and add the choice to "Decisions for the owner". If the brief says off, or has no such line, delete both the line and the section. See [Learning](../../method/asmeant.md#learning).
   - A new always-true rule goes in the brief with the next rule number.
   - **Check against every open slice,** if any other is open. "Owns" is known only now, so this check comes here, before the fresh review and Approve. Read each open slice's doc on its branch, and compare its "Owns" list with this one. Also compare the lines of earlier slice docs that each slice changes: the ones you noted in step 4, and each open slice's decisions that change an earlier slice. If this slice shares a screen, route, data or rule with an open slice, or both change the same line, stop, tell the owner which slice it is and what both own or change, and let them choose, with a recommendation:
     - **wait** for that slice's pull request to merge: commit the draft on this slice's branch and stop. Until then this slice still counts as open. Once that slice has merged, run `asmeant-shape` again: merge the latest base branch into this slice's branch, do step 4 again, and carry on from step 5;
     - **change this slice's scope** so that it shares nothing with any open slice: redraft "Owns", the behaviour sheet and the contract, and check again.

     If the "Open slices" line has an extra condition, check it again too, now that you know what this slice owns. If the slice breaks it, offer the same two choices, or a change to the condition, which you then write in the brief on this slice's branch.

6. **Fresh review.** Give the slice doc and the brief to a fresh agent that did not draft them. It checks that every expected outcome has a way to happen in the contract, and that nothing in the contract allows a must-never-happen row or breaks a rule. It also checks the Security part: every operation is there, nobody may call one who should not, every abuse case has its row or its decision, and no likely abuse is missing. Fix what it finds, and review again until it passes. Write the date and result on the "Fresh review" line. If you cannot start a fresh agent, ask the owner to open a new session for the review; never review your own draft.

7. **Approve checkpoint.** Show the owner the behaviour sheet and "What users can do", each research note with its recommendation in a sentence or two, and each guess that waits for a spike. Show the technical part only if they ask. Ask each decision for the owner one at a time, with its recommended answer, and write each answer in "Owner's answer" as it comes. Then ask them to approve the behaviour sheet and the summary, or say what to change. If they ask "why?" about any technical choice, answer in plain words, with the trade-off.
   - With Learning on: show them the options before the decisions, and say in one line that they can turn Learning off for this slice. If they choose another option than the one you recommended, redraft the contract for it.
   - The owner may turn Learning on or off for this slice only. Record it on the slice doc's "Learning" line, adding the line back from [the template](../../templates/slice.md) if step 5 deleted it. If they turn it on now, write "Options", then ask again.
   - On a change: update the sheet and the contract, run the fresh review again if the contract changed, and the check against every open slice if "Owns" changed, then ask again.
   - On approval, and only then: fill in the "Approved" line with today's date and the result, copy each answer to "Decisions" with today's date, and write a decision record, with status "accepted {today}", for each binding one: a decision that later slices must also follow.

   Never mark the checkpoint passed for the owner.

8. **Mark what changed in earlier slice docs.** For each approved change, add "Changed by slice NN, D#" to the end of the old line, naming this slice and the decision's number. Do not rewrite or delete the line. If the old decision has a decision record, write a new record, accepted today, that replaces it, and mark the old one replaced, as [the template](../../templates/decision-record.md) says.

9. **Commit and hand over.** Commit on the slice branch. Then offer `asmeant-plan`, which copies the "Approved" line to the slice issue. Do not write task cards.

## A research slice

A research slice answers questions and writes no code. See [research](../../method/asmeant.md#research). These steps change:

- **Step 1:** ask the owner for two or three questions they want answered, and what each answer would help them decide.
- **Step 3:** wait. The research is this slice's work, and the owner approves the questions first.
- **Step 5:** keep the template's "Kind: research slice" line and its "Questions" section, with Q1, Q2…, each with what it decides. Leave out the behaviour sheet, the contract and the task cards. "Owns" is "nothing". Learning does not apply.
- **Step 6:** the fresh reviewer checks that each question can be answered by research, rather than by code or by the owner alone, and that nothing the slice has to decide is missing.
- **Step 7:** the owner approves the questions. Then do the research: write the research notes as in step 3, answering every question, and write each answer beside its question in the slice doc. Add each decision the answers lead to under "Decisions", and write a decision record, with status "proposed", for each binding one. Give the notes to a fresh agent, to check that every question is answered, that every claim is marked, and that each source says what the note says it does.
- **Step 9:** offer `asmeant-prove`, not `asmeant-plan`.

If the owner turns the slice back at Accept, come back here, change the notes, and offer `asmeant-prove` again. If the questions change too, the owner approves them again first.

## Stop and ask

- An owner's case or answer contradicts a numbered rule or an approved decision: show both, and ask which stands.
- The slice needs a business decision that you cannot recommend an answer for: ask the owner before drafting further.
- The fresh reviewer still finds a mismatch after two rounds: show the owner the mismatch, with a recommended fix.
- The slice looks too big to try out as a whole: recommend splitting it. If the owner agrees, update the slice map: each new slice takes the next number never used, its row goes where it belongs in the build order, and "Needs" is right for every slice the split touches.
