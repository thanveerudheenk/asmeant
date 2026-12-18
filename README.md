# Asmeant

Asmeant is a workflow for building software with AI agents, where the owner signs off on what each feature should do before any code is written and tries it before it is accepted. It is plain Markdown and Agent Skills that any coding agent can follow, with a Claude Code plugin as one way to install it.

**Status: under construction.**

```text
setup → frame → ★ FRAME: owner approves the project brief
          │
          ▼
        shape → ★ APPROVE → plan → build (one task card at a time) → prove → ★ ACCEPT → close
          ▲                                                                                │
          └───────────────────────── next slice from the slice map ────────────────────────┘
```

## Install

### Claude Code

### Other agents

## The method

[The Asmeant method](method/asmeant.md) explains the whole workflow: principles, roles, the loop, the checkpoints, task cards, Core protections, docs by lifetime, the launch gate, and when to stop and hand back. The [glossary](method/glossary.md) defines its terms.

## Skills

Each skill is a folder with a `SKILL.md` in the Agent Skills format, and an `agents/openai.yaml` for Codex. The links inside a skill are relative, so keep the `skills/`, `method/`, `templates/` and `schema/` folders together.

- [setup](skills/setup/SKILL.md): prepares a project: `asmeant.json`, the docs folders, the `AGENTS.md` section and the launch gate.
- [frame](skills/frame/SKILL.md): interviews the owner and writes the project brief, the first decision records and the first launch gate items, up to the Frame checkpoint.
- [shape](skills/shape/SKILL.md): starts a slice: the owner's cases, the behaviour sheet, the contract and a fresh review, up to the Approve checkpoint.
- [plan](skills/plan/SKILL.md): writes the slice's task cards, has a fresh reviewer check them, and opens the slice issue.
- [build](skills/build/SKILL.md): works through the task cards one at a time: a fresh executor, a fresh review, then one pull request into the slice branch.
- [prove](skills/prove/SKILL.md): runs every scenario, prepares the hands-on demo and posts the acceptance pack, up to the Accept checkpoint.
- [close](skills/close/SKILL.md): after Accept, tidies the slice's docs and opens the slice pull request for the owner to merge.

## Templates

- [Project brief](templates/project.md): the whole project on one page: problem, users, scope, always-true rules, constraints, decisions, open questions, slice map and launch gate seed.
- [Decision record](templates/decision-record.md): one binding decision, with its context and consequences; once accepted, replaced rather than edited.
- [Slice doc](templates/slice.md): one slice's behaviour sheet, contract, decisions, task-card list and remaining risks.
- [Task card](templates/task-card.md): one unit of agent work, written for an executor that has seen nothing else.
- [Slice issue](templates/slice-issue.md): the GitHub issue body for a slice: decisions, checkpoints, task-card checklist and risks.
- [Acceptance pack](templates/acceptance-pack.md): what the owner gets at Accept: scenario report, hands-on demo and remaining risks.
- [Launch gate](templates/launch-gate.md): everything that must be done before going public, starting with an outside review of Core.
- [AGENTS.md section](templates/agents-md-section.md): the block `setup` adds to a project's `AGENTS.md`.
- [Config schema](schema/asmeant.schema.json): the JSON Schema for a project's `asmeant.json`.

## Example

## License
