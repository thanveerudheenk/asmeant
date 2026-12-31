# Asmeant

Asmeant is a workflow for building software with AI agents, where the owner signs off on what each feature should do before any code is written and tries it before it is accepted. It is plain Markdown and Agent Skills that any coding agent can follow, with a Claude Code plugin as one way to install it.

```text
setup → frame → ★ FRAME: owner approves the project brief
          │
          ▼
        shape → ★ APPROVE → plan → build (one task card at a time) → prove → ★ ACCEPT → close
          ▲                                                                                │
          └───────────────────────── next slice from the slice map ────────────────────────┘

fix: a bug fix or refactor that no open slice needs → pull request → owner merges it
```

## Requirements

- **A git repository.** `asmeant-setup`, `asmeant-frame` and `asmeant-shape` need nothing more. `asmeant-status` reads the slice issues too when it can reach GitHub, and works from git alone when it cannot.
- **GitHub, from `asmeant-plan` on.** `asmeant-plan`, `asmeant-build`, `asmeant-prove` and `asmeant-close` keep each slice on a GitHub issue and move work through GitHub pull requests, and `asmeant-fix` opens one. The project must be a GitHub repository, and the agent must be able to create issues and pull requests in it, for example with the GitHub CLI (`gh`), signed in. There is no way to run these five skills without GitHub: each one stops if it cannot reach it.
- **Branch protection on the base branch, if your GitHub plan has it.** `asmeant-setup` asks you to turn it on, so nothing reaches the base branch without a pull request. GitHub Free has no branch protection on private repositories. On a free private repository, the guard hook (in Claude Code) and the written rules in `AGENTS.md` are all that keep agents off the base branch, and both are a safety net against mistakes, not a security boundary. Watch what agents push, or make the repository public or move to a paid plan to get branch protection.
- **An agent tool that reads Agent Skills**, such as Claude Code or Codex.
- **Node.js 22 or later**, for the guard hook and Asmeant's own checks, with nothing to install. Nothing they use is newer than Node.js 18.8, but 18 and 20 are past their end of life, and 22 is the oldest version they are tested on.

## Install

### Claude Code

In Claude Code, install the plugin from this repository in one line:

```text
/plugin install asmeant --marketplace thanveerudheenk/asmeant
```

Or add this repository as a plugin marketplace first, then install from it:

```text
/plugin marketplace add thanveerudheenk/asmeant
/plugin install asmeant@asmeant
```

Both do the same. The second works on versions of Claude Code that do not have the `--marketplace` option. To install from a local copy instead, give its path in place of `thanveerudheenk/asmeant`.

The skills appear as `/asmeant:asmeant-setup`, `/asmeant:asmeant-frame` and so on, and the guard hook turns on for any project that has an `asmeant.json`. Start in your project with `/asmeant:asmeant-setup`.

A project can also turn the plugin on for everyone who works in it, in its committed `.claude/settings.json`. `extraKnownMarketplaces` tells Claude Code where the Asmeant marketplace is, and `enabledPlugins` turns the plugin on. If the file already exists, add these two entries to what is there; do not replace the file.

```json
{
  "extraKnownMarketplaces": {
    "asmeant": {
      "source": { "source": "github", "repo": "thanveerudheenk/asmeant" }
    }
  },
  "enabledPlugins": {
    "asmeant@asmeant": true
  }
}
```

The entries apply only once each person trusts the project folder, and each person still installs the plugin once.

Claude Code may warn that the plugin's hook can approve or rewrite tool calls. Any hook of this kind could. [Asmeant's guard](hooks/guard.mjs) only ever asks: it stays silent, or it has Claude Code ask you before the call runs. It never approves, blocks or rewrites one.

### Codex

Copy the skills, with the method, templates and schema beside them, into the project's `.agents/` folder. [Asmeant in Codex](adapters/codex.md) has the steps, and what replaces the guard hook.

### Other agent tools

Any tool that reads Agent Skills can run the skills. [Adapters](adapters/README.md) says what a page for another tool needs to cover.

## Uninstall

Removing Asmeant has two parts: removing the tool from your agent, and removing Asmeant from a project. You can do one without the other.

### Remove the tool

**Claude Code.** Uninstall the plugin:

```text
/plugin uninstall asmeant@asmeant
```

Then, if you also want Claude Code to stop checking the Asmeant repository for updates, remove it as a marketplace:

```text
/plugin marketplace remove asmeant
```

**Keep the plugin, but turn it off in one project.** Add this to the project's `.claude/settings.json`. If the file already exists, add the `enabledPlugins` entry to what is there; do not replace the file.

