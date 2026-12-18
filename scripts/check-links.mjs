#!/usr/bin/env node
// Checks that every relative link in the repo's tracked Markdown files resolves:
// the file or folder exists and is tracked, and any #anchor matches a heading in
// the target Markdown file (or in the same file, for a bare #anchor).
//
// External links (http:, https:, mailto: and the like) are skipped, as are links
// inside code blocks and inline code. Anchors into files that are not Markdown are
// not checked. Uses only Node's built-in modules.

import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/** The anchor GitHub gives a heading: lower case, punctuation dropped, spaces to hyphens. */
export function githubSlug(heading) {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
}

/** The text a heading shows once its Markdown is rendered. */
function headingText(raw) {
  return raw
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`/g, '')
    .replace(/\*+/g, '')
    .replace(/(^|\s)_+|_+(?=\s|$)/g, '$1');
}

/** Calls `visit(line, lineNumber)` for each line outside fenced code blocks. */
function eachProseLine(text, visit) {
  let fence = null;
  text.split(/\r?\n/).forEach((line, i) => {
    const open = FENCE.exec(line);
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length) fence = null;
      return;
    }
    if (open) {
      fence = open[1];
      return;
    }
    visit(line, i + 1);
  });
}

/** Every anchor a Markdown file offers: one per heading, numbered on repeats as GitHub does. */
export function headingAnchors(text) {
  const anchors = new Set();
  const seen = new Map();
  eachProseLine(text, (line) => {
    for (const m of line.matchAll(/<a\s[^>]*(?:name|id)="([^"]+)"/gi)) anchors.add(m[1]);
    const heading = /^ {0,3}#{1,6}\s+(.*?)(?:\s+#+)?\s*$/.exec(line);
    if (!heading) return;
    const base = githubSlug(headingText(heading[1]));
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    anchors.add(count === 0 ? base : `${base}-${count}`);
  });
  return anchors;
}

/** Every link target in a Markdown file, with its line number. */
export function findLinks(text) {
  const links = [];
  eachProseLine(text, (line, lineNumber) => {
    const prose = line.replace(/(`+)[^`]*?\1/g, '');
    for (const m of prose.matchAll(/!?\[[^\]]*\]\(\s*(<[^>]*>|[^\s)]+)/g)) {
      links.push({ line: lineNumber, target: m[1].replace(/^<|>$/g, '') });
    }
    const definition = /^ {0,3}\[[^\]]+\]:\s*(\S+)/.exec(prose);
    if (definition) links.push({ line: lineNumber, target: definition[1].replace(/^<|>$/g, '') });
  });
  return links;
}

function isExternal(target) {
  return /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('//');
}

function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/** Checks every tracked Markdown file under `root`; returns the problems found. */
export function checkRepo(root) {
  const tracked = execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-z'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  })
    .split('\0')
    .filter(Boolean);
  const files = new Set(tracked);
  const folders = new Set(['']);
  for (const file of tracked) {
    for (let dir = path.posix.dirname(file); dir !== '.'; dir = path.posix.dirname(dir)) {
      folders.add(dir);
    }
  }

  const texts = new Map();
  const read = (file) => {
    if (!texts.has(file)) texts.set(file, readFileSync(path.join(root, file), 'utf8'));
    return texts.get(file);
  };
  const anchorCache = new Map();
  const anchorsOf = (file) => {
    if (!anchorCache.has(file)) anchorCache.set(file, headingAnchors(read(file)));
    return anchorCache.get(file);
  };

  const markdown = tracked.filter((file) => /\.md$/i.test(file));
  const problems = [];
  let count = 0;

  for (const file of markdown) {
    for (const { line, target } of findLinks(read(file))) {
      if (isExternal(target)) continue;
      count += 1;
      const hashAt = target.indexOf('#');
      const linkPath = decode(hashAt === -1 ? target : target.slice(0, hashAt));
      const anchor = hashAt === -1 ? '' : decode(target.slice(hashAt + 1));
      const where = `${file}:${line}: "${target}"`;

      let resolved = file;
      if (linkPath) {
        resolved = linkPath.startsWith('/')
          ? path.posix.normalize(linkPath.slice(1))
          : path.posix.normalize(path.posix.join(path.posix.dirname(file), linkPath));
        resolved = resolved.replace(/\/$/, '');
        if (resolved.startsWith('..')) {
          problems.push(`${where} points outside the repo`);
          continue;
        }
        if (!files.has(resolved) && !folders.has(resolved === '.' ? '' : resolved)) {
          problems.push(`${where} has no tracked file or folder at ${resolved}`);
          continue;
        }
      }

      if (anchor && files.has(resolved) && /\.md$/i.test(resolved)) {
        const anchors = anchorsOf(resolved);
        if (!anchors.has(anchor) && !anchors.has(anchor.toLowerCase())) {
          problems.push(`${where} has no heading for #${anchor} in ${resolved}`);
        }
      }
    }
  }

  return { problems, links: count, files: markdown.length };
}

function main() {
  let root;
  try {
    root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  } catch {
    console.error('check-links: not inside a git repository.');
    process.exit(1);
  }
  const { problems, links, files } = checkRepo(root);
  if (problems.length > 0) {
    console.error(`check-links: ${problems.length} broken link(s):`);
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log(`check-links: all ${links} relative links in ${files} Markdown files resolve.`);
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
