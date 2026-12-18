#!/usr/bin/env node
// Asmeant's guard hook for Claude Code (a PreToolUse hook).
//
// It reads asmeant.json at the project root and asks the owner before:
//   - an edit or write to a file that matches a protectedPaths pattern;
//   - a shell command where any part, split on &&, ||, ;, | and new lines,
//     starts with a gatedCommands entry.
// It never denies: it returns an "ask" decision, so the owner decides in the
// permission prompt. With no asmeant.json it says nothing, and the call goes on
// through Claude Code's normal permission flow.
//
// This is a safety net against mistakes, not a security boundary. A command
// matches by how it starts, so the same command written another way gets past
// it. See "Configuration" in method/asmeant.md. Uses only Node's built-in modules.

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit']);
const SHELL_TOOLS = new Set(['Bash', 'PowerShell']);

/**
 * Turns a glob into a regular expression for a path relative to the project
 * root, with / between folders. `*` matches within one folder name, `?` matches
 * one character within a folder name, and `**` matches any number of folders,
 * including none. Everything else matches itself.
 */
export function globToRegExp(glob, { ignoreCase = false } = {}) {
  const pattern = glob.replace(/\\/g, '/').replace(/^\.\//, '');
  let source = '';
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*' && pattern[i + 1] === '*') {
      const atStart = i === 0 || pattern[i - 1] === '/';
      const atEnd = i + 2 === pattern.length;
      const slashAfter = pattern[i + 2] === '/';
      if (atStart && slashAfter) {
        source += '(?:[^/]+/)*'; // "**/": any number of folders
        i += 2;
      } else if (atStart && atEnd) {
        source += '.*'; // "**" at the end: everything below
        i += 1;
      } else {
        source += '[^/]*'; // "**" inside a name acts like "*"
        i += 1;
      }
    } else if (c === '*') {
      source += '[^/]*';
    } else if (c === '?') {
      source += '[^/]';
    } else {
      source += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  // "dir/**" also matches the folder itself.
  source = source.replace(/\/\.\*$/, '(?:/.*)?');
  return new RegExp(`^${source}$`, ignoreCase ? 'i' : '');
}

/** The first pattern that matches a project-relative path, or null. */
export function matchingGlob(relativePath, patterns, options) {
  const file = relativePath.replace(/\\/g, '/');
  return patterns.find((glob) => globToRegExp(glob, options).test(file)) ?? null;
}

/** The parts of a shell command, split on &&, ||, ;, | and new lines, with spaces tidied. */
export function commandParts(command) {
  return command
    .split(/&&|\|\||;|\||\r?\n/)
    .map((part) => part.trim().replace(/\s+/g, ' '))
    .filter(Boolean);
}

/** The first gated entry that some part of the command starts with, as { part, entry }, or null. */
export function matchingGate(command, gatedCommands) {
  for (const part of commandParts(command)) {
    for (const raw of gatedCommands) {
      const entry = raw.trim().replace(/\s+/g, ' ');
      if (entry && part.startsWith(entry)) return { part, entry };
    }
  }
  return null;
}

/** Reads asmeant.json: { config }, { missing: true }, or { problem } when it cannot be used. */
export function loadConfig(projectRoot) {
  let text;
  try {
    text = readFileSync(path.join(projectRoot, 'asmeant.json'), 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return { missing: true };
    return { problem: `asmeant.json cannot be read (${error.code ?? error.message})` };
  }
  let config;
  try {
    config = JSON.parse(text);
  } catch (error) {
    return { problem: `asmeant.json does not parse as JSON (${error.message})` };
  }
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    return { problem: 'asmeant.json is not a JSON object' };
  }
  for (const key of ['protectedPaths', 'gatedCommands']) {
    const value = config[key];
    if (value !== undefined && !(Array.isArray(value) && value.every((v) => typeof v === 'string'))) {
      return { problem: `asmeant.json: ${key} is not a list of strings` };
    }
  }
  return { config };
}

/** The path of a file tool call, relative to the project root with / separators, or null if outside it. */
export function relativeToProject(projectRoot, filePath, pathApi = path) {
  const absolute = pathApi.resolve(projectRoot, filePath);
  const relative = pathApi.relative(projectRoot, absolute);
  if (!relative || /^\.\.(?:[\\/]|$)/.test(relative) || pathApi.isAbsolute(relative)) return null;
  return relative.split(pathApi.sep).join('/');
}

/**
 * Decides on one PreToolUse call. Returns null to say nothing, or the reason
 * to ask the owner. `projectRoot` is where asmeant.json lives.
 */
export function decide(input, projectRoot, { platform = process.platform } = {}) {
  const tool = input?.tool_name;
  if (!FILE_TOOLS.has(tool) && !SHELL_TOOLS.has(tool)) return null;

  const loaded = loadConfig(projectRoot);
  if (loaded.missing) return null;
  if (loaded.problem) {
    return `Asmeant guard: ${loaded.problem}, so it cannot check protectedPaths or gatedCommands. Fix the file, or decide this call yourself.`;
  }
  const { protectedPaths = [], gatedCommands = [] } = loaded.config;
  const toolInput = input.tool_input ?? {};

  if (FILE_TOOLS.has(tool)) {
    const target = toolInput.file_path ?? toolInput.notebook_path;
    if (typeof target !== 'string') return null;
    const relative = relativeToProject(projectRoot, target, platform === 'win32' ? path.win32 : path);
    if (relative === null) return null;
    const glob = matchingGlob(relative, protectedPaths, { ignoreCase: platform === 'win32' || platform === 'darwin' });
    return glob === null
      ? null
      : `Asmeant guard: ${relative} matches "${glob}" in protectedPaths in asmeant.json, so the owner decides.`;
  }

  if (typeof toolInput.command !== 'string') return null;
  const gate = matchingGate(toolInput.command, gatedCommands);
  return gate === null
    ? null
    : `Asmeant guard: "${gate.part}" starts with "${gate.entry}" from gatedCommands in asmeant.json, so the owner decides.`;
}

/** The hook's output for an "ask" decision. */
export function askOutput(reason) {
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'ask',
      permissionDecisionReason: reason,
    },
  };
}

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return; // Not a hook call it understands: say nothing.
  }
  const projectRoot = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const reason = decide(input, projectRoot);
  if (reason) process.stdout.write(`${JSON.stringify(askOutput(reason))}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
