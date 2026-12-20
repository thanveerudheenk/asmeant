# Asmeant in Codex

Codex reads Agent Skills, so the eight Asmeant skills work there as they are: `$asmeant-setup`, `$asmeant-frame`, `$asmeant-shape`, `$asmeant-plan`, `$asmeant-build`, `$asmeant-prove`, `$asmeant-close` and `$asmeant-fix`. What Codex does not get is the Claude Code plugin's guard hook. This page covers installing the skills, the `AGENTS.md` section, and what replaces the hook.

## Install the whole set, not single skills

Each skill links to the method, the templates and the schema with relative paths, such as `../../method/asmeant.md`. A skill folder copied on its own loses those links. So install four folders from this repository together, side by side: `skills/`, `method/`, `templates/` and `schema/`.

Codex looks for skills in a `.agents/skills/` folder, in the project or in your home folder. Copy the four folders into the `.agents/` folder above it, so the links still resolve:

```text
.agents/
├── skills/      asmeant-setup, asmeant-frame … asmeant-close, asmeant-fix
├── method/
├── templates/
└── schema/
```

**In one project** (recommended): copy them into the project's `.agents/` folder and commit them, so every agent working in the project uses the same version of Asmeant.

**For every project**: copy them into `.agents/` in your home folder instead.

Get a copy of this repository with `git clone https://github.com/thanveerudheenk/asmeant`. Then, with the project as the current folder:

```sh
# macOS, Linux, or Git Bash on Windows
mkdir -p .agents
cp -R <path-to-asmeant>/skills <path-to-asmeant>/method <path-to-asmeant>/templates <path-to-asmeant>/schema .agents/
```

```powershell
# PowerShell
New-Item -ItemType Directory -Force .agents | Out-Null
Copy-Item -Recurse <path-to-asmeant>\skills, <path-to-asmeant>\method, <path-to-asmeant>\templates, <path-to-asmeant>\schema .agents\
```

Before you copy, look in `.agents/skills/` for folders that already have these names. A copy would overwrite them. To update Asmeant later, replace the four folders with newer copies.

Restart Codex if the skills do not show up. Type `$` or run `/skills` to see them.

## Skills that share a name

Codex calls a skill by its bare name. If two skills have the same name, Codex shows both and does not choose between them by any rule. When we tried it, the model picked the skill nearer the current folder. That is why every Asmeant skill starts with `asmeant-`: a project's own skill called `plan` or `build` cannot run in place of `$asmeant-plan` or `$asmeant-build`.

Two copies of Asmeant can still clash, for example one in the project's `.agents/` folder and an older one in your home folder. Run `/skills` to check for duplicates. To turn one off, add an entry to `~/.codex/config.toml`:

```toml
[[skills.config]]
path = "/path/to/the/other/asmeant-plan/SKILL.md"
enabled = false
```

`$asmeant-setup`, `$asmeant-frame`, `$asmeant-build`, `$asmeant-close` and `$asmeant-fix` run only when you ask for them by name. Their `agents/openai.yaml` turns off implicit use, because they write project-wide files, merge pull requests, or open one into the base branch.

## The AGENTS.md section

Run `$asmeant-setup` in the project. Among other things, it writes the Asmeant section into the project's `AGENTS.md`, between the `<!-- asmeant:start -->` and `<!-- asmeant:end -->` markers, from [the template](../templates/agents-md-section.md). Codex reads `AGENTS.md` from the project root down to the current folder, so every Codex session in the project sees the rules.

## No guard hook: the rules are followed as written

The guard hook is part of the Claude Code plugin, and it does not run in Codex. In Codex, `protectedPaths` and `gatedCommands` in `asmeant.json` are rules the agent follows as written, from the `AGENTS.md` section. Nothing asks the owner before a protected edit or a gated command.

Codex has hooks of its own, but they cannot yet ask the user, only block, so the guard is not ported to them.

Even in Claude Code the hook is only a safety net ([configuration](../method/asmeant.md#configuration)). In Codex, branch protection on the base branch is the only thing that stops a push to it, so turn it on. `$asmeant-setup` asks you to. GitHub Free has no branch protection on private repositories, so on a free private repository nothing stops a push to the base branch except the written rules: check what agents push.
