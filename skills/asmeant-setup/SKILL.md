---
name: asmeant-setup
description: Prepares a repository for the Asmeant method. Writes asmeant.json, the docs folders and the Asmeant section of AGENTS.md, then offers asmeant-frame. Use once per project, when the owner wants to start using Asmeant, or to add what an earlier setup left out. Not for starting a slice; use asmeant-shape for that.
---

# asmeant-setup

Prepares a project for Asmeant. The method explains each part: [the loop](../../method/asmeant.md#the-loop) and [configuration](../../method/asmeant.md#configuration). Links in this file are relative to it.

**Never overwrite, replace or delete an existing file without asking the owner first.** Show what would change, and wait for a yes.

## Steps

1. **Look at the repo.** Find:
   - the default branch;
   - how the project builds, lints and tests: package scripts, a Makefile, CI workflows, the README;
   - code where a mistake does the most harm: payments, stock, permissions, personal data, migrations;
   - which of `asmeant.json`, `AGENTS.md`, `CLAUDE.md` and the docs folders already exist;
   - whether the repo is on GitHub, and whether you can create issues and pull requests there, for example with `gh auth status`.

   If `asmeant.json` exists, read it, and do only the steps whose result is missing.

2. **Make the setup branch.** Create `asmeant/setup` from the default branch, or switch to it if it already exists. Do everything below on it. See [branches and merges](../../method/asmeant.md#branches-and-merges).

3. **Ask for the verify command.** One question, with a recommended answer and where it came from, such as "Recommended: `npm run verify`, from `package.json`." The command builds the project, runs every check and test, and exits 0 only when all pass. If no single command does that yet, recommend one that chains the ones you found. For a new project with no code yet, do not ask: the command depends on the tools to build with, which `asmeant-frame` decides. Tell the owner you will write `set later by asmeant-frame`, and that frame sets it.

4. **Ask for the Core paths.** One question, with a recommended list of glob patterns and a reason for each. See [Core protections](../../method/asmeant.md#core-protections). For a new project with no code yet, do not ask: Core depends on the rules and the tools, which `asmeant-frame` decides. Tell the owner you will write `set later by asmeant-frame`, and that frame sets it.

5. **Write `asmeant.json`**, following [the schema](../../schema/asmeant.schema.json):
   - `baseBranch`: the default branch you found;
   - `verifyCommand` and `corePaths`: the owner's answers, or, on a new project with no code yet, the exact words `set later by asmeant-frame` for each;
   - `protectedPaths`: recommend `asmeant.json` and the CI workflow folder, if there is one;
   - `gatedCommands`: recommend pushing to the base branch, force pushes, and any publish or deploy command you found. Do not gate pushes to setup, slice, task-card or fix branches: agents may push those;
   - `reviewRules`: if the project already has its own review or coding rules, such as a `CONTRIBUTING.md`, recommend listing those files. Otherwise leave it out: reviews then use [the default checklist](../../templates/review-checklist.md);
   - leave `paths` out, so the defaults apply, unless the owner wants other places;
   - leave `models` out, and do not ask about it: subagents then run on the session's model. Tell the owner in one line that they can choose [models for subagents](../../method/asmeant.md#models-for-subagents) there at any time.

   Show the whole file, and write it only after the owner says yes.

6. **Make the folders** that `paths` names (by default `docs/decisions/`, `docs/slices/` and `tasks/`), each with an empty `.gitkeep` so git keeps it. Do not create the launch gate: only a project with real users has one, and `asmeant-frame` asks about that and creates it. See [launch gate](../../method/asmeant.md#launch-gate).

7. **Add the AGENTS.md section** from [the template](../../templates/agents-md-section.md). Fill in `{base branch}`, change the paths under "Where things live" if `paths` changes them, and keep the `<!-- asmeant:start -->` and `<!-- asmeant:end -->` markers.
   - No `AGENTS.md`: create it with the section.
   - `AGENTS.md` has both markers: show the difference, ask, then replace only the markers and what is between them.
   - `AGENTS.md` has no markers: ask, then add the section at the end.
   - `AGENTS.md` already tells agents to use one company's models for subagents, such as "Sonnet for executors": agents from other companies read this file too, and cannot follow that. Ask whether to move those choices to `models` in `asmeant.json`, and show both changes. A line about the lead agent's own model has no effect in any file, so recommend deleting it.
   - No `CLAUDE.md`, or one that does not mention `AGENTS.md`, and the owner uses Claude Code: ask whether to add the line `@AGENTS.md` to it, so Claude Code reads it too.

8. **Ask the owner to turn on branch protection** for the base branch on GitHub: require a pull request before merging, and block force pushes. Say why in one sentence: the guard hook is a safety net, not a security boundary ([configuration](../../method/asmeant.md#configuration)). The owner does this; do not change repository settings yourself. If the repo is not on GitHub yet, ask them to do it as soon as it is.
   - If the repo is private on GitHub Free, branch protection is not available. Tell the owner that the guard hook (in Claude Code) and the written rules in `AGENTS.md` are then the only things that keep agents off the base branch, and both can be got round by mistake. Recommend keeping `git push` to the base branch, and force pushes, in `gatedCommands`, and checking what agents push. Making the repository public, or a paid plan, makes branch protection available. Then carry on: setup does not stop for this.

9. **Commit and hand over.** Commit everything on `asmeant/setup`, and list the files created or changed. Do not merge the branch: `frame` commits on it too, and the owner merges it after approving the brief at Frame. Never push to the base branch. If the repo is not on GitHub yet, or you could not create issues and pull requests there, tell the owner that `asmeant-plan`, `asmeant-build`, `asmeant-prove`, `asmeant-close` and `asmeant-fix` need it, so it must be ready before the first slice is planned. Then offer to run `asmeant-frame`.

## Stop and ask

- The owner says no to changing a file: leave it, and say what is missing because of it.
- The project has code but no way to build or test it, and the owner cannot name a verify command: stop, because `verifyCommand` is required.
- An existing `asmeant.json` does not match the schema: show the problems, and ask before fixing them.
