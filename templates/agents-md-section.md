<!-- asmeant:start -->
## Asmeant

This project is built with the Asmeant method. The owner decides what the software does; agents decide the code. Paths below are the defaults; `asmeant.json` at the project root has the real ones.

### The loop

```text
setup → frame → ★ FRAME: owner approves the project brief
          │
          ▼
        shape → ★ APPROVE → plan → build (one task card at a time) → prove → ★ ACCEPT → close
          ▲                                                                                │
          └───────────────────────── next slice from the slice map ────────────────────────┘

fix: a bug fix or refactor that no open slice needs → pull request → owner merges it
```

- Each step is a skill named `asmeant-` and then the step, such as `asmeant-shape`. Run a step by that name.
- Only the owner passes a checkpoint (★). Agents never mark one passed for them.
- At any checkpoint, the owner may ask "why?" about any technical choice. Answer in plain words, with the trade-off: what was gained, what was given up, and what else was possible.
- If the project brief says "Learning: on", each slice doc also has an Options section, which the owner chooses from at Approve, and a How it works section, written at prove. With no such line, Learning is off.
- **shape** writes a research note first if the slice needs one, then drafts the slice's behaviour sheet and contract. A fresh reviewer checks the contract against the sheet before the owner sees either. At Approve, the owner approves behaviour, not technical detail.
- **plan** settles the list of task cards, writes them from the approved sheet and contract, and opens the slice issue on GitHub.
- **build** gives each task card to a fresh executor in its own worktree, on the task card's own branch. The lead agent opens one pull request per task card into the slice branch, and merges it once the checks pass and a fresh reviewer approves. The review has two passes: against the task card, then code and security, against `reviewRules` in `asmeant.json` or Asmeant's default checklist.
- **prove** runs every scenario, has a fresh reviewer check the security of the whole slice, and posts the acceptance pack on the slice issue.
- A **research slice** answers questions and writes no code. The owner approves the questions at Approve, and it goes from **shape** straight to **prove**.
- **close** runs after Accept. Only the owner merges the slice into `{base branch}`.
- **status** shows which slices are open, the step each is at, and the folder that has each branch checked out, and lists first what is waiting on the owner. It changes nothing.
- **fix** makes one bug fix or refactor that no open slice needs, on its own `fix/` branch, with the same two-pass review. Only the owner merges it.

### Rules

- Always-true rules are numbered R1, R2… in the project brief, a slice's decisions D1, D2… in its slice doc, and decision records 001, 002…. If the brief has an "ID scheme" line, use that numbering instead. Tests that check a rule name it by number. A slice that needs a new rule adds it to the brief with the next number.
- A task card that touches a Core path (`corePaths` in `asmeant.json`) carries every Core protection that applies: constraints, race tests, property tests, mutation proof and a fresh review. Any it skips is named, with the reason, in the slice's remaining risks.
- A review finding is "blocking" (a security hole, a wrong result or a broken rule) or a "note". Blocking findings are fixed before the work merges; in the security review of a whole slice, only the owner can choose to leave one. Notes are fixed, or listed in the slice's remaining risks. Nothing is dropped silently.
- A bug fix starts with a failing test that shows the bug; the fix does not edit that test.
- Each step of a slice starts in a new session, in the slice's folder. Before a step ends, write down anything the owner said that the next step needs. When a slice has more than one research question, or more than about five task cards, fresh agents write the notes and the task cards, and report back briefly, never leaving out a doubt, a risk or a decision for the owner. Read the part of a note behind a decision or contract line before writing it.
- Subagents run on the models under `models` in `asmeant.json`, by the tool you are running in and the role. With nothing set there, name no model. A task card marked "strong" goes to `strongExecutor`; only `asmeant-plan` marks one, before it is built.
- Docs that describe code change in the same pull request as the code. A decision record is never edited after it is accepted, except to mark it replaced.
- After Approve, only the owner can change the behaviour sheet or the contract. Ask on the slice issue. If they agree, record the change as a new decision, add an "Amended: {date}, D#, {change}" line under "Approved:" in the slice doc, and have `asmeant-plan` rewrite or add task cards.
- When a slice changes a decision or contract line in an earlier slice doc, mark the old line "Changed by slice NN, D#" instead of rewriting it. A refactor that keeps behaviour the same does not edit slice docs, except to fix the path of a file it moves.
- A slice's number is its ID, not its place in the order, and is never used twice. A slice starts only when every slice in its "Needs" on the slice map is Done, unless the owner chooses another way. Only the owner defers or drops a slice.
- The "Open slices" line of the project brief says how many slices may be open at once, and any extra condition. With no such line, the limit is two. Only the owner changes it. A slice stays open until the owner merges its slice pull request. When the limit is reached, no new slice starts.
- At any limit, "no limit" included, a new slice starts only when everything it needs is Done, and its "Owns" list shares nothing with any open slice's. Each open slice is worked on in its own worktree or clone. A new rule, decision record or slice takes the next number not used on the base branch or on any open slice's branch.
- If the project brief says "Real users: no", there is no launch gate. Anything that must be done before launch is marked "before real users" in the brief or the slice doc, and moves onto the launch gate when the owner wants real users and runs `asmeant-frame` again. Only `asmeant-frame` changes that line.
- Agents may create, comment on and edit a slice issue without asking.
- A change an open slice needs goes through that slice, with the owner's approval. A change it does not need stays out: a bug or a refactor goes to `asmeant-fix`, and a change in behaviour becomes a new slice. An executor that finds a problem outside its task card reports it and does not fix it.
- Agents may push `asmeant/setup`, slice branches, task-card branches and fix branches. Never push to `{base branch}`.
- Do not edit a path in `protectedPaths`, or run a command in `gatedCommands`, without the owner's say-so.

