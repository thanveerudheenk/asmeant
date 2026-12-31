# The Asmeant method

Asmeant is a way to build software with AI agents when the person in charge does not read most of the code. The owner says what the software should do before it is built, and tries it before it is accepted. Agents do the rest, and machines check what they can.

The [glossary](glossary.md) defines the terms this page uses. The examples on this page use a made-up bookshop: a small shop that sells books online, counts its stock and takes payment.

## Contents

1. [Principles](#principles)
2. [Roles](#roles)
3. [The loop](#the-loop)
4. [Checkpoints](#checkpoints)
5. [Learning](#learning)
6. [Task cards](#task-cards)
7. [Work outside the slice](#work-outside-the-slice)
8. [Core protections](#core-protections)
9. [Reviews](#reviews)
10. [Docs by lifetime](#docs-by-lifetime)
11. [Launch gate](#launch-gate)
12. [Stop and hand back](#stop-and-hand-back)
13. [What to add later, and when](#what-to-add-later-and-when)

## Principles

1. **The owner decides behaviour; agents decide code.** The owner never has to read code to know whether the software does what they meant. They can ask why about any technical choice, and with [Learning](#learning) on they also pick between the ways to build each slice, explained in plain words.
2. **Agree on "correct" before the code exists.** When one agent writes the plan, another writes the code and a third reviews it, a single misunderstanding can pass all three. Writing down the expected behaviour first, and having the owner approve it, is the cheapest place to catch that.
3. **The owner tries it, hands-on.** A scripted walk-through only shows what the agent chose to show. The owner changes the inputs and tries to break it.
4. **Ask for decisions, not a quota.** Agents bring the few questions that need business judgment. They do not hand the owner a long list of examples to read.
5. **Protect what a demo cannot show.** No demo proves that stock never oversells or that a payment is never taken twice. Risky code carries stated protections, and an outside human reviews it before launch.
6. **Small and self-contained.** One task card, one fresh agent, one small pull request. A fresh agent starts with only what it needs, so its context stays small.
7. **Docs live as long as they stay true.** Plans for work in progress are deleted when the work is done. Durable docs change in the same pull request as the code they describe.
8. **Measure before adding.** A new step earns its place by catching problems. A step that never catches anything gets trimmed.

## Roles

| Role | Who | Does |
|---|---|---|
| **Owner** | The one person who decides what is built | Approves the project brief, and each slice's behaviour sheet with a plain summary of its contract: the owner approves behaviour, not technical detail. Makes the business decisions, tries each slice and accepts or rejects it, and merges each slice and each fix into the base branch. |
| **Lead agent** | The agent session the owner talks to | Runs the skills, writes the docs, behaviour sheets, contracts and task cards, hands the heavy reading and writing of a big slice to fresh agents, dispatches executors, merges task-card pull requests into the slice branch, sorts problems found [outside the slice](#work-outside-the-slice), and keeps the slice issue current. |
| **Researcher** | A fresh agent, one per question | When a slice has more than one question to research, answers one of them in a research note of its own. See [keeping context small](#keeping-context-small). |
| **Task-card writer** | A fresh agent, one per task card | On a slice with more than about five task cards, writes one of them, from the list the lead agent has settled. |
| **Executor** | A fresh agent, one per task card or fix | Works on one task card in its own worktree, on the task card's own branch, and hands back when its accept checks pass. |
| **Fresh reviewer** | A fresh agent that did not write what it reviews | Before Approve, checks each slice's contract, its Security part included, against its behaviour sheet, and the slice doc against any research notes. After Approve, checks that each task card can be followed on its own and that the task cards cover every behaviour-sheet row. Then reviews each task card's work in two passes: against the task card, then for code quality and security. Before Accept, reviews the security of the whole slice. See [reviews](#reviews). |
| **Outside reviewer** | A human who did not build the project | Reviews the Core code before launch. Arranged by the owner and tracked on the launch gate. |

The owner's time goes to the three checkpoints and to the decisions only they can make. Everything else is agent work.

## The loop

Each step is an Agent Skill, so any agent that can read a `SKILL.md` file can run it. Each skill is named `asmeant-` and then its step, such as `asmeant-shape`, so that another skill called `shape` or `plan` cannot run in its place without anyone noticing. With the Claude Code plugin, they appear as `asmeant:asmeant-setup`, `asmeant:asmeant-frame` and so on.

```text
setup → frame → ★ FRAME: owner approves the project brief
          │
          ▼
        shape → ★ APPROVE → plan → build (one task card at a time) → prove → ★ ACCEPT → close
          ▲                                                                                │
          └───────────────────────── next slice from the slice map ────────────────────────┘

fix: a bug fix or refactor that no open slice needs → pull request → owner merges it
```

**GitHub is required from plan on.** `setup`, `frame` and `shape` work in any git repository. `plan`, `build`, `prove` and `close` keep the slice on a GitHub issue and move work through GitHub pull requests, and `fix` opens a pull request, so these five need the project on GitHub and an agent that can create issues and pull requests there. There is no fallback: each of the five stops if it cannot reach GitHub.

**setup** prepares a project for Asmeant. It adds the folders, the `asmeant.json` config file and a section in the project's `AGENTS.md`. It does not create the [launch gate](#launch-gate): only a project with real users has one, and `frame` asks about that. On a new project with no code yet, it writes the verify command and the Core paths as `set later by asmeant-frame`, because neither can be known before the tools and the rules are chosen. Then it offers to run `asmeant-frame`.

**frame** runs once per project, before the first slice, and writes the **project brief** (`docs/project.md`). It runs once more if a project framed without real users later gets them; see [launch gate](#launch-gate).
- It interviews the owner one question at a time. Each question comes with a recommended answer the owner can accept or change.
- Before a question about policy, such as refunds or data retention, it researches first and marks which answers came from research and which are its own guesses.
- On an existing codebase, it drafts the brief from the code and docs first and asks only about the gaps.
- It numbers the rules that must always be true, R1, R2… across the whole project, so that tests can cite them: "R2: a book's stock count is never below zero."
- On an existing codebase that already numbers its rules or decisions, it keeps that numbering and records it in the brief. See [ID schemes](#id-schemes).
- It turns each binding decision into a decision record.
- It asks whether to turn on [Learning](#learning), and recommends it.
- It asks whether the project is for real users, and writes the answer on the brief's "Real users" line. If it is, `frame` creates the [launch gate](#launch-gate) and adds the first items from the brief.
- It asks how many slices may be open at once, and writes the answer on the brief's "Open slices" line. See [open slices at once](#open-slices-at-once).
- On a new project, once the tools to build with are decided and the rules are written, it asks the owner for the verify command and the Core paths that `setup` left for later, and writes them to `asmeant.json`.
- It orders the **slice map** so that something the owner can use and demo comes early, and fills in which slices each one needs. See [the slice map](#the-slice-map).

**shape** starts each **slice**.
- It picks the slice, and stops if a slice it needs is not done yet. See [the slice map](#the-slice-map).
- If other slices are already open, it checks the project's limit, and that the new slice can be open beside each of them. See [open slices at once](#open-slices-at-once).
- It reads the project brief, so the slice inherits its rules. If the slice needs a new always-true rule, it adds it to the brief with the next number. If one of the brief's open questions now has to be answered first, it asks the owner before drafting anything.
- It reads every earlier slice doc whose "Owns" list overlaps the new slice's contract or rules. A change to one of their decisions or contract lines becomes a decision for the owner. See [keeping slice docs current](#keeping-slice-docs-current).
- When the slice depends on something the brief does not answer, such as a technology, a provider, a law or how others solve the problem, it writes a **research note** before the behaviour sheet. When nothing needs research, it says so in one line and skips the note. See [research](#research).
- It asks the owner for two or three cases of their own before it drafts or researches anything, then drafts the **behaviour sheet** from the research or the idea.
- It lists the decisions only the owner can make.
- Alongside the behaviour sheet, it drafts the slice's **contract**: the screens, routes and data shapes other code will rely on, with a plain summary of what users can do. Its [Security part](#the-contracts-security-part) says who may call each operation and how someone could abuse it.
- With [Learning](#learning) on, it adds the real options for building the slice, for the owner to choose between at Approve.
- It has a fresh reviewer check the contract against the behaviour sheet before the owner sees either.

**plan** turns the approved behaviour sheet and contract into work.
- It stops if the verify command or the Core paths still read `set later by asmeant-frame`.
- It first settles the list of task cards, and what each one provides to the ones after it.
- It writes the task cards, turning every row of the behaviour sheet into a scenario check in some task card. On a big slice, a fresh agent writes each one.
- It opens the **slice issue** on GitHub.

**build** works through the task cards. For each one, it dispatches an executor in its own worktree, has a fresh reviewer check the result in [two passes](#two-passes-for-each-task-card), opens the pull request into the slice branch, runs the verify command on the task-card branch, merges it, and ticks the task card on the slice issue. It runs the verify command itself before every merge, whether or not the project has CI.

**prove** runs every scenario, has a fresh reviewer check the [security of the whole slice](#the-whole-slice), prepares a demo the owner can try hands-on, brings the slice doc's list of remaining risks up to date, and posts the **acceptance pack** on the slice issue. With [Learning](#learning) on, it also writes how the slice works in the slice doc, and adds an exercise or two to the pack.

**close** runs after the owner accepts.
- It first merges the latest base branch into the slice branch and runs the verify command, so that everything after reads the project as it is now, including any change to the brief's "Real users" line made while the slice was open.
- It deletes the slice's task-card folder, and updates "Last verified" on every slice doc the slice touched: its own, and each earlier one it marked "Changed by".
- It adds any "before launch" items to the launch gate, if the project has one, and marks the slice done on the brief's slice map.
- It opens the slice pull request into the base branch, which the owner merges.
- It offers the next slice: the first one on the slice map that is "Planned" and whose needs are all "Done". If other slices are still open, it says so: the next slice can start beside them, as [open slices at once](#open-slices-at-once) allows.

**status** runs at any time, and changes nothing. It shows every slice that is open, with its step, its task cards ticked, its slice issue, its branch and the folder on this machine that has the branch checked out. It lists what is waiting on the owner first. See [seeing what is open](#seeing-what-is-open).

**fix** runs outside the loop, at any time after Frame. It makes one bug fix or refactor that no open slice needs, on its own branch, and opens a pull request that the owner merges. See [the fix path](#the-fix-path).

### Research

`shape` looks things up only when the slice needs it. There are three sizes of question.

**A research note** answers a question that reading can answer. It lives in `docs/research/`, named after the slice and the topic. It has the question, the options, the sources and a recommendation, and every claim is marked "(researched: source)" or "(guess)", as in the project brief. The slice doc links to it, and the owner sees it at Approve. What it decides is written in the slice's decisions, or in a decision record.

**A spike** answers a question that only code can answer, such as "can the payment provider's test mode send a failed payment?" It is a task card of its own kind, with a question in place of a contract part, and no scenario checks. `plan` writes it and `build` runs it, first in the slice. Its branch is never merged: the answer is recorded as a decision in the slice doc, and the branch is deleted. No code is written before Approve, so anything in the contract that rests on a spike is marked as a guess there, and the owner sees that when they approve. If the answer changes the contract, the slice is [amended](#amending-a-slice-after-approve).

**A research slice** is for a question too big to settle on the way to building something, such as "how should the shop handle tax when it starts posting books abroad?" It is a slice on the slice map like any other, but it writes no code:

| Step | What changes for a research slice |
|---|---|
| `shape` | The slice doc has a list of questions, Q1, Q2…, in place of the behaviour sheet and the contract. The owner approves the questions at Approve. Then `shape` does the research, and writes the research note and any decision records. |
| `plan` and `build` | Skipped. |
| `prove` | Opens the slice issue, since `plan` did not. Its acceptance pack sets each question beside its answer, in place of the scenario report, the security review and the demo. A rejection goes back to `shape`, to change the notes or the questions. |
| `close` | Works as usual, with no task cards to delete. |

### Keeping context small

An agent works worse as its session fills up: early details get lost, and a long session that its tool summarises to make room loses more. So the work is kept in files, and no session has to hold a whole slice.

- **A new session for each step.** Everything the next step needs is in the slice doc, the research notes, the task cards and the slice issue. At the end of `shape`, `plan`, `build` and `prove`, the lead agent writes down anything the owner said that is in none of them yet, commits, and asks the owner to start the next step in a new session, in the slice's folder. In Claude Code, `/clear` starts one. `build` can also change session between any two task cards, because the slice issue shows which one is next.
- **Fresh agents do the heavy reading and writing.** The lead agent keeps the conversation with the owner, the behaviour sheet and the contract. When a slice has more than one question to research, each question goes to a researcher of its own. When it has more than about five task cards, the lead agent first settles the list of task cards and what each one provides to the ones after it, and then a fresh task-card writer writes each one. On a smaller slice the lead agent does both itself, because every handover costs tokens and loses some detail.
- **Short reports, with every doubt in them.** A researcher or a task-card writer reports back briefly: the result, the file it saved, what it is unsure about, any risk, and what needs the owner's decision. It never leaves out a doubt, a risk or a decision to keep the report short. The detail stays in the file.
- **The file is the source, not the report.** Before the lead agent writes a decision or a contract line that rests on a research note, it reads the part of the note behind it. The fresh reviewer gets the notes too, and checks that the slice doc says what they say.
- **A slice that is too big is split.** When a slice would take more than about ten task cards, the lead agent recommends splitting it, before Approve if it can tell by then. The owner decides.

Five and ten are starting points, not measured limits. Change them when [the numbers](#what-to-add-later-and-when) say so.

### The slice map

The slice map is the table of slices in the project brief. Its rows are in build order.

- **A slice's number is its ID, not its place in the order.** A new slice takes the next number that was never used, wherever its row goes. A skipped slice keeps its number, and a number is never used again for another slice.
- **Needs** lists the numbers of the slices a slice depends on, or "none". In the bookshop, refunds need checkout, because there is nothing to refund until someone can pay. `frame` fills it in, and `shape` updates it when a slice is split or added.
- **Status** is one of five:

| Status | Means |
|---|---|
| Planned | Not started. |
| In progress | `shape` has started it, and it is not closed yet. |
| Done | The owner accepted it and it is closed. `close` writes "Done" on the slice branch, and it counts once the owner has merged the slice pull request, so that the base branch shows it. |
| Deferred | Put off. The row gives the date and the reason in one line. It goes back to "Planned" when the owner takes it up again. |
| Dropped | Will not be built. The row gives the date and the reason in one line. |

A slice that only answers questions has "(research)" after its topic. Only the owner defers or drops a slice; `shape` writes it on the map, on the branch of the slice it is starting. Until a slice's branch merges, the base branch still shows it as "Planned", so agents look at the open slice branches too. A slice is **open** from the moment `shape` marks it "In progress" on its own branch until the owner merges its slice pull request: until the base branch's slice map marks it "Done". A slice that `close` has marked "Done" on its branch, but whose pull request is not merged yet, is still open, and is not yet done for any slice that needs it. A slice that needs a deferred or dropped one cannot start as it stands, because what it needs is not done.

When `shape` picks a slice and something it needs is not done, it stops and offers the owner three choices, with a recommendation:

1. **Do the needed slice first.**
2. **Build the minimum part here.** This slice builds only as much of the needed slice as it depends on, and lists that part under "Owns" in its slice doc. It no longer waits for that slice, so the map's "Needs" changes to match. When the later slice arrives, it marks that part "Changed by", as for any other [change to an earlier slice](#keeping-slice-docs-current).
3. **Plan again.** Split or reorder the slices, and update the slice map.

When the slice it needs is itself [open](#open-slices-at-once), choice 2 does not apply: the part it would build is already owned by that slice.

### Open slices at once

`build` runs a slice's task cards one at a time, in order. Slices are different: more than one can be open at the same time, up to a limit that each project chooses for itself. A slice stays open until the owner merges its slice pull request.

**The limit** is the "Open slices" line of the project brief, and the brief is the only place that holds it. `frame` asks the owner "How many slices may be open at once?", and writes the answer: a whole number from 1, or "no limit", then any extra condition in the owner's words. A bookshop with a shop site and a separate stock system might have any one of these:

```text
Open slices: 1
Open slices: 3, at most one each for the shop site and the stock system
Open slices: no limit
```

With no such line, the limit is two.

**Choosing it.** There is a limit because the owner is the bottleneck, not the agents. Agents could build many slices at once, but each slice needs the owner's time at Approve and again at Accept. So each extra open slice costs two more checkpoints, and past what one person can give proper time to, finished work only waits.

- **2** suits most projects, so it is the default. While agents build one slice, the owner can approve or try the other.
- **1** suits an owner who is new to this way of working: there is one slice to follow at a time.
- **3 or more** fits when the parts are separate programs, so that their slices seldom own the same things, and the owner has time for the checkpoints.
- **"No limit"** leaves it to the owner to judge, each time a slice starts, whether they have time for one more.

**When a new slice is asked for,** `shape` reads the line on the base branch and counts the slices that are open:

| The line says | Open now | What `shape` does |
|---|---|---|
| A number | Fewer than the number: with 1, none; with 2, none or one; with 3, two or fewer | A new slice can start. If any slice is open, the owner chooses between carrying on with it and starting a new one beside it. |
| A number | As many as the number, or more | No new slice starts. `shape` says that the limit is reached, and offers two choices: carry on with an open slice, or change the limit. |
| "No limit" | Any number | A new slice can start. If any slice is open, the owner chooses, as in the first row. |

An extra condition is part of the limit: a new slice that would break it does not start, even when the number allows one more, or there is no number. `shape` says which open slice stands in the way, and the owner picks another slice, carries on with an open one, or changes the condition.

**Changing it.** The owner can change the line at any time, and only the owner changes it. They edit it in the brief on the base branch, or tell `shape`, which writes the new line on the branch of the slice it is starting. The base branch shows that line once the slice merges; until then, `shape` finds it on the open slice's branch, and asks the owner which line counts. If the project's `AGENTS.md` still has a fixed limit from an earlier version of Asmeant, `shape` offers to update that rule on the same branch. Lowering the number closes nothing: every open slice carries on, and no new slice starts until fewer are open than the limit.

**"No limit" removes only the count.** These checks stay at every number:

- **A new slice starts only when every slice it needs is "Done".** A slice that is still open is not done, so a slice that needs an open one waits for it.
- **No two open slices own anything in common.** "Owns" is known only once `shape` has drafted the new slice's doc, so `shape` compares it then, before Approve, with the "Owns" list of every open slice. Changing the same line of an earlier slice doc counts as owning something in common too. If the new slice shares anything with an open one, `shape` tells the owner what both slices own, and the owner chooses: wait for that slice's pull request to merge, or change the new slice's scope so that it shares nothing. An [amendment](#amending-a-slice-after-approve) that adds to a slice's "Owns" is checked against every other open slice in the same way.
- **Each open slice has its own working folder.** `shape` makes it beside the project's main checkout, named after that folder and the slice's number as its branch writes it, such as `../bookshop-02` for `slice/02-checkout`, so that the owner can find a slice's folder from its number alone and start a new session there. Lead agents working at the same time never share a checkout: each works in its own worktree or clone, so that switching branches for one slice cannot overwrite another's work. Each skill asks which slice to work on when more than one is open and the owner has not said.
- **Numbers are shared.** A new rule, decision record or slice takes the next number not used on the base branch or on any open slice's branch, so no two slices take the same one.

**The slice map is edited on every open slice's branch.** Each slice marks itself on the brief's slice map on its own branch, so a slice that closes after another one meets that one's changes. `close` merges the base branch into the slice branch before anything else, and resolves the slice map: every other slice's row from the base branch, this slice's row from this branch. Then it runs the verify command, and only then tidies the docs and opens the slice pull request.

### Seeing what is open

Opening a project cold, the base branch does not say what is in progress: "In progress" is written on each slice's own branch, and the base branch shows a slice only once it is "Done". Every skill that needs the open slices finds them by one rule: a slice is **open** when its `slice/*` branch marks it "In progress" or "Done" and the base branch's slice map does not yet mark it "Done". The skills read the base branch's map, not git's record of merged branches, which a squash merge leaves wrong.

`asmeant-status` applies that rule for the owner, and reads nothing but git, the slice issues and the pull requests, so it needs no tool of the project's own. It starts with what is **waiting on the owner**: a draft ready for Approve, a slice ready for Accept, a pull request ready to merge, or a question on a slice issue with no answer yet. Then, for each slice, it gives:

- its state: open, or **left behind**, when the base branch marks it "Done" but its branch is still there;
- its step, worked out from the slice doc and the slice issue: shaping, approved, building with how many task cards are ticked, built, waiting for Accept, rejected (waiting for plan, being rebuilt, or waiting for prove), accepted, or waiting for the owner to merge, and for a research slice, researching or answered;
- its slice issue, its branch, and the folder on this machine where that branch is checked out, from `git worktree list`, or "none";
- and the same branch-and-folder view for `task/*`, `fix/*`, `try/*` and `asmeant/setup` branches.

It warns where the branches, the slice map and the slice issues disagree: an open slice issue with no branch, a slice left behind, a merged task-card branch or fix branch still there, more slices open than the "Open slices" line allows, or a worktree whose folder is gone. It changes nothing: each warning names the skill or step that tidies it. So that a leftover branch always means unfinished work, every slice, task-card and fix branch is deleted, local and pushed, once its work has merged: `build` deletes a task-card branch, `close` a slice branch and its worktree, and `fix` a fix branch.

### Branches and merges

- Each slice has its own branch, made from the base branch named in `asmeant.json`. It is named `slice/` and then its number and topic, like its slice doc: `slice/02-checkout`. `close` deletes it, local and pushed, once the owner has merged it.
- Each task card has its own branch, named `task/`, then the slice, then the task card: `task/02-checkout/02-stock-hold`. It becomes one pull request into the slice branch. The lead agent merges it once the checks pass and the fresh reviewer approves, then deletes it. A [spike](#research)'s branch is the exception: it is never merged, and is deleted once its answer is recorded.
- `setup` and `frame` work on one branch, `asmeant/setup`, made from the base branch. The owner merges it after approving the brief at Frame, so no slice starts before then. If `frame` runs again later, when real users come, it makes `asmeant/setup` again from the base branch if the branch was deleted, and the owner merges it once they have seen the new launch gate.
- Each fix outside a slice has its own branch, made from the base branch and named `fix/` and then its topic: `fix/stock-label-at-zero`. It becomes one pull request into the base branch, and is deleted once the owner has merged it.
- Only the owner merges into the base branch: a slice branch only after Accept, `asmeant/setup` only after Frame or after seeing the new launch gate, and a fix branch once its review has passed.
- **Deleting a merged branch.** First check that neither the local branch nor its pushed copy has a commit that the merged pull request lacks: after a fetch, `git log {head}..{branch}` and `git log {head}..origin/{branch}` both print nothing, where `{head}` is the pull request's head commit. If either has one, ask the owner. After a squash merge, git may refuse a plain delete; force it only after that check. If the pushed copy is already gone, for example because GitHub deleted it on merge, skip that part.
- Agents may push `asmeant/setup`, slice branches, task-card branches and fix branches, so that pull requests can be opened from them. They never push to the base branch. A project's own rules can be stricter.

### Configuration

A project lives in one repository; a project split across several repositories is not covered yet.

`asmeant.json` holds what differs between projects:
- the base branch and the command that verifies the build;
- the path patterns that count as Core;
- where the project brief, decision records, slice docs, research notes, task cards and launch gate live. The defaults are `docs/project.md`, `docs/decisions/`, `docs/slices/`, `docs/research/`, `tasks/` with one folder per open slice, and `docs/launch-gate.md`. The launch gate file exists only for a project with real users;
- which paths agents may not edit, and which commands need the owner's say-so;
- the project's own review and coding rules, under `reviewRules`, if it has any. See [reviews](#reviews);
- the models subagents run on, under `models`, if the owner wants to choose them. See [models for subagents](#models-for-subagents).

Only the verify command and the Core paths are required. On a new project, `setup` writes each as the words `set later by asmeant-frame`, and `frame` replaces them with real values. The schema accepts those words; `plan` does not, and stops until they are replaced.

In Claude Code, the plugin's guard hook asks the owner before an edit to a protected path or a gated command, so the owner decides in the permission prompt. With other tools, agents follow them as written rules.

The guard hook is a safety net against mistakes, not a security boundary. A gated command is matched by how it starts, so the same command written another way, or run from a script, gets past it. The hook sees only the edit and write tools, so a shell command can still write a protected path without asking. Pushing a setup, slice, task-card or fix branch is not gated, because agents may push those; the gated commands that `setup` recommends stop only pushes to the base branch and force pushes. What keeps the base branch safe is branch protection on GitHub, so that nothing reaches it without a pull request. `setup` asks the owner to turn it on. GitHub Free has no branch protection on private repositories: there, only the guard hook and the written rules keep agents off the base branch, so the owner checks what agents push.

### Models for subagents

The lead agent starts other agents: executors, reviewers and researchers. `models` in `asmeant.json` lets the owner choose the model each of them runs on, for each agent tool the project is worked on with. It is optional. A project worked on in both Claude Code and Codex might have:

```json
{
  "models": {
    "claude-code": { "executor": "sonnet", "strongExecutor": "opus", "reviewer": "opus" },
    "codex": { "executor": "the-name-of-a-model" }
  }
}
```

| Role | What it runs |
|---|---|
| `executor` | Task cards and fixes marked standard, which is most of them |
| `strongExecutor` | Task cards and fixes marked strong. See [standard and strong](#standard-and-strong) |
| `reviewer` | Every fresh review |
| `researcher` | One research question each |

- **How it is read.** The lead agent finds the entry for the tool it is running in, then the role. If either is missing, it starts the subagent without naming a model. In Claude Code and Codex, the subagent then runs on the session's model, unless the owner has set another default in the tool.
- **Names.** Use a name the tool accepts when it starts a subagent. In Claude Code, that is a short name such as `opus`, `sonnet` or `haiku`, which moves to newer versions by itself. A name with a version in it has to be changed by hand when that version is retired.
- **A name the tool refuses.** The lead agent starts the subagent without naming a model, tells the owner, and carries on.
- **What the owner says in the session** comes before this setting.

Two agents are left out on purpose. The lead agent is the session the owner opens, so the owner chooses its model in the tool: nothing written in a file can change the model of a session that is already running. A task-card writer always runs on the session's model, because a weak task card leads to weak code.

### ID schemes

Rules and decisions are numbered, so that tests, docs and later slices can cite them. An **ID scheme** is how a project numbers them.

- **A new project uses the defaults:** R1, R2… for always-true rules, across the whole project; D1, D2… for the decisions in a slice doc, starting again at D1 in each slice; and 001, 002… for decision records.
- **An existing project keeps the numbering it already has**, so that its tests and docs stay right. `frame` records it on the "ID scheme" line of the project brief, for example "rules are INV-1, INV-2…; decision records are ADR-NNN". A bookshop whose tests already say "INV-2: a book's stock count is never below zero" keeps those names, and its next new rule takes the next free INV number.
- **Anything the project does not number keeps its default.** In that example, a slice's decisions are still D1, D2….

The brief is the one place that says which scheme a project uses; `asmeant.json` has no setting for it. A brief with no "ID scheme" line uses the defaults. Every skill and template follows the brief: where one says R1, D1, D# or 001, as this page does, read the project's own numbering if it has one.

## Checkpoints

There are three. Everything between them is agent work.

At any checkpoint, the owner may ask "why?" about any technical choice. The agent answers in plain words, with the trade-off: what was gained, what was given up, and what else was possible. This holds whether [Learning](#learning) is on or off.

### Frame (checkpoint 0)

Once per project. The owner reads the project brief and approves it, or says what to change. No slice starts before this. When `frame` runs again because real users are coming, that is not a second Frame checkpoint: the owner only confirms the answer and merges the new launch gate.

### Approve (checkpoint 1)

At the start of each slice, before any code. It takes the owner about 15 to 30 minutes, and longer with [Learning](#learning) on.

1. Before reading the agent's draft, the owner writes two or three cases of their own. Writing first keeps the draft from steering them.
2. The agent drafts the behaviour sheet:
   - **Expected outcomes**, in plain words. "A customer who orders the last copy gets it; the next customer sees 'out of stock'."
   - **Decisions only the owner can make**, usually three to seven, each with a recommended answer. "Can a customer reserve a book that is out of stock?"
   - **Must never happen.** "Two customers both pay for the last copy." Each way someone could abuse the slice is a row here too: "A customer opens someone else's order by changing the number in the address."
3. The agent drafts the contract alongside the behaviour sheet, and a fresh reviewer checks one against the other: every expected outcome has a way to happen, nothing in the contract allows what the sheet forbids, and the Security part leaves out no operation and no likely abuse. Any mismatch is fixed before the owner sees them.
4. The owner sees the contract as a plain summary of what users can do: "A customer can add books to a basket, change quantities and pay. Staff can mark an order as sent and issue a refund."
5. The owner approves the behaviour sheet and the contract's summary, or changes them. They approve behaviour, not technical detail. With Learning on, they also choose one of the slice's options. The owner's answers and the result go in the slice doc, and `plan` copies the result to the slice issue when it opens it.

The owner also sees the slice's research note, if it has one, and anything in the contract that still waits for a spike.

Every row of the approved behaviour sheet becomes a scenario check in some task card, so it is tested before the slice is offered for Accept.

### Accept (checkpoint 2)

At the end of each slice. It takes the owner about 30 to 60 minutes, and longer with Learning on.

The agent posts the acceptance pack on the slice issue:
- **Amendments:** every change the owner approved since Approve. See [amending a slice](#amending-a-slice-after-approve).
- **Scenario report:** every scenario, with the expected outcome beside what actually happened.
- **Security review:** what the review of the whole slice found, and what was done about each finding.
- **Hands-on demo:** the slice running locally with realistic sample data, and steps the owner can follow. The owner goes beyond them: they change quantities, empty the stock and try to break it.
- **Exercises,** with [Learning](#learning) on: a small change or two to make and test.
- **Remaining risks:** a link to the slice doc's list of what is still unproven, at the commit `prove` ran on.

The owner then accepts or rejects. A rejection records its reasons on the slice issue. The lead agent plans new task cards for them, builds them, and runs `prove` again. A [research slice](#research) has no task cards: it goes back to `shape`. On Accept, `close` runs.

### Amending a slice after Approve

What the owner approved is not changed quietly. When `plan`, `build` or `prove` finds that the approved behaviour sheet or contract has to change, the lead agent hands it back to the owner on the slice issue, with a recommended change. If the owner approves it, that is an **amendment**:

1. The change is recorded as a new decision in the slice doc, with the next number.
2. The behaviour sheet and the contract are changed to match. A changed row keeps its ID, a new row takes the next one, and a row that no longer applies is marked "Dropped, D#", so its ID is never used again.
3. The slice doc gets a line under "Approved:", one for each amendment: "Amended: {date}, D#, {the change in one line}".
4. Any line of an earlier slice doc that it alters is marked "Changed by slice NN, D#".
5. A fresh reviewer checks only the changed rows against the contract.
6. `plan` rewrites or adds task cards.

The acceptance pack lists every amendment, so at Accept the owner judges the slice against the amended sheet, not the first one.

## Learning

Trying a slice shows the owner what it does. It does not show why it was built that way, or what was given up. Learning is an optional path for an owner who wants to understand what was built, not accept it blind.

The project brief says "Learning: on" or "Learning: off". `frame` asks, and recommends on. A brief with no such line counts as off. At Approve, the owner can turn it on or off for that one slice, and the slice doc records it. A [research slice](#research) has nothing built to explain, so it skips this path.

With Learning on, the owner gets three things:

- **Options, before Approve.** The slice doc gives two or three real ways to build the slice, each one able to meet the whole behaviour sheet. For each: how it works in plain words, what it costs, how complex it is, how fast it is, what could go wrong, and what it locks the project into. It ends with a recommendation. The owner chooses at Approve, and the choice becomes one of the slice's decisions, or a decision record if later slices must follow it.
- **How it works, at `prove`.** The slice doc explains how a request or action flows through the system; the key parts, named by route, type and the tests named after a rule; what was hard, and how it was solved; which trade-offs were really made, and where the build departed from the chosen option; what breaks first under load or growth; and what to look at again later. The doc's "Last verified" date covers this section too.
- **Exercises, in the acceptance pack.** One or two small changes the owner can make and test, to see how the code works. In the bookshop: "Make 'Only N left' start at three copies, run the tests, and see which one notices." They are done on a branch of their own, such as `try/02-checkout`, which is never merged, and nothing from them is kept after `close`.

With Learning off, none of these is written, and nothing else about the loop changes.

## Task cards

A task card is one unit of agent work.

- **Self-contained.** An executor can follow it without reading anything else, apart from the files it names. It states the goal, the part of the contract it builds, the files to touch, the rules it must keep (by number), its accept checks, and the Core protections that apply.
- **Small.** About 400 changed lines, tests included and generated files left out. Past about 600, split it into two task cards.
- **One of four kinds.** Most are a *build*: they make part of the contract. A *bug fix* puts right code that breaks what a doc says. A *refactor* changes how code is laid out and not what it does. A *spike* answers one question with code that is thrown away, so most of the rules below do not apply to it: see [research](#research).
- **Standard or strong.** Its "Executor" line says which kind of executor builds it: see [standard and strong](#standard-and-strong).
- **Bug fixes start with a failing test.** A bug fix starts with a failing test that shows the bug; the fix doesn't edit that test.
- **On its own branch.** The executor first checks that it is on the task card's branch, and stops if it is not.
- **Done means its checks pass.** A task card's accept checks include its scenarios, and they pass before the pull request is opened, not after the slice is merged. Each scenario check's expected result names the tests it runs, or how many, so a run that matches no test counts as a failure, not a pass.
- **One pull request.** Each task card becomes one pull request into the slice branch. It is done when that pull request merges.
- **Tracked on the slice issue.** The issue's checklist shows which task cards are merged. Agents may tick and edit it without asking.
- **A file, not an issue.** Task cards live as files in the slice's task-card folder, because executors read them inside their worktrees, and a long task card can outgrow a tracker's size limit for an issue's text.
- **Deleted at close.** When the slice closes, its task-card folder is deleted. The slice doc links to the folder at its last commit. That commit outlives the slice branch: the base branch's history keeps it after a merge commit, and GitHub keeps it with the slice pull request after a squash merge.

### Standard and strong

Most task cards are **standard**: the task card says exactly what to build, and its checks show whether it is right, so a cheaper model can build it. A **strong** task card needs judgment that no check can settle, so it goes to a stronger model. Two examples:

- the first screen of its kind, with no design to copy. The screens after it reuse its parts, so they are standard;
- a change whose parts depend on each other so closely that it cannot be split into simpler task cards.

`plan` decides this before anything is built, and writes the reason on the task card. First it makes the task card as exact as it can: a picture to match, or sizes, spacing, wording and states that are written down, leave less to judge. Touching Core is not a reason on its own, because the [Core protections](#core-protections) and the fresh review are there for that.

The models for both are in `asmeant.json`: see [models for subagents](#models-for-subagents).

## Work outside the slice

An agent building a slice often finds something wrong elsewhere. One rule keeps the slice the size the owner approved: **a change the slice needs goes through the slice, with the owner's approval; a change it does not need stays out.**

### A problem found along the way

An executor that finds a problem outside its task card does not fix it. It reports it, or hands back if the problem blocks its work. The lead agent sorts the problem into one of three kinds and asks the owner on the slice issue, with a recommendation:

| Kind | This slice needs the change | This slice does not need it |
|---|---|---|
| **A bug in earlier work:** the code contradicts a slice doc, the project brief or a decision | `plan` adds a bug fix task card to this slice, starting with a failing test. A bug in code this slice built always belongs here | `fix`, later or alongside |
| **A change to how earlier work behaves** | [Amend this slice](#amending-a-slice-after-approve) | A new slice on the slice map. It is never slipped into this one |
| **A refactor:** better code, same behaviour | A refactor task card in this slice | `fix`, later |

Something put off for later goes in this slice's remaining risks, so that it is not lost.

### The fix path

`fix` makes one change outside any slice. The change is one of two kinds:

- **A bug fix.** The code contradicts a slice doc, the project brief or a decision. In the bookshop, a slice doc says a book with no copies shows "Out of stock", and the page for one book says "Only 0 left". It starts with a failing test that shows the bug, and the fix does not edit that test.
- **A refactor that keeps behaviour the same.** Every existing test still passes, unedited.

The owner already approved what the software should do, so there is no checkpoint. But the work is as careful as in a slice:

- It has its own `fix/` branch, and its pull request description stands in for a task card.
- A fresh reviewer checks it in [two passes](#two-passes-for-each-task-card). Notes that are not fixed are listed in the pull request, since there is no open slice doc to list them in.
- If it touches a Core path, it carries the [Core protections](#core-protections).
- The pull request goes to the base branch, and the owner merges it.
- It changes no slice doc, except to fix the path of a file that moved.
- A note that must be dealt with before launch goes on the [launch gate](#launch-gate), or, with "Real users: no", into the brief's launch gate seed. While `frame`'s pull request that switches to real users is open, `fix` waits for it.

A change that grows past about 600 lines, or that would change behaviour, is not a fix. It stops, and goes through an open slice as an amendment, or onto the slice map as a new slice.

## Core protections

**Core** is the part of a project where a mistake does the most harm. In the bookshop it is taking payment, counting stock and deciding which staff can issue refunds. Each project names its Core as path patterns in `asmeant.json`. A task card that touches those paths is a Core task card.

A Core task card carries every one of these **Core protections** that applies, and so does a fix outside a slice. Any it skips is named, with the reason, in the remaining risks.

1. **Constraints** in the database or type system that make the invalid state impossible. For example, a stock count column that cannot go below zero.
2. **Race tests** that run competing actions at once, with data chosen so that a broken rule gives a different result. For example, two orders for the last copy.
3. **Property tests** that check the rule over many generated inputs, not a few chosen ones.
4. **Mutation proof:** break the rule on purpose, and show that the key tests fail.
5. **A fresh technical review** by an agent that did not write the code. Every task card gets one, as pass 2 of its [review](#two-passes-for-each-task-card). On a Core task card, the reviewer also tries to find a way to break each rule the task card keeps, and checks that the other protections would catch it.

Each slice also keeps a **remaining-risks list** in its slice doc, which the acceptance pack links to.

Before launch, and before real money flows, an **outside human reviews** the payment, stock and permission code. It is the first line of the [launch gate](#launch-gate), which a project has once it is for real users, so it cannot be forgotten.

These protections replace line-by-line reading by the owner. A demo shows the owner what the software does. The protections show that the risky rules hold when nobody is watching.

## Reviews

An agent that reviews its own work repeats its own misunderstanding. So every review is done by a fresh reviewer:

| When | What is reviewed |
|---|---|
| Before Approve | The contract, with its Security part, against the behaviour sheet, and the slice doc against any research notes. For a research slice, the questions, and later the answers and their sources |
| When a slice is amended | Only the changed rows, against the contract |
| After `plan` writes the task cards | Whether each task card can be followed on its own, and whether together they cover every behaviour-sheet row |
| Before the pull request of a task card or a fix merges | The work, in two passes |
| In `prove`, before Accept | The security of the whole slice |

### Two passes for each task card

A fix outside a slice gets the same two passes, with its pull request description in place of a task card. The reviewer's report has one heading for each pass.

- **Pass 1: the task card.** Does the work do what the task card asks, and only that?
- **Pass 2: code and security.** Is the code sound and safe? The reviewer checks it against the project's own rules, listed under `reviewRules` in `asmeant.json`. With no `reviewRules`, it uses the [default checklist](../templates/review-checklist.md). If the project's rules say nothing about security, the security half of the default checklist still applies.

The passes are separate because they fail in different ways. Code can do everything its task card says and still let a stranger read every order.

Each finding is one of two kinds:

- **Blocking:** a security hole, a wrong result or a broken rule. It is fixed, and the work reviewed again, before the pull request merges.
- **Note:** anything else worth changing. It is fixed, or listed in the slice doc's remaining risks. For a fix, the list is in its pull request.

No finding is dropped silently. The report goes in the pull request, with what was done about each one.

### The whole slice

Some holes appear only when task cards are put together: one adds a page that lists orders, another adds a link that anyone can open. So `prove` has a fresh reviewer check the security of the whole slice, over everything that changed between the base branch and the slice branch.

A blocking finding becomes a new task card, as a failed scenario does, unless the owner chooses to leave it. Anything not fixed becomes a remaining risk. One that must be dealt with before launch is marked "before launch", or "before real users" if the brief says "Real users: no". `close` adds it to the launch gate, if the project has one. The findings go in the acceptance pack, so the owner sees them at Accept.

### The contract's Security part

Security is cheapest to settle before there is code. So the technical part of every contract has a Security part. For each operation, meaning each route, command or job someone can set off, it says:

- who may call it;
- what data it reads and writes;
- how someone could abuse it.

Each abuse case becomes a "must never happen" row on the behaviour sheet, so it gets a scenario check like any other row. In the bookshop, "anyone can open an order by guessing its number" becomes "a customer never sees another customer's order". If the owner decides at Approve to leave one open for now, it goes in the remaining risks instead, with that decision's number.

## Docs by lifetime

Every doc has a lifetime, and the rules follow from it.

| Lifetime | What | Rule |
|---|---|---|
| **Durable** | The project brief, decision records, slice docs, `AGENTS.md` | Updated in the same pull request as the code they describe. A decision record is never edited once accepted, except to mark it replaced: a new record replaces it and names the one it replaces. Each slice doc carries a "Last verified" line, which reads "not yet, slice open" until `close` stamps it with a date. |
| **Dated record** | Research notes | True on the date they carry, and never updated after the checkpoint they were written for. What they decided lives in slice decisions and decision records, which are kept current. If a question comes up again, a new note answers it and names the old one. |
| **Source of detail** | Types, schemas, API snapshots, and tests named after the rule they check | Docs point to them rather than repeat them, so the two cannot drift apart. |
| **In flight** | Task cards, and the `overview.md` that lists them | Exist only while their slice is open. |
| **Gone** | A finished slice's task cards | Deleted at close. The slice doc links to their last commit, which outlives the slice branch: see [task cards](#task-cards). |

### Keeping slice docs current

A slice doc stays true after its slice closes, because later slices mark what they change.

- Near its top, each slice doc lists what the slice **owns**: the screens, routes, data and rules (by number) it made or defines. A search for a route or a rule number finds the doc that owns it.
- `shape` reads every slice doc whose "Owns" list overlaps the new slice's contract or rules.
- When the new slice changes one of their decisions or contract lines, or a line of "How it works", the new slice's pull request marks the old line "Changed by slice NN, D#", naming the new slice and the decision that changed it. It does not rewrite the old line. A decision that has a decision record also gets a new record that replaces it.
- `close` updates "Last verified" on every slice doc the slice touched.
- A refactor that keeps behaviour the same does not edit slice docs: they describe behaviour and the contract, not how the code is laid out. The one exception is a file path a slice doc names. A refactor that moves that file fixes the path, and changes nothing else in the doc. To keep this rare, slice docs name routes, types and tests named after their rule, rather than file paths.

### The slice issue

The slice issue is a GitHub issue, not a file in the repo. It holds the task-card checklist, both checkpoint results, and links to the slice doc, the slice branch and the acceptance pack. The slice's decisions and remaining risks live only in the slice doc, so there is one copy to keep current. When the owner answers a question on the issue, the lead agent records the answer as a decision in the slice doc.

Task-card pull requests refer to the slice issue, and the slice pull request closes it. Agents may create, comment on and edit it without asking each time. One issue per slice is enough: no labels, estimates or extra boards are needed.

## Launch gate

**Launch** is the day the project first reaches real users. Making the code public, as open source, is not a launch: nobody relies on it yet.

The launch gate is one checklist of everything that must be done before launch. Only a project with real users has one. `frame` asks the owner "Is this for real users, or just for you to try out?", and writes the answer on the brief's "Real users" line. A brief with no such line counts as yes, so a project framed before the line existed keeps its gate.

- **Yes:** `frame` creates the launch gate, with the outside review of Core as its first line, and adds the items from the brief's launch gate seed. `close` adds every "before launch" item a slice turns up, and `fix` adds any that a fix turns up.
- **No:** there is no launch gate file. Anything that would have gone on it is marked "before real users" and stays where it was found: in the brief's launch gate seed, or in a slice doc's remaining risks. A fix has no slice doc, so what it turns up goes in the brief's launch gate seed.
- **No, then yes:** when the owner wants real users, they run `frame` again. It switches only when nothing is open: no slice, counting one that is closed but not yet merged, and no fix pull request. Otherwise it names what to finish or merge first, and stops. This happens at most once in a project, so waiting costs little. Then `frame` changes the line to yes and opens its pull request at once, as a draft until the gate is on it, and `close` and `fix` wait while it is open. It creates the launch gate with the outside review of Core first, and copies onto it every item marked "before real users" in the brief and the slice docs on the base branch, which holds them all, since nothing was open. A slice that starts while the pull request is open adds its own items when it closes: `close` merges the base branch in first, so it sees the new line.
- **Yes, then no:** once a project has a launch gate, it keeps it. `frame` does not turn the answer back to no.

`setup` does not create the launch gate, because it runs before `frame` asks the question. One skill, `frame`, creates the gate, whether at Frame or when real users come later.

- Each line links to the doc that set it, which stays the source of its detail.
- The outside human review of Core is always on it.
- In the bookshop, other lines might be "a rate limit in front of the checkout" or "a lawyer has checked the returns policy".

The project launches only when every line is done.

## Stop and hand back

An agent that keeps going on a guess does more harm than one that stops. An agent stops and hands back when:

- a business decision is needed that the project brief and the behaviour sheet do not answer;
- the task card or contract is silent or wrong on something the work depends on;
- the work would change the approved contract;
- the work would break a numbered rule or a "must never happen" item;
- a task card turns out larger than about 600 lines, or needs files it does not name;
- a check fails, and fixing it would change the approved behaviour;
- the same check still fails after two honest attempts;
- a Core task card cannot carry a protection that applies;
- it finds a problem outside its task card that blocks the work. One that does not block it is reported, not fixed: see [work outside the slice](#work-outside-the-slice);
- the next step needs a protected path, a command that needs the owner's say-so, or anything that cannot be undone, such as pushing to the base branch or publishing.

Who hands back to whom:
- An executor hands back to the lead agent.
- The lead agent hands back to the owner, on the slice issue, when the question is one only the owner can answer.

A task card that stays stuck goes back to `asmeant-plan`, to be rewritten or split. It is not handed to a bigger model to push through. `plan` may mark the rewritten task card [strong](#standard-and-strong), but only when the work itself needs judgment, never just because the first try failed.

A hand-back says what was done, what is blocked and why, and the question, with a recommended answer. The agent leaves the branch clean, with all work committed or none, so the next agent can pick it up.

## What to add later, and when

Asmeant starts small on purpose. Add something only when a measurement shows it is needed.

**Measure from the first slice:**
- the owner's minutes at each checkpoint;
- tokens spent per accepted behaviour;
- handwritten lines per pull request;
- misunderstandings caught at Approve or Accept;
- blocking findings caught by pass 2, and by the security review of the whole slice;
- rework after Accept.

**Trim when the steps are ceremony.** Two results mean the checkpoints cost more than they catch:
- they take the owner more than about an hour and a half per slice, leaving out the time spent on [Learning](#learning);
- the owner never changes a behaviour sheet, and the demos never find a problem.

**Add when the numbers ask for it:**

| Addition | Add it when | How |
|---|---|---|
| A code search or code graph tool | A breakdown of token use shows that finding code is a large share | Try it on about five fixed tasks, with and without it. Keep it only if complex tasks use at least 20% fewer input tokens with no loss of correctness. Never make a build or CI depend on it, and keep its index outside the repo. |
| A doc search tool | Reading docs still costs a lot after finished task cards are deleted | The same with-and-without trial. |
| A different build tool | Building, not deciding, is still the costly part after a few slices | A sandboxed trial on similar work, scored on fixes needed and owner time. |
| One issue per task card | The owner wants to follow single task cards in the tracker | Add them under the slice issue, which stays the place for decisions and checkpoints. |
