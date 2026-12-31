// Tests for schema/asmeant.schema.json: every property and items entry has a
// description, the default paths are the ones method/asmeant.md names, and the
// "set later by asmeant-frame" state that setup writes on a new project is
// accepted, with the same words wherever the skills and the method use them,
// reviewRules is optional, with a default checklist that exists, a project with
// no real users needs no launch gate file, with the same "Real users" words
// wherever the skills, templates and method use them, and the limit on open
// slices is each project's own, on the brief's "Open slices" line. models is
// optional, takes only the roles the method names, and every skill that starts a
// subagent reads it.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const read = (relative) => readFileSync(new URL(relative, import.meta.url), 'utf8');
const schema = JSON.parse(read('./asmeant.schema.json'));
const method = read('../method/asmeant.md');
const SET_LATER = 'set later by asmeant-frame';

// The keys under "paths", in the order the method names their defaults.
const PATH_KEYS = ['brief', 'decisions', 'slices', 'research', 'taskCards', 'launchGate'];

/** Every property and items entry in a schema, at any depth, with where it sits. */
function describedParts(node, where = '#') {
  if (!node || typeof node !== 'object') return [];
  const parts = [];
  const visit = (child, at) => parts.push({ at, node: child }, ...describedParts(child, at));
  for (const key of ['properties', 'patternProperties', '$defs']) {
    for (const [name, child] of Object.entries(node[key] ?? {})) visit(child, `${where}/${key}/${name}`);
  }
  if (Array.isArray(node.prefixItems)) node.prefixItems.forEach((child, i) => visit(child, `${where}/prefixItems/${i}`));
  if (node.items && typeof node.items === 'object') visit(node.items, `${where}/items`);
  for (const key of ['allOf', 'anyOf', 'oneOf']) {
    (node[key] ?? []).forEach((child, i) => parts.push(...describedParts(child, `${where}/${key}/${i}`)));
  }
  if (node.additionalProperties && typeof node.additionalProperties === 'object') {
    parts.push(...describedParts(node.additionalProperties, `${where}/additionalProperties`));
  }
  return parts;
}