```json
{
  "enabledPlugins": {
    "asmeant@asmeant": false
  }
}
```

The plugin stays on in your other projects. `.claude/settings.json` is usually committed, so this turns the plugin off for everyone who works in the project. To turn it off for yourself only, put the same entry in `.claude/settings.local.json` instead, which is meant to stay out of git.

**Codex.** See [Removing Asmeant](adapters/codex.md#removing-asmeant) in the Codex page.

### Remove Asmeant from a project

Removing the tool leaves the project's files as they are. To take Asmeant out of the project too, make a branch from the base branch, such as `chore/remove-asmeant`, make the changes below on it, and open one pull request that the owner merges. The [glossary](method/glossary.md) explains any term you do not know.

**1. Finish or abandon any open slice first.** A slice is one feature being built. The slice map in the project brief (`docs/project.md` by default) lists every slice with its status, and each slice in progress has a slice issue: the GitHub issue that tracks it. For each slice in progress, choose one:

- **Finish it:** take it through Accept and close as usual, and have the owner merge its pull request into the base branch.
- **Abandon it:** close its slice issue, mark it "Dropped" on the slice map with the date and a one-line reason, and delete its branches, on GitHub and in your local copy: the slice branch (`slice/…`) and its task branches (`task/…`). Deleting them throws away any work on them that has not been merged into the base branch, so save anything you want to keep first.

Then, for each open fix branch (`fix/…`), have the owner merge its pull request or close it, and delete the branch.

**2. Remove these**, in this order:

- **The task-card folder**, if it exists. It is `tasks/`, unless `paths.taskCards` in `asmeant.json` names another folder, so look before you delete `asmeant.json`. It only holds the task cards of open slices, so once step 1 is done nothing in it is needed.
- **The Asmeant section of `AGENTS.md`.** Delete everything from the line `<!-- asmeant:start -->` to the line `<!-- asmeant:end -->`, both marker lines included. Leave the rest of the file as it is.
- **The plugin entries in `.claude/settings.json`**, if the project added them to turn the plugin on for everyone: the `asmeant@asmeant` entry under `enabledPlugins`, and the `asmeant` entry under `extraKnownMarketplaces`. Leave the rest of the file as it is. If either key is left empty, you can remove the key too.
- **`asmeant.json`**, at the project root. The guard hook only acts in a project that has this file, so it goes silent at once on this branch, even while the plugin is still installed, and everywhere else once the pull request is merged.

Until `asmeant.json` is gone, the guard hook may have Claude Code ask you before one of these edits or commands, if it matches `protectedPaths` or `gatedCommands` in that file. That is expected: say yes. The hook only asks, and never blocks.

**3. Keep these:**

- **The project brief, decision records, slice docs, research notes and launch gate.** By default they are `docs/project.md`, `docs/decisions/`, `docs/slices/`, `docs/research/` and `docs/launch-gate.md`. They are the project's own docs: what each feature does, why each decision was made, and what must happen before launch. None of them needs Asmeant to stay useful. The only edit worth making, and it is optional, is to the lines that tell the reader to run an Asmeant skill, such as a note that `asmeant-close` keeps a file current: delete them or say who does it now. A project whose brief says "Real users: no" has no launch gate file, so there is nothing to keep for it.
- **The `@AGENTS.md` line in `CLAUDE.md`.** It makes Claude Code read `AGENTS.md`, which is still worth doing. Remove it only if setup added it (`git log -p -- CLAUDE.md` shows when it came in) and the owner no longer wants it.
- **Branch protection on the base branch.** It keeps every change going through a pull request, which is worth having without Asmeant.

Removing Asmeant costs no history: Asmeant keeps everything in plain files the project owns, and only the config, the `AGENTS.md` section, the task cards of open slices and, if the project added them, the plugin entries in `.claude/settings.json` belong to Asmeant itself.

## The method

[The Asmeant method](method/asmeant.md) explains the whole workflow: principles, roles, the loop, the checkpoints, learning, task cards, work outside the slice, Core protections, reviews, docs by lifetime, the launch gate, and when to stop and hand back. The [glossary](method/glossary.md) defines its terms.

## Skills

Each skill is a folder with a `SKILL.md` in the Agent Skills format, and an `agents/openai.yaml` for Codex. Each is named `asmeant-` and then its step, so it cannot be mixed up with another skill called `plan` or `build`. The links inside a skill are relative, so keep the `skills/`, `method/`, `templates/` and `schema/` folders together.

- [asmeant-setup](skills/asmeant-setup/SKILL.md): prepares a project: `asmeant.json`, the docs folders and the `AGENTS.md` section.
- [asmeant-frame](skills/asmeant-frame/SKILL.md): interviews the owner and writes the project brief, the first decision records and, for a project with real users, the launch gate, up to the Frame checkpoint.
- [asmeant-shape](skills/asmeant-shape/SKILL.md): starts a slice: the owner's cases, research if the slice needs it, the behaviour sheet, the contract and a fresh review, up to the Approve checkpoint.
- [asmeant-plan](skills/asmeant-plan/SKILL.md): writes the slice's task cards, has a fresh reviewer check them, and opens the slice issue.
- [asmeant-build](skills/asmeant-build/SKILL.md): works through the task cards one at a time: a fresh executor, a fresh review in two passes (the task card, then code and security), then one pull request into the slice branch.
- [asmeant-prove](skills/asmeant-prove/SKILL.md): runs every scenario, has the security of the whole slice reviewed, prepares the hands-on demo and posts the acceptance pack, up to the Accept checkpoint.
- [asmeant-close](skills/asmeant-close/SKILL.md): after Accept, tidies the slice's docs and opens the slice pull request for the owner to merge.
- [asmeant-status](skills/asmeant-status/SKILL.md): at any time, shows what is waiting on you, which slices are open, the step each one is at, its slice issue, its branch and the folder on this machine that has the branch checked out, and warns where they disagree. It changes nothing.
- [asmeant-fix](skills/asmeant-fix/SKILL.md): outside the loop, makes one bug fix or behaviour-preserving refactor that no open slice needs, and opens a pull request for the owner to merge.

## Choosing models

Subagents run on your session's model unless you choose otherwise. To build most task cards on a cheaper model, and the few that need more judgment on a stronger one, set `models` in `asmeant.json`, for each agent tool you use: see [models for subagents](method/asmeant.md#models-for-subagents).

## Templates

Three of these docs are close to ones you may already know by another name:

| Asmeant | Close to | Holds |
|---|---|---|
| Project brief | A short PRD plus a roadmap | Problem, users, scope, rules, constraints, slice map |
| Slice doc (behaviour sheet and contract) | A spec, `spec.md`, `requirements.md` | The exact behaviour of one slice |
| Task card | `tasks.md` | One unit of agent work |

A team that prefers other file names can change where the docs live under `paths` in `asmeant.json`, such as `PRD.md` for the brief or `specs/` for the slice docs. The brief's file name and the folders can change; the files inside the folders keep Asmeant's names, such as `02-checkout.md`.

- [Project brief](templates/project.md): the whole project on one page: problem, users, scope, always-true rules, constraints, decisions, open questions, slice map and launch gate seed.
- [Decision record](templates/decision-record.md): one binding decision, with its context and consequences; once accepted, replaced rather than edited.
- [Slice doc](templates/slice.md): one slice's behaviour sheet, contract, decisions, task-card list and remaining risks, and, with Learning on, its options and how it works.
- [Research note](templates/research-note.md): a dated record of what was looked up for a slice: the question, options, sources and a recommendation.
- [Task card](templates/task-card.md): one unit of agent work, written for an executor that has seen nothing else.
- [Slice issue](templates/slice-issue.md): the GitHub issue body for a slice: checkpoint results, task-card checklist and links.
- [Acceptance pack](templates/acceptance-pack.md): what the owner gets at Accept: scenario report, security review, hands-on demo and remaining risks.
- [Review checklist](templates/review-checklist.md): what to look for in code, in two halves, security and quality. Reviews use it unless the project names its own rules.
- [Launch gate](templates/launch-gate.md): everything that must be done before launch, the day the project first reaches real users, starting with an outside review of Core. Only a project with real users has one.
- [AGENTS.md section](templates/agents-md-section.md): the block `setup` adds to a project's `AGENTS.md`.
- [Config schema](schema/asmeant.schema.json): the JSON Schema for a project's `asmeant.json`.

## Example

[The bookshop example](examples/bookshop/README.md) shows what `asmeant-setup`, `asmeant-frame`, `asmeant-shape` and `asmeant-plan` write for a new project: the config, the `AGENTS.md` section, the project brief, decision records, a research note, the launch gate, the first slice doc, its task cards and its slice issue. A made-up owner answered from a script, which is in the same folder.

## License

MIT. See [LICENSE](LICENSE). The task card template is adapted from shadcn/improve, also under MIT: see [third-party notices](THIRD_PARTY_NOTICES.md).
