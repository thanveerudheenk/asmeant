// Tests for scripts/check-links.mjs.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { findLinks, githubSlug, headingAnchors } from './check-links.mjs';

const SCRIPT = fileURLToPath(new URL('./check-links.mjs', import.meta.url));

describe('githubSlug', () => {
  it('lower-cases, drops punctuation and turns each space into a hyphen', () => {
    assert.equal(githubSlug('What to add later, and when'), 'what-to-add-later-and-when');
    assert.equal(githubSlug('Approve (checkpoint 1)'), 'approve-checkpoint-1');
    assert.equal(githubSlug('Stop and hand back'), 'stop-and-hand-back');
    assert.equal(githubSlug('snake_case and kebab-case'), 'snake_case-and-kebab-case');
  });
});

describe('headingAnchors', () => {
  it('numbers repeated headings the way GitHub does', () => {
    const anchors = headingAnchors('# Shop\n## Steps\n## Steps\n### Steps\n');
    assert.deepEqual([...anchors], ['shop', 'steps', 'steps-1', 'steps-2']);
  });

  it('uses the rendered text of a heading', () => {
    const anchors = headingAnchors('## The `asmeant.json` file\n## **Bold** and [linked](x.md)\n');
    assert.deepEqual([...anchors], ['the-asmeantjson-file', 'bold-and-linked']);
  });

  it('ignores headings inside fenced code blocks', () => {
    const anchors = headingAnchors('# Real\n```markdown\n# Not a heading\n```\n~~~\n## Nor this\n~~~\n');
    assert.deepEqual([...anchors], ['real']);
  });

  it('includes explicit HTML anchors', () => {
    assert.ok(headingAnchors('<a id="price-rules"></a>\n').has('price-rules'));
  });
});

describe('findLinks', () => {
  it('finds inline links, images and reference definitions, with line numbers', () => {
    const text = 'See [the shop](shop.md#opening-hours).\n![logo](img/logo.png)\n[ref]: ../README.md\n';
    assert.deepEqual(findLinks(text), [
      { line: 1, target: 'shop.md#opening-hours' },
      { line: 2, target: 'img/logo.png' },
      { line: 3, target: '../README.md' },
    ]);
  });

  it('skips links in code blocks and inline code', () => {
    const text = '```\n[a](missing.md)\n```\nUse `[b](missing.md)` here.\n';
    assert.deepEqual(findLinks(text), []);
  });

  it('does not read a task list checkbox as a link', () => {
    assert.deepEqual(findLinks('- [x] 01 Basket: #41\n- [ ] (later)\n'), []);
  });
});

describe('check-links on a throwaway git repo', () => {
  let temp;
  let repo;
  let env;

  const git = (...args) => execFileSync('git', args, { cwd: repo, env, encoding: 'utf8', stdio: 'pipe' });
  const write = (name, content) => {
    mkdirSync(path.dirname(path.join(repo, name)), { recursive: true });
    writeFileSync(path.join(repo, name), content);
    git('add', name);
  };
  const check = () => {
    const result = spawnSync(process.execPath, [SCRIPT], { cwd: repo, env, encoding: 'utf8' });
    return { code: result.status, out: result.stdout + result.stderr };
  };

  before(() => {
    temp = mkdtempSync(path.join(os.tmpdir(), 'check-links-test-'));
    repo = path.join(temp, 'repo');
    const emptyGlobal = path.join(temp, 'empty.gitconfig');
    writeFileSync(emptyGlobal, '');
    env = { ...process.env, GIT_CONFIG_GLOBAL: emptyGlobal, GIT_CONFIG_NOSYSTEM: '1' };
    execFileSync('git', ['init', '-q', '-b', 'main', repo], { env });
    write('README.md', '# Bookshop\n\nRead [the rules](docs/rules.md#stock), the [docs folder](docs/) and [this page](#bookshop). Visit [the site](https://example.com/missing).\n');
    write('docs/rules.md', '# Rules\n\n## Stock\n\nBack to the [readme](../README.md).\n');
  });

  after(() => {
    rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
  });

  it('passes when every relative link and anchor resolves, skipping external links', () => {
    const { code, out } = check();
    assert.equal(code, 0, out);
    assert.match(out, /all 4 relative links in 2 Markdown files resolve/);
  });

  it('fails on a link to a missing file, naming the file and line', () => {
    write('docs/prices.md', '# Prices\n\nSee [refunds](refunds.md).\n');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /docs\/prices\.md:3: "refunds\.md" has no tracked file or folder at docs\/refunds\.md/);
    } finally {
      git('rm', '-q', '-f', 'docs/prices.md');
    }
  });

  it('fails on an anchor that matches no heading', () => {
    write('docs/prices.md', '# Prices\n\nSee [stock rules](rules.md#returns) and [above](#price).\n');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /"rules\.md#returns" has no heading for #returns in docs\/rules\.md/);
      assert.match(out, /"#price" has no heading for #price in docs\/prices\.md/);
    } finally {
      git('rm', '-q', '-f', 'docs/prices.md');
    }
  });

  it('fails on a link to a file that exists but is not tracked', () => {
    writeFileSync(path.join(repo, 'notes.md'), '# Notes\n');
    write('docs/prices.md', '# Prices\n\nSee [notes](../notes.md).\n');
    try {
      const { code, out } = check();
      assert.equal(code, 1);
      assert.match(out, /has no tracked file or folder at notes\.md/);
    } finally {
      git('rm', '-q', '-f', 'docs/prices.md');
      rmSync(path.join(repo, 'notes.md'));
    }
  });
});
