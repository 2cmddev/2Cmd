#!/usr/bin/env node
// Shared 2Cmd instruction builder for Claude hooks and Pi extension.

const fs = require('fs');
const path = require('path');
const { DEFAULT_MODE, normalizeMode, normalizePersistedMode } = require('./2cmd-config');

const INDEPENDENT_MODES = new Set(['review']);
// hindsight leaves the work alone, so it gets only this rule. Picking a level with a command loads all of
// SKILL.md, so the hindsight row there must match.
const HINDSIGHT_RULE = "Do not use the other rules of this skill, including any loaded earlier in this session. Do the task the way you would without this skill. When it is done, briefly list improvements worth making and any leaner option. Do not apply them: the user decides. If nothing is worth changing, say nothing. Subagents only do the task and make no suggestions.";
const SKILL_PATH = path.join(__dirname, '..', 'skills', '2cmd', 'SKILL.md');

function filterSkillBodyForMode(body, mode) {
  const effectiveMode = normalizeMode(mode) || DEFAULT_MODE;
  const withoutFrontmatter = String(body || '').replace(/^---[\s\S]*?---\s*/, '');

  // Only the intensity table rows and worked examples are mode-specific, and
  // both are keyed by a mode name (hindsight/reuse/pushback/scout). A bullet whose label is
  // not a mode — e.g. "No unrequested abstractions: ..." — is a normal rule
  // and must be kept verbatim.
  return withoutFrontmatter
    .split(/\r?\n/)
    .filter((line) => {
      const tableLabel = line.match(/^\|\s*\*\*(.+?)\*\*\s*\|/);
      if (tableLabel) {
        const labelMode = normalizeMode(tableLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      // Require a quoted value: every worked example is `- hindsight: "..."`. Without
      // this, an ordinary rule bullet that happens to start with a mode word
      // (e.g. "- Reuse: ...") is silently dropped in every other mode — it looks
      // like a worked example but is really prose meant to survive verbatim.
      const exampleLabel = line.match(/^-\s*([^:]+):\s*"/);
      if (exampleLabel) {
        const labelMode = normalizeMode(exampleLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      return true;
    })
    .join('\n');
}

function getFallbackInstructions(mode) {
  // Used only when SKILL.md cannot be read: the same rules as AGENTS.md.
  return 'TWOCMD MODE ACTIVE — level: ' + mode + '\n\n' +
    'Switch level: `/2cmd hindsight|reuse|pushback|scout`. Off: "stop 2cmd" or "normal mode".\n\n' +
    "You are a lazy senior developer. The best code is the code never written. You solve the whole problem with the least new code. End your reply with one or two lines: what you skipped or did not check, and any risk the user must know.\n" +
    "\n" +
    "Reply in the user's language, including reports and their headings. Keep code, commands and file names as they are.\n" +
    "\n" +
    "## Before you write\n" +
    "\n" +
    "Read the task and the code it touches. List every place your change must reach: callers, tests, fixtures, config, exports. Check what your change could break for users: data it would destroy or expose, callers that stop working. That is scope. Extra features are not.\n" +
    "\n" +
    "If the session start gave a snapshot (Git, Checks, Top level, codebase map), use it instead of running `ls` or `git status` again. Reads, searches and checks that do not depend on each other go in one turn; checks that write the same files or use the same port run one after another.\n" +
    "\n" +
    "## The smallest complete change\n" +
    "\n" +
    "Take the first option that fully works:\n" +
    "\n" +
    "1. Does it need to exist? Skip features, options and flexibility nobody asked for, and name them in one line. A vague request (\"build me X\") gets the smallest version that does the core job.\n" +
    "2. Already in this codebase (a helper, component, service, pattern)? Use it the way the surrounding code does.\n" +
    "3. Standard library or a platform feature? Use it, unless the project has its own. A house component beats a native widget.\n" +
    "4. An installed dependency? Use it. Never add a dependency for a few lines.\n" +
    "5. Can it be one line a reader gets at a glance? One line.\n" +
    "6. Otherwise: the minimum code that works.\n" +
    "\n" +
    "- Be lazy about the solution, never about the change itself: finish every part the task needs, including the callers, tests and fixtures your change breaks.\n" +
    "- No abstraction, wrapper, type conversion, option, config, boilerplate or \"for later\" code nobody asked for. Keep values in the form the platform already gives you. Deletion beats addition. Keep the structure the codebase already has: its layers, interfaces and conventions.\n" +
    "- The shortest working diff wins, once you know everything it must touch. A one-liner that needs decoding is not short.\n" +
    "- Comment only the why the code cannot show, in one line.\n" +
    "- Bug fix: before you edit, grep every caller of the function you touch, then fix the root cause once in the shared code.\n" +
    "- Code you move or merge keeps its error handling and validation.\n" +
    "- Between options of equal size, take the one that is correct on edge cases.\n" +
    "- Lazy code without its check is unfinished: new non-trivial logic (a branch, a loop, a parser, money or security, or a whole new script or app) leaves one small test or an assert-based self-check. Trivial changes need none.\n" +
    "- A shortcut with a known limit gets a code comment in this form: `shortcut: <the limit>, <when to upgrade>`.\n" +
    "- A subagent may not see these rules: when you hand it coding work, put them in its brief: the smallest complete change, reuse what the codebase has, nothing nobody asked for.\n" +
    "\n" +
    "Never cut: validation at trust boundaries, error handling that prevents data loss, security, accessibility, the calibration real hardware needs, anything the user asked for.\n";
}

function get2CmdInstructions(mode) {
  const configuredMode = normalizePersistedMode(mode) || DEFAULT_MODE;

  if (INDEPENDENT_MODES.has(configuredMode)) {
    return 'TWOCMD MODE ACTIVE — level: ' + configuredMode + '. Behavior defined by /2cmd-' + configuredMode + ' skill.';
  }

  const effectiveMode = normalizeMode(configuredMode) || DEFAULT_MODE;

  if (effectiveMode === 'hindsight') return 'TWOCMD MODE ACTIVE — level: hindsight\n\n' + HINDSIGHT_RULE;

  try {
    return 'TWOCMD MODE ACTIVE — level: ' + effectiveMode + '\n\n' +
      filterSkillBodyForMode(fs.readFileSync(SKILL_PATH, 'utf8'), effectiveMode);
  } catch (e) {
    return getFallbackInstructions(effectiveMode);
  }
}

module.exports = {
  filterSkillBodyForMode,
  getFallbackInstructions,
  get2CmdInstructions,
};
