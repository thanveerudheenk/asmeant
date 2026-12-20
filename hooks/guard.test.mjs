// Tests for hooks/guard.mjs.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  askOutput,
  commandParts,
  decide,
  globToRegExp,
  matchingGate,
  matchingGlob,
  relativeToProject,
} from './guard.mjs';

const SCRIPT = fileURLToPath(new URL('./guard.mjs', import.meta.url));
const matches = (glob, file) => globToRegExp(glob).test(file);

describe('globToRegExp', () => {
  it('matches a plain path only at the project root', () => {
    assert.ok(matches('asmeant.json', 'asmeant.json'));
    assert.ok(!matches('asmeant.json', 'docs/asmeant.json'));
    assert.ok(!matches('asmeant.json', 'asmeantXjson'), 'a dot matches only a dot');
  });

  it('lets * match within one folder name', () => {
    assert.ok(matches('src/*.ts', 'src/stock.ts'));
    assert.ok(!matches('src/*.ts', 'src/stock/hold.ts'));
    assert.ok(matches('docs/*', 'docs/project.md'));
  });

  it('lets ? match one character within a folder name', () => {
    assert.ok(matches('tasks/0?-*', 'tasks/02-checkout'));
    assert.ok(!matches('tasks/0?-*', 'tasks/002-checkout'));
    assert.ok(!matches('a?b', 'a/b'));
  });

  it('lets a trailing /** match the folder and everything below it', () => {
    assert.ok(matches('src/payments/**', 'src/payments'));
    assert.ok(matches('src/payments/**', 'src/payments/charge.ts'));
    assert.ok(matches('src/payments/**', 'src/payments/refunds/issue.ts'));
    assert.ok(!matches('src/payments/**', 'src/payments-old/charge.ts'));
  });

  it('lets **/ match any number of folders, including none', () => {
    assert.ok(matches('**/*.sql', 'schema.sql'));
    assert.ok(matches('**/*.sql', 'db/migrations/001-books.sql'));
    assert.ok(matches('db/**/seed.sql', 'db/seed.sql'));
    assert.ok(matches('db/**/seed.sql', 'db/a/b/seed.sql'));
    assert.ok(matches('**', 'anything/at/all.txt'));
  });

  it('ignores a leading ./ and treats backslashes as folder separators', () => {
    assert.ok(matches('./asmeant.json', 'asmeant.json'));
    assert.ok(matches('.github\\workflows\\**', '.github/workflows/ci.yml'));
  });

  it('escapes characters that mean something in a regular expression', () => {
    assert.ok(matches('docs/(old)+[v1].md', 'docs/(old)+[v1].md'));
    assert.ok(!matches('docs/(old)+[v1].md', 'docs/oldv.md'));
  });

  it('ignores case only when asked', () => {
    assert.ok(!globToRegExp('asmeant.json').test('ASMEANT.json'));
    assert.ok(globToRegExp('asmeant.json', { ignoreCase: true }).test('ASMEANT.json'));
  });
});

describe('matchingGlob', () => {
  it('returns the first pattern that matches, or null', () => {
    const patterns = ['.github/workflows/**', 'asmeant.json'];
    assert.equal(matchingGlob('asmeant.json', patterns), 'asmeant.json');
    assert.equal(matchingGlob('.github\\workflows\\ci.yml', patterns), '.github/workflows/**');
    assert.equal(matchingGlob('src/catalogue/list.ts', patterns), null);
  });
});

describe('relativeToProject', () => {
  it('gives a path inside the project with / separators', () => {
    assert.equal(relativeToProject('/shop', '/shop/docs/project.md', path.posix), 'docs/project.md');
    assert.equal(relativeToProject('C:\\shop', 'C:\\shop\\docs\\project.md', path.win32), 'docs/project.md');
  });

  it('ignores the case of a Windows drive and folders', () => {
    assert.equal(relativeToProject('c:\\Shop', 'C:\\shop\\asmeant.json', path.win32), 'asmeant.json');
  });

  it('returns null for a path outside the project', () => {
    assert.equal(relativeToProject('/shop', '/other/asmeant.json', path.posix), null);
    assert.equal(relativeToProject('/shop', '/shop', path.posix), null);
    assert.equal(relativeToProject('C:\\shop', 'D:\\shop\\asmeant.json', path.win32), null);
  });

  it('keeps a file whose name starts with two dots', () => {
    assert.equal(relativeToProject('/shop', '/shop/..notes', path.posix), '..notes');
  });
});

