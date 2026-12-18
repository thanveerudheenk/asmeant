---
name: asmeant-setup
description: Prepares a repository for the Asmeant method. Writes asmeant.json, the docs folders, the Asmeant section of AGENTS.md and the launch gate, then offers asmeant-frame. Use once per project, when the owner wants to start using Asmeant, or to add what an earlier setup left out. Not for starting a slice; use asmeant-shape for that.
---

# asmeant-setup

Prepares a project for Asmeant. The method explains each part: [the loop](../../method/asmeant.md#the-loop) and [configuration](../../method/asmeant.md#configuration). Links in this file are relative to it.

**Never overwrite, replace or delete an existing file without asking the owner first.** Show what would change, and wait for a yes.

## Steps

1. **Look at the repo.** Find:
   - the default branch;
   - how the project builds, lints and tests: package scripts, a Makefile, CI workflows, the README;
   - code where a mistake does the most harm: payments, stock, permissions, personal data, migrations;
   - which of `asmeant.json`, `AGENTS.md`, `CLAUDE.md`, the docs folders and the launch gate already exist.

   If `asmeant.json` exists, read it, and do only the steps whose result is missing.

2. **Make the setup branch.** Create `asmeant/setup` from the default branch, or switch to it if it already exists. Do everything below on it. See [branches and merges](../../method/asmeant.md#branches-and-merges).

3. **Ask for the verify command.** One question, with a recommended answer and where it came from, such as "Recommended: `npm run verify`, from `package.json`." The command builds the project, runs every check and test, and exits 0 only when all pass. If no single command does that yet, recommend one that chains the ones you found. For a project with no code yet, recommend the command the project will use, such as `npm run verify`, and say that the first task card creates it.

4. **Ask for the Core paths.** One question, with a recommended list of glob patterns and a reason for each. See [Core protections](../../method/asmeant.md#core-protections). For a project with no code yet, recommend an empty list, to fill in once Core code exists.

5. **Write `asmeant.json`**, following [the schema](../../schema/asmeant.schema.json):
   - `baseBranch`: the default branch you found;
   - `verifyCommand` and `corePaths`: the owner's answers;
   - `protectedPaths`: recommend `asmeant.json` and the CI workflow folder, if there is one;
   - `gatedCommands`: recommend pushing to the base branch, force pushes, and any publish or deploy command you found;
   - leave `paths` out, so the defaults apply, unless the owner wants other places.

   Show the whole file, and write it only after the owner says yes.

6. **Make the folders** that `paths` names (by default `docs/decisions/`, `docs/slices/` and `tasks/`), each with an empty `.gitkeep` so git keeps it.

7. **Add the AGENTS.md section** from [the template](../../templates/agents-md-section.md). Fill in `{base branch}`, change the paths under "Where things live" if `paths` changes them, and keep the `<!-- asmeant:start -->` and `<!-- asmeant:end -->` markers.
   - No `AGENTS.md`: create it with the section.
   - `AGENTS.md` has both markers: show the difference, ask, then replace only the markers and what is between them.
   - `AGENTS.md` has no markers: ask, then add the section at the end.
   - No `CLAUDE.md`, or one that does not mention `AGENTS.md`, and the owner uses Claude Code: ask whether to add the line `@AGENTS.md` to it, so Claude Code reads it too.

8. **Create the launch gate** at `paths.launchGate` from [the template](../../templates/launch-gate.md). Fill in the project name, keep the first line (the outside review of Core), and delete the guidance and the example lines. If the file exists, leave it; if the outside review of Core is not on it, ask to add that line.

9. **Ask the owner to turn on branch protection** for the base branch on the code host: require a pull request before merging, and block force pushes. Say why in one sentence: the guard hook is a safety net, not a security boundary ([configuration](../../method/asmeant.md#configuration)). The owner does this; do not change repository settings yourself.

10. **Commit and hand over.** Commit everything on `asmeant/setup`, and list the files created or changed. Do not merge the branch: `frame` commits on it too, and the owner merges it after approving the brief at Frame. Never push to the base branch. Then offer to run `asmeant-frame`.

## Stop and ask

- The owner says no to changing a file: leave it, and say what is missing because of it.
- The project has code but no way to build or test it, and the owner cannot name a verify command: stop, because `verifyCommand` is required.
- An existing `asmeant.json` does not match the schema: show the problems, and ask before fixing them.
