// Tests for schema/asmeant.schema.json: every property and items entry has a
// description, the default paths are the ones method/asmeant.md names, and the
// "set later by asmeant-frame" state that setup writes on a new project is
// accepted, with the same words wherever the skills and the method use them, and
// reviewRules is optional, with a default checklist that exists.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
 * required, properties, additionalProperties: false, minLength, minItems,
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
