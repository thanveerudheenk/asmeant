#!/usr/bin/env node
// Fails if any term from a private list appears anywhere a public repo would ship it:
// tracked files, every commit's full patch, commit messages, author and committer
// names and emails, and branch names. Also fails if a commit uses an email that is
// not a GitHub noreply address.
//
// The list lives outside the repo. Point at it with
//   git config asmeant.privateTerms <path>
// or the ASMEANT_PRIVATE_TERMS environment variable.
//
// List format: one entry per line; lines starting with `#` are comments; blank lines
// are skipped. Matching ignores case. An entry that starts and ends with a letter or
// digit matches whole words only. An entry wrapped in `*…*` matches the text between
// the asterisks anywhere, even inside a longer word. Any other entry matches as a
// plain substring.
//
// Reports where each match is and which term matched, never the rest of the line.
// Uses only Node's built-in modules.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const NOREPLY_SUFFIX = '@users.noreply.github.com';
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

/** Reads the list: one entry per line, `#` starts a comment line, blank lines skipped. */
export function parseTerms(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * How a list entry matches, always ignoring case:
 * - wrapped in `*…*`, such as `*name*`: the text between the asterisks matches as a
 *   substring anywhere, so it is caught inside longer words like `nameConfig`;
 * - starting and ending with a letter or digit: whole words only, so `name` catches
 *   `name-dev` but not `nameConfig`;
 * - anything else: a plain substring, asterisks and all.
 */
export function termPattern(term) {
  if (term.length > 2 && term.startsWith('*') && term.endsWith('*')) {
    return new RegExp(escapeRegExp(term.slice(1, -1)), 'iu');
  }
  const body = escapeRegExp(term);
  const wholeWord =
    LETTER_OR_DIGIT.test(term.at(0) ?? '') && LETTER_OR_DIGIT.test(term.at(-1) ?? '');
  const source = wholeWord ? `(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])` : body;
  return new RegExp(source, 'iu');
}

/** Returns a function that lists the terms found in one line of text. */
export function makeMatcher(terms) {
  const patterns = terms.map((term) => ({ term, pattern: termPattern(term) }));
  return (line) => patterns.filter(({ pattern }) => pattern.test(line)).map(({ term }) => term);
}

function git(cwd, args) {
  return execFileSync(
    'git',
    ['-c', 'core.quotepath=off', '-c', 'i18n.logOutputEncoding=UTF-8', ...args],
    { cwd, encoding: 'utf8', maxBuffer: 1024 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] },
  );
}

function gitOptional(cwd, args) {
  try {
    return git(cwd, args).trim();
  } catch {
    return '';
  }
}

/** Finds the list path: git config first, then the environment variable. */
export function findListPath(root, env = process.env) {
  const fromConfig = gitOptional(root, ['config', '--get', 'asmeant.privateTerms']);
  const chosen = fromConfig || (env.ASMEANT_PRIVATE_TERMS ?? '').trim();
  return chosen ? path.resolve(root, chosen) : '';
}

/** Scans the repo at `root` and returns a list of findings, each one line of text. */
export function scanRepo(root, terms) {
  const match = makeMatcher(terms);
  const findings = new Set();
  const report = (where, line) => {
    for (const term of match(line)) findings.add(`${where}: term "${term}"`);
  };

  // Tracked files: their paths and their contents as they are now.
  const tracked = git(root, ['ls-files', '-z']).split('\0').filter(Boolean);
  for (const file of tracked) {
    report(`${file} (file path)`, file);
    const full = path.join(root, file);
    if (!existsSync(full) || !statSync(full).isFile()) continue;
    readFileSync(full, 'utf8')
      .split(/\r?\n/)
      .forEach((line, i) => report(`${file}:${i + 1}`, line));
  }

  // Branch and other ref names, including a branch with no commits yet.
  const refs = git(root, ['for-each-ref', '--format=%(refname)']).split('\n').filter(Boolean);
  const current = gitOptional(root, ['symbolic-ref', '-q', 'HEAD']);
  if (current) refs.push(current);
  for (const ref of new Set(refs)) report(`ref ${ref}`, ref);

  // Commit messages, names and emails.
  const meta = git(root, ['log', '--all', '-z', '--format=%H%x1f%an%x1f%ae%x1f%cn%x1f%ce%x1f%B']);
  let commits = 0;
  for (const record of meta.split('\0')) {
    if (!record.trim()) continue;
    commits += 1;
    const [hash, authorName, authorEmail, committerName, committerEmail, message = ''] =
      record.split('\x1f');
    const id = `commit ${hash.trim().slice(0, 10)}`;
    report(`${id} author name`, authorName);
    report(`${id} author email`, authorEmail);
    report(`${id} committer name`, committerName);
    report(`${id} committer email`, committerEmail);
    message.split(/\r?\n/).forEach((line, i) => report(`${id} message line ${i + 1}`, line));
    for (const [role, email] of [['author', authorEmail], ['committer', committerEmail]]) {
      if (!email.toLowerCase().endsWith(NOREPLY_SUFFIX)) {
        findings.add(`${id}: ${role} email is not a ${NOREPLY_SUFFIX.slice(1)} address`);
      }
    }
  }

  // The full patch of every commit, merges included (diffed against each parent).
  if (commits > 0) {
    const patches = git(root, [
      'log', '--all', '-p', '--no-color', '--no-ext-diff', '--no-textconv',
      '--diff-merges=separate', '--format=%x01%H',
    ]);
    scanPatches(patches, report);
  }

  return { findings: [...findings], files: tracked.length, commits };
}