### Stop and hand back

Stop and hand back when:

- a business decision is needed that the project brief and the behaviour sheet do not answer;
- the task card or contract is silent or wrong on something the work depends on;
- the work would change the approved contract;
- the work would break a numbered rule or a "must never happen" item;
- a task card turns out larger than about 600 lines, or needs files it does not name;
- a check fails, and fixing it would change the approved behaviour;
- the same check still fails after two honest attempts;
- a Core task card cannot carry a protection that applies;
- a problem outside the task card blocks the work;
- the next step needs a protected path, a command that needs the owner's say-so, or anything that cannot be undone, such as pushing to the base branch or publishing.

An executor hands back to the lead agent. The lead agent hands back to the owner, on the slice issue, when only the owner can answer. A hand-back says what was done, what is blocked and why, and the question, with a recommended answer. Leave the branch clean, with all work committed or none. A task card that stays stuck goes back to `asmeant-plan`, to be rewritten or split, not to a bigger model.

### Where things live

| What | Where | Lifetime |
|---|---|---|
| Project brief | `docs/project.md` | Durable; `shape` adds rules, `close` keeps it current |
| Decision records | `docs/decisions/NNN-{topic}.md` | Durable; replaced, never edited |
| Slice docs | `docs/slices/NN-{topic}.md` | Durable; stamped "Last verified" at close |
| Research notes | `docs/research/NN-{topic}.md` | Dated; never updated after the checkpoint they were written for |
| Task cards | `tasks/NN-{slice topic}/NN-{topic}.md`, one folder per open slice | Deleted at close |
| Launch gate | `docs/launch-gate.md`, unless the brief says "Real users: no" | Durable, until launch |
| Setup branch | `asmeant/setup`, made from `{base branch}` | Merged by the owner after Frame |
| Slice branch | `slice/NN-{topic}`, made from `{base branch}` | Merged by the owner after Accept, then deleted by `close` |
| Task-card branch | `task/NN-{slice topic}/NN-{topic}` | Merged into the slice branch, then deleted. The branch of a spike, a task card that only answers a question with throwaway code, is deleted without merging |
| Fix branch | `fix/{topic}`, made from `{base branch}` | Merged by the owner after its review, then deleted |
| Slice issue | GitHub Issues, one per slice: task-card checklist, checkpoint results, links | Closed by the slice pull request |
| Config | `asmeant.json` | Durable |
<!-- asmeant:end -->
