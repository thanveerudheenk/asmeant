// Tests that the numbered steps in every skill run 1, 2, 3… with no gap or
// repeat, in each section of the SKILL.md, so that a step moved or added in one
// place leaves no wrong number behind.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const skillsDir = new URL('../skills/', import.meta.url);

/** The numbers of the top-level numbered list items in each section, keyed by heading. */
export function stepNumbers(text) {
  const sections = new Map();
  let heading = '(top)';
  let fenced = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^ {0,3}(`{3,}|~{3,})/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const h = /^#{1,6}\s+(.*)$/.exec(line);
    if (h) {
      heading = h[1];
      continue;
    }
    const step = /^(\d+)\. /.exec(line);
    if (step) {
      if (!sections.has(heading)) sections.set(heading, []);
      sections.get(heading).push(Number(step[1]));
    }
  }
  return sections;
}

describe('stepNumbers', () => {
  it('reads each section on its own, and skips indented lists and code', () => {
    const text = '## A\n\n1. one\n   1. inner\n2. two\n\n## B\n\n```text\n5. not a step\n```\n1. again\n';
    assert.deepEqual([...stepNumbers(text)], [['A', [1, 2]], ['B', [1]]]);
  });
});

describe('skill steps', () => {
  for (const name of readdirSync(skillsDir)) {
    it(`numbers the steps of ${name} 1, 2, 3… in every section`, () => {
      const text = readFileSync(new URL(`${name}/SKILL.md`, skillsDir), 'utf8');
      for (const [heading, numbers] of stepNumbers(text)) {
        assert.deepEqual(numbers, numbers.map((_, i) => i + 1), `${name}, "${heading}"`);
      }
    });
  }
});