describe('commandParts', () => {
  it('splits on &&, ||, ;, | and new lines, and tidies spaces', () => {
    assert.deepEqual(commandParts('npm test && git  push origin main || echo no; ls | wc -l\nnpm publish'), [
      'npm test',
      'git push origin main',
      'echo no',
      'ls',
      'wc -l',
      'npm publish',
    ]);
  });
});

describe('matchingGate', () => {
  const gated = ['git push origin main', 'npm publish', 'git push --force'];

  it('matches a part that starts with an entry', () => {
    assert.deepEqual(matchingGate('git push origin main', gated), { part: 'git push origin main', entry: 'git push origin main' });
    assert.deepEqual(matchingGate('npm publish --access public', gated), { part: 'npm publish --access public', entry: 'npm publish' });
  });

  it('matches a gated command anywhere in a chain', () => {
    assert.equal(matchingGate('node --test && git push origin main', gated)?.entry, 'git push origin main');
    assert.equal(matchingGate('npm run build; npm publish', gated)?.entry, 'npm publish');
    assert.equal(matchingGate('false || git push --force origin slice/02-checkout', gated)?.entry, 'git push --force');
    assert.equal(matchingGate('echo done | npm publish', gated)?.entry, 'npm publish');
  });

  it('matches with extra spaces in the command or the entry', () => {
    assert.equal(matchingGate('git   push  origin main', gated)?.entry, 'git push origin main');
    assert.equal(matchingGate('npm publish', ['  npm   publish '])?.entry, 'npm publish');
  });

  it('does not match commands that only look alike', () => {
    assert.equal(matchingGate('git push origin slice/02-x', gated), null);
    assert.equal(matchingGate('git push origin task/02-checkout/01-basket', gated), null);
    assert.equal(matchingGate('git push origin asmeant/setup', gated), null);
    assert.equal(matchingGate('git push origin fix/stock-label-at-zero', gated), null);
    assert.equal(matchingGate('npm run publish-docs', gated), null);
    assert.equal(matchingGate('git status', gated), null);
    assert.equal(matchingGate('echo git push origin main', gated), null);
  });

  it('matches by prefix, so a longer branch name that starts with the entry asks too', () => {
    assert.equal(matchingGate('git push origin main-old', gated)?.entry, 'git push origin main');
  });

  // Known gaps. The guard matches by how a command starts, so these reach the
  // base branch without a question. The method says so ("Configuration" in
  // method/asmeant.md), and branch protection on the code host is what stops
  // them. If one of these starts to match, update the method and this list.
  describe('known gaps: the same command written another way is not caught', () => {
    for (const command of [
      'git push origin HEAD:main', // a refspec instead of the branch name
      'git push', // the upstream of the current branch is main
      'git push origin "main"', // quoted
      'git -C . push origin main', // an option before the subcommand
      'GIT_TRACE=1 git push origin main', // an environment variable first
      'sh -c "git push origin main"', // run through another shell
      '(git push origin main)', // a subshell
      'node scripts/release.mjs', // a script that pushes
      'gp origin main', // an alias
    ]) {
      it(`does not catch: ${command}`, () => {
        assert.equal(matchingGate(command, gated), null);
      });
    }

    it('does not catch a shell command that writes a protected file', () => {
      assert.equal(matchingGate('echo {} > asmeant.json', gated), null);
    });
  });
});