/** The default paths in the sentence of the method that starts "The defaults are". */
function methodDefaultPaths(text) {
  const line = text.split(/\r?\n/).find((l) => l.includes('The defaults are'));
  assert.ok(line, 'method/asmeant.md should name the default paths in a sentence with "The defaults are"');
  const sentence = line.slice(line.indexOf('The defaults are'));
  return [...sentence.matchAll(/`([^`]+)`/g)].map((m) => m[1].replace(/\/$/, ''));
}

describe('schema descriptions', () => {
  it('describes the schema as a whole', () => {
    assert.equal(typeof schema.description, 'string');
    assert.ok(schema.description.trim());
  });

  it('finds properties and items entries at every depth', () => {
    const where = describedParts(schema).map((p) => p.at);
    assert.ok(where.includes('#/properties/corePaths/anyOf/1/items'));
    assert.ok(where.includes('#/properties/paths/properties/launchGate'));
  });

  it('gives every property and items entry a description', () => {
    const missing = describedParts(schema)
      .filter(({ node }) => typeof node.description !== 'string' || !node.description.trim())
      .map(({ at }) => at);
    assert.deepEqual(missing, []);
  });

  it('flags a property or items entry with no description', () => {
    const sample = { properties: { a: { type: 'array', items: { type: 'string' } } } };
    const missing = describedParts(sample).filter(({ node }) => !node.description).map(({ at }) => at);
    assert.deepEqual(missing, ['#/properties/a', '#/properties/a/items']);
  });
});

describe('default paths', () => {
  const paths = schema.properties.paths;

  it('has exactly the path keys this test knows', () => {
    assert.deepEqual(Object.keys(paths.properties), PATH_KEYS);
  });

  it('gives each path the default the method names', () => {
    const fromSchema = PATH_KEYS.map((key) => paths.properties[key].default);
    assert.deepEqual(fromSchema, methodDefaultPaths(method));
  });

  it('repeats the same defaults in the default for the whole paths object', () => {
    const each = Object.fromEntries(PATH_KEYS.map((key) => [key, paths.properties[key].default]));
    assert.deepEqual(paths.default, each);
  });
});

/**
 * Checks a value against the parts of JSON Schema this schema uses: type,
 * required, properties, additionalProperties, minLength, minItems,
 * uniqueItems, items, anyOf, const and local $ref. Returns a list of problems,
 * empty if none.
 */
function problems(value, node, where = '$') {
  if (node.$ref) {
    const target = node.$ref.replace(/^#\//, '').split('/').reduce((n, key) => n[key], schema);
    return problems(value, target, where);
  }
  if (node.anyOf) {
    return node.anyOf.some((option) => problems(value, option, where).length === 0) ? [] : [`${where}: matches no option`];
  }
  if ('const' in node) return value === node.const ? [] : [`${where}: is not ${JSON.stringify(node.const)}`];
  const found = [];
  const type = Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value;
  if (node.type && node.type !== type) return [`${where}: is ${type}, not ${node.type}`];
  if (type === 'string' && node.minLength !== undefined && value.length < node.minLength) found.push(`${where}: too short`);
  if (type === 'array') {
    if (node.minItems !== undefined && value.length < node.minItems) found.push(`${where}: too few items`);
    if (node.uniqueItems && new Set(value.map((v) => JSON.stringify(v))).size !== value.length) found.push(`${where}: repeats an item`);
    if (node.items) value.forEach((v, i) => found.push(...problems(v, node.items, `${where}[${i}]`)));
  }
  if (type === 'object') {
    for (const key of node.required ?? []) if (!(key in value)) found.push(`${where}: ${key} is missing`);
    for (const [key, v] of Object.entries(value)) {
      if (node.properties?.[key]) found.push(...problems(v, node.properties[key], `${where}.${key}`));
      else if (node.additionalProperties === false) found.push(`${where}: ${key} is not allowed`);
      else if (typeof node.additionalProperties === 'object') found.push(...problems(v, node.additionalProperties, `${where}.${key}`));
    }
  }
  return found;
}

describe('reviewRules', () => {
  const base = { verifyCommand: 'npm run verify', corePaths: [] };
  const CHECKLIST = 'templates/review-checklist.md';

  it('is optional: a config without it is valid', () => {
    assert.ok(!schema.required.includes('reviewRules'));
    assert.deepEqual(problems(base, schema), []);
  });

  it('accepts a list of files and folders', () => {
    assert.deepEqual(problems({ ...base, reviewRules: ['CONTRIBUTING.md', 'docs/rules'] }, schema), []);
  });

  it('refuses anything that is not a list of paths', () => {
    for (const reviewRules of ['CONTRIBUTING.md', { file: 'CONTRIBUTING.md' }, [1], [''], null]) {
      assert.notDeepEqual(problems({ ...base, reviewRules }, schema), [], JSON.stringify(reviewRules));
    }
  });

  it('refuses a repeated path', () => {
    assert.notDeepEqual(problems({ ...base, reviewRules: ['CONTRIBUTING.md', 'CONTRIBUTING.md'] }, schema), []);
  });

  it('refuses an empty list, so no project turns the review off by mistake', () => {
    assert.notDeepEqual(problems({ ...base, reviewRules: [] }, schema), []);
  });

  it('names a default checklist that exists, with a security half and a quality half', () => {
    assert.ok(schema.properties.reviewRules.description.includes(CHECKLIST));
    const checklist = read(`../${CHECKLIST}`);
    assert.match(checklist, /^## Security$/m);
    assert.match(checklist, /^## Quality$/m);
  });

  it('is named in the method and in the skills that write it and review against it', () => {
    for (const file of [
      '../method/asmeant.md',
      '../skills/asmeant-setup/SKILL.md',
      '../skills/asmeant-build/SKILL.md',
      '../skills/asmeant-prove/SKILL.md',
    ]) {
      assert.ok(read(file).includes('reviewRules'), `${file} should name reviewRules`);
    }
  });
});

describe('models for subagents', () => {
  const base = { verifyCommand: 'npm run verify', corePaths: [] };
  const roles = Object.keys(schema.properties.models.additionalProperties.properties);
  // The skills that start a subagent.
  const STARTERS = ['shape', 'plan', 'build', 'prove', 'fix'];

  it('is optional, and so is every tool and every role in it', () => {
    assert.ok(!schema.required.includes('models'));
    for (const models of [{}, { codex: {} }, { 'claude-code': { executor: 'sonnet' } }]) {
      assert.deepEqual(problems({ ...base, models }, schema), [], JSON.stringify(models));
    }
  });

  it('refuses a role it does not know, such as the lead agent, and an empty or missing name', () => {
    for (const entry of [{ leadAgent: 'opus' }, { orchestrator: 'opus' }, { executor: '' }, { executor: null }, 'sonnet']) {
      assert.notDeepEqual(problems({ ...base, models: { 'claude-code': entry } }, schema), [], JSON.stringify(entry));
    }
  });

  it('has the same roles in the schema and in the table in the method', () => {
    const section = method.slice(method.indexOf('### Models for subagents'), method.indexOf('### ID schemes'));
    assert.deepEqual([...section.matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]), roles);
  });

  it('gives an example in the method that the schema accepts', () => {
    const section = method.slice(method.indexOf('### Models for subagents'), method.indexOf('### ID schemes'));
    const example = JSON.parse(/```json\n([\s\S]*?)```/.exec(section)[1]);
    assert.deepEqual(problems({ ...base, ...example }, schema), []);
  });

  it('is read by every skill that starts a subagent', () => {
    for (const name of STARTERS) {
      assert.match(read(`../skills/asmeant-${name}/SKILL.md`), /look up its role in `models` in `asmeant\.json`/, name);
    }
  });

  it('has a task card say standard or strong, and build and fix choose the executor by it', () => {
    assert.match(read('../templates/task-card.md'), /^Executor: \{standard, or strong and why\}$/m);
    for (const name of ['build', 'fix']) {
      assert.ok(read(`../skills/asmeant-${name}/SKILL.md`).includes('`strongExecutor`'), name);
    }
  });
});

describe('the "set later" state on a new project', () => {
  it('names one value for setup to write and frame to replace', () => {
    assert.equal(schema.$defs.setLater.const, SET_LATER);
  });

  it('accepts a finished config, such as the bookshop example', () => {
    const example = JSON.parse(read('../examples/bookshop/asmeant.json'));
    assert.deepEqual(problems(example, schema), []);
  });

  it('accepts verifyCommand and corePaths both set later, as setup writes them', () => {
    const config = { baseBranch: 'main', verifyCommand: SET_LATER, corePaths: SET_LATER, protectedPaths: ['asmeant.json'] };
    assert.deepEqual(problems(config, schema), []);
  });

  it('accepts either one set later while the other is set', () => {
    assert.deepEqual(problems({ verifyCommand: 'npm run verify', corePaths: SET_LATER }, schema), []);
    assert.deepEqual(problems({ verifyCommand: SET_LATER, corePaths: [] }, schema), []);
  });

  it('still refuses a config that leaves either one out, or gets the words wrong', () => {
    assert.notDeepEqual(problems({ corePaths: [] }, schema), []);
    assert.notDeepEqual(problems({ verifyCommand: 'npm run verify' }, schema), []);
    assert.notDeepEqual(problems({ verifyCommand: 'npm run verify', corePaths: 'set later' }, schema), []);
    assert.notDeepEqual(problems({ verifyCommand: '', corePaths: [] }, schema), []);
    assert.notDeepEqual(problems({ verifyCommand: 'npm run verify', corePaths: ['src/**', 'src/**'] }, schema), []);
  });

  it('uses the same words in the method and in the skills that write, replace and check them', () => {
    for (const file of [
      '../method/asmeant.md',
      '../skills/asmeant-setup/SKILL.md',
      '../skills/asmeant-frame/SKILL.md',
      '../skills/asmeant-plan/SKILL.md',
    ]) {
      assert.ok(read(file).includes(SET_LATER), `${file} should say "${SET_LATER}"`);
    }
  });
});

describe('a project with no real users', () => {
  const QUESTION = 'Is this for real users, or just for you to try out?';
  const MARK = 'before real users';

  it('needs no launch gate in the config: paths, and so paths.launchGate, are optional', () => {
    assert.ok(!schema.required.includes('paths'));
    assert.equal(schema.properties.paths.required, undefined);
    assert.deepEqual(problems({ verifyCommand: 'npm run verify', corePaths: [] }, schema), []);
  });

  it('says in the launchGate description that the file exists only with real users', () => {
    assert.match(schema.properties.paths.properties.launchGate.description, /Real users/);
  });

  it('asks the question in the same words in the method and in frame', () => {
    for (const file of ['../method/asmeant.md', '../skills/asmeant-frame/SKILL.md']) {
      assert.ok(read(file).includes(QUESTION), `${file} should ask "${QUESTION}"`);
    }
  });

  it('gives the brief template a "Real users" line, and the bookshop brief "Real users: yes"', () => {
    assert.match(read('../templates/project.md'), /^Real users: \{yes or no\}$/m);
    assert.match(read('../examples/bookshop/docs/project.md'), /^Real users: yes$/m);
  });

  it('uses the same mark in the method and in every skill and template that writes or reads it', () => {
    for (const file of [
      '../method/asmeant.md',
      '../method/glossary.md',
      '../templates/project.md',
      '../templates/slice.md',
      '../templates/agents-md-section.md',
      '../skills/asmeant-frame/SKILL.md',
      '../skills/asmeant-prove/SKILL.md',
      '../skills/asmeant-close/SKILL.md',
      '../skills/asmeant-fix/SKILL.md',
    ]) {
      assert.ok(read(file).includes(MARK), `${file} should say "${MARK}"`);
    }
  });

  it('has close merge the base branch in before it reads "Real users" for the launch gate', () => {
    const close = read('../skills/asmeant-close/SKILL.md');
    const merge = close.search(/^1\. \*\*Bring the slice branch up to date\.\*\*/m);
    const gate = close.search(/^\d+\. \*\*Add to the launch gate/m);
    assert.ok(merge >= 0, 'close step 1 should bring the slice branch up to date');
    assert.ok(gate > merge, 'close should add to the launch gate only after the merge');
  });

  it('has frame switch to real users only when nothing is open, and close and fix wait for its pull request', () => {
    const frame = read('../skills/asmeant-frame/SKILL.md');
    const later = frame.slice(frame.indexOf('## When real users come later'));
    const check = later.search(/^1\. \*\*Check that nothing is open\*\*/m);
    const change = later.search(/^\d+\. \*\*Change the line, and open the pull request at once\.\*\*/m);
    assert.ok(check >= 0, 'frame should first check that nothing is open');
    assert.ok(change > check, 'frame should change the line only after that check');
    assert.match(later, /closed but the owner has not merged counts/);
    assert.match(later, /on the base branch onto the launch gate/);
    assert.doesNotMatch(later, /before any other pull request/);
    const fix = read('../skills/asmeant-fix/SKILL.md');
    const fixMerge = fix.indexOf('Merge the latest base branch into the fix branch, and read the brief there');
    assert.ok(fixMerge >= 0 && fix.indexOf('Launch gate seed') > fixMerge,
      'fix should read "Real users" after merging the base branch in, just before its pull request opens');
    for (const file of ['../skills/asmeant-close/SKILL.md', '../skills/asmeant-fix/SKILL.md']) {
      assert.match(read(file), /[Aa] pull request from `asmeant\/setup` that changes (the line|it) to yes is open(:\*\*|,) stop/,
        `${file} should wait while frame's pull request is open`);
    }
  });

  it('leaves the launch gate to frame: setup no longer creates it from the template', () => {
    assert.ok(!read('../skills/asmeant-setup/SKILL.md').includes('templates/launch-gate.md'));
    assert.ok(read('../skills/asmeant-frame/SKILL.md').includes('templates/launch-gate.md'));
  });
});

