# Working on Asmeant

These rules are for any AI agent, or person, changing this repo. Asmeant is a public workflow for building software with AI agents. This repo holds the method, its skills and templates, and a Claude Code plugin that wraps them.

## Words

- Write plain words and short sentences. Explain a term the first time a page uses it, or link to `method/glossary.md`.
- Use the terms in `method/glossary.md` as they are written there.
- Say "task card", never "card" on its own.

## Examples and content

- Every example uses the made-up bookshop: a small shop that sells books, counts its stock and takes payment. For instance, "a book is never sold when its stock count is zero".
- Never use names, data, text, examples or history from a real project, company or person.
- Images show only the made-up bookshop. Never add a screenshot of a real project.
- Write every file fresh. Do not paste text from other sources. If something is adapted from an openly licensed source, credit it in `THIRD_PARTY_NOTICES.md`, with its licence text, in the same commit. Keep `LICENSE` as the plain MIT text, so that GitHub recognises it.

## Keeping private terms out

The repo is public, and git keeps everything ever committed. A word committed and then deleted is still in the history that gets pushed.

- `scripts/check-private.mjs` checks the repo against a private-term list kept outside the repo. It scans every tracked file, the full patch of every commit, commit messages, author and committer names and emails, and branch names.
- Point the check at the list in your local git config, or with an environment variable:

  ```sh
  git config asmeant.privateTerms <path-to-your-list>
  # or
  export ASMEANT_PRIVATE_TERMS=<path-to-your-list>
  ```

- The list has one entry per line. Lines starting with `#` are comments, and blank lines are skipped. Matching ignores case:
  - an entry that starts and ends with a letter or digit, such as `zorblat`, matches whole words only. It catches `zorblat-dev` but not `zorblatConfig`;
  - an entry wrapped in asterisks, such as `*zorblat*`, matches anywhere, even inside a longer word: `zorblatConfig`, `myZorblat`, `ZORBLATAPI`;
  - any other entry, such as `@example.com`, matches as a plain substring.
- Never commit the list, its path, or any term from it. Not in files, tests, commit messages or branch names.
- Tests use invented terms only, such as "zorblat", and `example.com` for email addresses.
- If the check finds a term in a commit, stop and tell the owner before anything is pushed. A new commit that deletes the term does not fix it.
- Use plain tags only (`git tag <name>`), never annotated tags with a message. The check reads tag names but not tag messages.

## Before every commit

Stage new files first: the checks read tracked files only. Run all four, and commit only when all pass:

```sh
node --test
node scripts/check-private.mjs
node scripts/check-links.mjs
node -e "JSON.parse(require('node:fs').readFileSync('schema/asmeant.schema.json', 'utf8'))"
```

## Commit identity

- Commit only with a GitHub noreply address, the kind that ends in `@users.noreply.github.com`. Never commit with any other email.
- Check `git config user.email` before the first commit in a clone. The check fails on any commit whose author or committer email is not a noreply address.

## Pre-push hook

`.githooks/pre-push` runs the private-term check before every push. Turn it on in your own clone:

```sh
git config core.hooksPath .githooks
```

## Code

- Scripts use only Node's built-in modules, so there is nothing to install.
- Tests use `node:test` and sit next to the code they test, named `*.test.mjs`.

## Publishing

Do not add a remote, push, or publish anything without the owner's go-ahead.