describe('decide and the hook process', () => {
  let project;
  let bare;
  let broken;
  let fresh;

  before(() => {
    const root = mkdtempSync(path.join(os.tmpdir(), 'asmeant-guard-'));
    project = path.join(root, 'shop');
    bare = path.join(root, 'bare');
    broken = path.join(root, 'broken');
    fresh = path.join(root, 'fresh');
    for (const dir of [project, bare, broken, fresh]) mkdirSync(dir);
    writeFileSync(
      path.join(project, 'asmeant.json'),
      JSON.stringify({
        verifyCommand: 'npm run verify',
        corePaths: ['src/payments/**'],
        protectedPaths: ['asmeant.json', '.github/workflows/**'],
        gatedCommands: ['git push origin main', 'npm publish'],
      }),
    );
    writeFileSync(path.join(broken, 'asmeant.json'), '{ "verifyCommand": "npm run verify", ');
    // What asmeant-setup writes on a new project, before asmeant-frame sets these two.
    writeFileSync(
      path.join(fresh, 'asmeant.json'),
      JSON.stringify({
        baseBranch: 'main',
        verifyCommand: 'set later by asmeant-frame',
        corePaths: 'set later by asmeant-frame',
        protectedPaths: ['asmeant.json'],
        gatedCommands: ['git push origin main'],
      }),
    );
  });

  after(() => rmSync(path.dirname(project), { recursive: true, force: true }));

  const run = (input, dir) =>
    spawnSync(process.execPath, [SCRIPT], {
      input: JSON.stringify(input),
      encoding: 'utf8',
      env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
    });

  const edit = (dir, file) => ({ hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: path.join(dir, file) } });
  const bash = (command) => ({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } });

  it('asks before an edit or write to a protected path, naming the rule', () => {
    const reason = decide(edit(project, 'asmeant.json'), project);
    assert.match(reason, /asmeant\.json matches "asmeant\.json" in protectedPaths/);
    assert.match(decide({ tool_name: 'Write', tool_input: { file_path: path.join(project, '.github', 'workflows', 'ci.yml') } }, project), /"\.github\/workflows\/\*\*"/);
    assert.match(decide({ tool_name: 'NotebookEdit', tool_input: { notebook_path: path.join(project, 'asmeant.json') } }, project), /protectedPaths/);
  });

  it('says nothing about other files, other tools or files outside the project', () => {
    assert.equal(decide(edit(project, 'src/payments/charge.ts'), project), null);
    assert.equal(decide({ tool_name: 'Read', tool_input: { file_path: path.join(project, 'asmeant.json') } }, project), null);
    assert.equal(decide(edit(bare, 'asmeant.json'), project), null);
  });

  it('asks before a gated command, naming the entry', () => {
    assert.match(decide(bash('node --test && git push origin main'), project), /"git push origin main" starts with "git push origin main" from gatedCommands/);
    assert.match(decide({ tool_name: 'PowerShell', tool_input: { command: 'npm publish; Get-Date' } }, project), /npm publish/);
    assert.equal(decide(bash('git push origin slice/02-x'), project), null);
  });

  it('says nothing at all when there is no asmeant.json', () => {
    assert.equal(decide(edit(bare, 'asmeant.json'), bare), null);
    assert.equal(decide(bash('git push origin main'), bare), null);
  });

  it('asks, and says the file does not parse, when asmeant.json is broken', () => {
    const reason = decide(bash('ls'), broken);
    assert.match(reason, /asmeant\.json does not parse as JSON/);
    assert.match(decide({ tool_name: 'Read', tool_input: {} }, broken) ?? 'silent', /silent/, 'tools it does not guard stay silent');
  });

  it('works as usual while verifyCommand and corePaths are set later, as on a new project', () => {
    assert.match(decide(edit(fresh, 'asmeant.json'), fresh), /protectedPaths/);
    assert.match(decide(bash('git push origin main'), fresh), /gatedCommands/);
    assert.equal(decide(edit(fresh, 'docs/project.md'), fresh), null);
    assert.equal(decide(bash('git push origin asmeant/setup'), fresh), null);
  });

  it('asks when protectedPaths or gatedCommands is not a list of strings', () => {
    writeFileSync(path.join(broken, 'asmeant.json'), JSON.stringify({ gatedCommands: 'npm publish' }));
    assert.match(decide(bash('ls'), broken), /gatedCommands is not a list of strings/);
    writeFileSync(path.join(broken, 'asmeant.json'), '{ "verifyCommand": "npm run verify", ');
  });

  it('prints an ask decision as the hook output, and exits 0', () => {
    const result = run(bash('npm publish'), project);
    assert.equal(result.status, 0);
    assert.deepEqual(JSON.parse(result.stdout), askOutput(decide(bash('npm publish'), project)));
    assert.equal(JSON.parse(result.stdout).hookSpecificOutput.permissionDecision, 'ask');
  });

  it('prints nothing and exits 0 when it has nothing to say', () => {
    for (const [input, dir] of [
      [bash('npm test'), project],
      [bash('git push origin main'), bare],
      [edit(project, 'README.md'), project],
    ]) {
      const result = run(input, dir);
      assert.equal(result.status, 0);
      assert.equal(result.stdout, '');
    }
  });

  it('prints nothing and exits 0 when its input is not JSON', () => {
    const result = spawnSync(process.execPath, [SCRIPT], { input: 'not json', encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.equal(result.stdout, '');
  });
});