describe('the limit on open slices', () => {
  const QUESTION = 'How many slices may be open at once?';
  const NO_LINE = 'With no such line, the limit is two';

  /** Every file under a folder, at any depth, as URLs. */
  function filesUnder(folder) {
    return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => (
      entry.isDirectory() ? filesUnder(new URL(`${entry.name}/`, folder)) : [new URL(entry.name, folder)]
    ));
  }

  it('gives the brief template an "Open slices" line, and the bookshop brief "Open slices: 2"', () => {
    assert.match(read('../templates/project.md'),
      /^Open slices: \{a whole number from 1, or "no limit"\}\{, any extra condition in the owner's words\}$/m);
    assert.match(read('../examples/bookshop/docs/project.md'), /^Open slices: 2$/m);
  });

  it('asks the question in the same words in the method and in frame', () => {
    for (const file of ['../method/asmeant.md', '../skills/asmeant-frame/SKILL.md']) {
      assert.ok(read(file).includes(QUESTION), `${file} should ask "${QUESTION}"`);
    }
  });

  it('says that no line means two in the method, in shape and in the AGENTS.md template', () => {
    for (const file of ['../method/asmeant.md', '../skills/asmeant-shape/SKILL.md', '../templates/agents-md-section.md']) {
      assert.ok(read(file).includes(NO_LINE), `${file} should say "${NO_LINE}"`);
    }
  });

  it('has shape offer to update an older AGENTS.md section once the brief has the line', () => {
    const shape = read('../skills/asmeant-shape/SKILL.md');
    assert.match(shape, /This line counts, even if an older Asmeant section in the project's `AGENTS\.md` still gives a fixed limit\./);
    const limit = shape.indexOf('- **Write the new limit,**');
    const offer = shape.indexOf('- **Offer to update an older `AGENTS.md`.**');
    assert.ok(limit >= 0 && offer > limit, 'shape should offer the update after it writes the new limit');
    const bullet = shape.slice(offer, shape.indexOf('\n- ', offer));
    assert.ok(bullet.includes('../../templates/agents-md-section.md'), 'the new rules should come from the template');
    assert.match(bullet, /only after they say yes/);
    // What the offer looks for has to be in the template, or it would be made at every slice.
    assert.ok(read('../templates/agents-md-section.md').includes('"Open slices" line'));
  });

  it('leaves no fixed limit in any method, skill or template file', () => {
    for (const folder of ['method', 'skills', 'templates']) {
      const files = filesUnder(new URL(`../${folder}/`, import.meta.url));
      assert.ok(files.length > 0, `${folder} should hold files`);
      for (const file of files) {
        assert.doesNotMatch(readFileSync(file, 'utf8'), /at most two slices/i, file.pathname);
      }
    }
  });
});
