// Tests for scripts/check-private.mjs. Every term here is invented, and every
// email uses example.com or the GitHub noreply domain.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { makeMatcher, parseTerms } from './check-private.mjs';

const SCRIPT = fileURLToPath(new URL('./check-private.mjs', import.meta.url));

describe('parseTerms', () => {
  it('skips comment lines and blank lines, and trims each term', () => {
    const text = '# invented terms\n\nzorblat\n   \n  # indented comment\n  Quimbly Flex  \r\n';
    assert.deepEqual(parseTerms(text), ['zorblat', 'Quimbly Flex']);
  });
});

describe('makeMatcher', () => {
  it('matches a term that starts and ends with a letter or digit as a whole word only', () => {
    const match = makeMatcher(['zorblat']);
    assert.deepEqual(match('the zorblat team'), ['zorblat']);
    assert.deepEqual(match('zorblat-dev and zorblat.example.com'), ['zorblat']);
    assert.deepEqual(match('zorblats'), []);
    assert.deepEqual(match('unzorblat'), []);
    assert.deepEqual(match('zorblat2'), []);
  });

  it('does not match a short term inside a longer word', () => {
    const match = makeMatcher(['cat']);
    assert.deepEqual(match('concatenate the files'), []);
    assert.deepEqual(match('the cat sat'), ['cat']);
  });

  it('ignores case', () => {
    const match = makeMatcher(['Zorblat', 'quimbly flex']);
    assert.deepEqual(match('ZORBLAT'), ['Zorblat']);
    assert.deepEqual(match('the Quimbly Flex shop'), ['quimbly flex']);
  });

  it('matches a term that starts or ends with another character as a plain substring', () => {
    const match = makeMatcher(['@example.com', 'zorb-']);
    assert.deepEqual(match('mail reader@example.com today'), ['@example.com']);
    assert.deepEqual(match('xzorb-y'), ['zorb-']);
    assert.deepEqual(match('reader@example.org'), []);
  });

  it('matches an entry wrapped in *…* as a substring anywhere, ignoring case', () => {
    const match = makeMatcher(['*zorblat*']);
    assert.deepEqual(match('zorblatConfig'), ['*zorblat*']);
    assert.deepEqual(match('myZorblat'), ['*zorblat*']);
    assert.deepEqual(match('ZORBLATAPI'), ['*zorblat*']);
    assert.deepEqual(match('zorbla'), []);
  });

  it('still matches a plain entry as whole words only', () => {
    const match = makeMatcher(['zorblat']);
    assert.deepEqual(match('zorblatConfig'), []);
    assert.deepEqual(match('zorblat-dev'), ['zorblat']);
  });

  it('treats characters in a term literally', () => {
    const match = makeMatcher(['z.b']);
    assert.deepEqual(match('see z.b here'), ['z.b']);
    assert.deepEqual(match('zxb'), []);
  });

  it('reports every term found in a line', () => {
    const match = makeMatcher(['zorblat', 'quimbly', 'absent']);
    assert.deepEqual(match('quimbly met zorblat'), ['zorblat', 'quimbly']);
  });
});