function scanPatches(text, report) {
  let id = '';
  let oldPath = '';
  let newPath = '';
  let oldLine = 0;
  let newLine = 0;
  let oldLeft = 0;
  let newLeft = 0;

  for (const line of text.split('\n')) {
    if (line.startsWith('\x01')) {
      id = `commit ${line.slice(1, 11)}`;
      oldLeft = newLeft = 0;
      continue;
    }
    if (oldLeft > 0 || newLeft > 0) {
      const kind = line[0];
      const body = line.slice(1);
      if (kind === '+') {
        report(`${id} ${newPath}:${newLine} (added line)`, body);
        newLine += 1;
        newLeft -= 1;
        continue;
      }
      if (kind === '-') {
        report(`${id} ${oldPath}:${oldLine} (removed line)`, body);
        oldLine += 1;
        oldLeft -= 1;
        continue;
      }
      if (kind === ' ' || line === '') {
        report(`${id} ${newPath}:${newLine} (context line)`, body);
        oldLine += 1;
        newLine += 1;
        oldLeft -= 1;
        newLeft -= 1;
        continue;
      }
      if (kind === '\\') continue; // "No newline at end of file"
      oldLeft = newLeft = 0;
    }

    const hunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (hunk) {
      oldLine = Number(hunk[1]);
      oldLeft = hunk[2] === undefined ? 1 : Number(hunk[2]);
      newLine = Number(hunk[3]);
      newLeft = hunk[4] === undefined ? 1 : Number(hunk[4]);
      report(`${id} ${newPath} (hunk header)`, line);
      continue;
    }
    if (line.startsWith('diff --git ')) {
      oldPath = newPath = line.slice('diff --git '.length);
    } else if (line.startsWith('--- ') && line !== '--- /dev/null') {
      oldPath = line.slice(4).replace(/^a\//, '');
    } else if (line.startsWith('+++ ')) {
      newPath = line === '+++ /dev/null' ? oldPath : line.slice(4).replace(/^b\//, '');
    }
    report(`${id} (patch header)`, line);
  }
}

function fail(message) {
  console.error(`check-private: ${message}`);
  process.exit(1);
}

function main() {
  let root;
  try {
    root = git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();
  } catch {
    fail('not inside a git repository.');
  }

  const listPath = findListPath(root);
  if (!listPath) {
    fail(
      'no private-term list is set. Point at it with\n' +
        '  git config asmeant.privateTerms <path-to-list>\n' +
        'or set the ASMEANT_PRIVATE_TERMS environment variable. Keep the list outside the repo.',
    );
  }
  if (!existsSync(listPath) || !statSync(listPath).isFile()) {
    fail('the private-term list file was not found at the configured path.');
  }

  const terms = parseTerms(readFileSync(listPath, 'utf8'));
  if (terms.length === 0) fail('the private-term list has no terms.');

  const { findings, files, commits } = scanRepo(root, terms);
  if (findings.length > 0) {
    console.error(`check-private: ${findings.length} problem(s) found:`);
    for (const finding of findings) console.error(`  ${finding}`);
    process.exit(1);
  }
  console.log(
    `check-private: clean (${terms.length} terms, ${files} tracked files, ${commits} commits).`,
  );
}

function isMain() {
  if (!process.argv[1]) return false;
  try {
    const self = realpathSync(fileURLToPath(import.meta.url));
    const invoked = realpathSync(path.resolve(process.argv[1]));
    return process.platform === 'win32'
      ? self.toLowerCase() === invoked.toLowerCase()
      : self === invoked;
  } catch {
    return false;
  }
}

if (isMain()) main();