describe('check-private on a throwaway git repo', () => {
  const NOREPLY = 'Tester <tester@users.noreply.github.com>';
  let temp;
  let repo;
  let listFile;
  let env;

  const git = (...args) =>
    execFileSync('git', args, { cwd: repo, env, encoding: 'utf8', stdio: 'pipe' });

  const commitFile = (name, content, message, author = NOREPLY) => {
    writeFileSync(path.join(repo, name), content);
    git('add', name);
    git('commit', '-q', '--author', author, '-m', message);
  };

  const check = (extraEnv = {}) => {
    const result = spawnSync(process.execPath, [SCRIPT], {
      cwd: repo,
      env: { ...env, ...extraEnv },
      encoding: 'utf8',
    });
    return { code: result.status, out: result.stdout + result.stderr };
  };

  before(() => {
    temp = mkdtempSync(path.join(os.tmpdir(), 'check-private-test-'));
    repo = path.join(temp, 'repo');
    listFile = path.join(temp, 'terms.txt');
    writeFileSync(listFile, '# invented terms for tests\n\nzorblat\nquimbly flex\n');

    // Keep the user's own git settings and environment out of the test.
    const emptyGlobal = path.join(temp, 'empty.gitconfig');
    writeFileSync(emptyGlobal, '');
    env = { ...process.env, GIT_CONFIG_GLOBAL: emptyGlobal, GIT_CONFIG_NOSYSTEM: '1' };
    for (const key of Object.keys(env)) {
      if (key === 'ASMEANT_PRIVATE_TERMS' || /^GIT_(AUTHOR|COMMITTER)_/.test(key)) delete env[key];
    }

    execFileSync('git', ['init', '-q', '-b', 'main', repo], { env });
    git('config', 'user.name', 'Tester');
    git('config', 'user.email', 'tester@users.noreply.github.com');
    git('config', 'commit.gpgsign', 'false');
    git('config', 'asmeant.privateTerms', listFile);
    commitFile('README.md', '# A bookshop\n\nSells books.\n', 'Add readme');
  });

  after(() => {
    rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
  });

  it('passes on a clean repo', () => {
    const { code, out } = check();
    assert.equal(code, 0, out);
    assert.match(out, /clean/);
  });

  it('fails with a clear message when no list path is set', () => {
    git('config', '--unset', 'asmeant.privateTerms');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /git config asmeant\.privateTerms/);
      assert.match(out, /ASMEANT_PRIVATE_TERMS/);
    } finally {
      git('config', 'asmeant.privateTerms', listFile);
    }
  });

  it('reads the list path from ASMEANT_PRIVATE_TERMS when git config has none', () => {
    git('config', '--unset', 'asmeant.privateTerms');
    try {
      const { code, out } = check({ ASMEANT_PRIVATE_TERMS: listFile });
      assert.equal(code, 0, out);
    } finally {
      git('config', 'asmeant.privateTerms', listFile);
    }
  });

  it('fails when the list file is missing', () => {
    git('config', 'asmeant.privateTerms', path.join(temp, 'no-such-list.txt'));
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /not found/);
    } finally {
      git('config', 'asmeant.privateTerms', listFile);
    }
  });

  it('fails on an author email that is not a noreply address, without printing it', () => {
    commitFile('shelf.md', 'Fiction\n', 'Add shelf', 'Someone <someone@example.com>');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /author email is not a users\.noreply\.github\.com address/);
      assert.doesNotMatch(out, /someone@example\.com/);
    } finally {
      git('reset', '-q', '--hard', 'HEAD~1');
    }
    assert.equal(check().code, 0);
  });

  it('fails on a term in a commit message', () => {
    commitFile('shelf.md', 'Poetry\n', 'Add shelf for Zorblat');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /message line 1: term "zorblat"/);
    } finally {
      git('reset', '-q', '--hard', 'HEAD~1');
    }
  });

  it('fails on a term in a branch name', () => {
    git('branch', 'try-zorblat');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /ref refs\/heads\/try-zorblat: term "zorblat"/);
    } finally {
      git('branch', '-q', '-D', 'try-zorblat');
    }
  });

  it('fails on a term in a tracked file, naming the file and line but not the line text', () => {
    writeFileSync(path.join(repo, 'draft.md'), 'Opening hours\nsecret zorblat plan\n');
    git('add', 'draft.md');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /draft\.md:2: term "zorblat"/);
      assert.doesNotMatch(out, /secret|plan/);
    } finally {
      git('rm', '-q', '--cached', 'draft.md');
      unlinkSync(path.join(repo, 'draft.md'));
    }
  });

  it('still fails after a committed term is deleted in a later commit', () => {
    commitFile('notes.md', 'Stock count\nThe Quimbly Flex supplier\n', 'Add notes');
    git('rm', '-q', 'notes.md');
    git('commit', '-q', '-m', 'Remove notes');
    assert.equal(git('ls-files').includes('notes.md'), false);

    const { code, out } = check();
    assert.equal(code, 1);
    assert.match(out, /notes\.md:2 \(added line\): term "quimbly flex"/);
    assert.match(out, /notes\.md:2 \(removed line\): term "quimbly flex"/);
    assert.doesNotMatch(out, /supplier/);
  });
});
