#!/usr/bin/env node
// WorkBuddy (and CodeBuddy) read .codebuddy-plugin/plugin.json first. Runs each hook command the way they do:
// ${CODEBUDDY_PLUGIN_ROOT} expanded, the CODEBUDDY_* and CLAUDE_* variables set, JSON read from stdout.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const readJSON = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const manifest = readJSON('.codebuddy-plugin/plugin.json');
const hooks = readJSON(manifest.hooks).hooks;

function setup() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-wb-'));
  const data = path.join(home, '.workbuddy-ai', 'plugins', 'data', '2cmd-2cmd');
  const env = { ...process.env, HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: path.join(home, '.config'), TWOCMD_DEFAULT_MODE: 'full', TWOCMD_MAP: '0' };
  for (const key of ['PLUGIN_DATA', 'COPILOT_PLUGIN_DATA', 'QODER_SESSION_ID', 'CURSOR_VERSION', 'CLAUDE_CONFIG_DIR', 'CODEBUDDY_CONFIG_DIR', 'ZCODE_PLUGIN_ROOT', 'TWOCMD_HOST']) delete env[key];
  Object.assign(env, { CODEBUDDY_PLUGIN_ROOT: root, CLAUDE_PLUGIN_ROOT: root, CODEBUDDY_PLUGIN_DATA: data, CLAUDE_PLUGIN_DATA: data });
  return { home, data, env };
}

function runHook(event, env, input) {
  const command = hooks[event][0].hooks[0].command.replace('${CODEBUDDY_PLUGIN_ROOT}', root);
  const result = spawnSync(command, { shell: true, env, input: JSON.stringify({ hook_event_name: event, session_id: 's1', ...input }), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.equal(output.hookSpecificOutput.hookEventName, event);
  return output.hookSpecificOutput.additionalContext;
}

test('manifest has no Claude-only fields and ships the skills', () => {
  assert.equal(manifest.name, '2cmd');
  assert.equal(manifest.version, readJSON('package.json').version);
  assert.equal(manifest.userConfig, undefined, 'WorkBuddy checks userConfig strictly');
  assert.deepEqual(Object.keys(hooks).sort(), ['SessionStart', 'SubagentStart', 'UserPromptSubmit']);
  assert.ok(fs.existsSync(path.join(root, manifest.skills, '2cmd', 'SKILL.md')));
});

test('modes live in the plugin data folder, apart from the CodeBuddy CLI', () => {
  const { home, data, env } = setup();
  assert.match(runHook('SessionStart', env, { source: 'startup' }), /TWOCMD MODE ACTIVE — level: full/);
  assert.equal(fs.readFileSync(path.join(data, '.2cmd-active'), 'utf8'), 'full');
  assert.equal(fs.existsSync(path.join(home, '.codebuddy')), false, 'must not touch the CodeBuddy CLI folder');
  assert.equal(fs.existsSync(path.join(home, '.claude')), false, 'must not touch Claude Code');
  assert.match(runHook('UserPromptSubmit', env, { prompt: '/2cmd ultra' }), /TWOCMD MODE CHANGED — level: ultra/);
  assert.equal(fs.readFileSync(path.join(data, '.2cmd-active'), 'utf8'), 'ultra');
  assert.match(runHook('SubagentStart', env, {}), /TWOCMD MODE ACTIVE — level: ultra/);
  fs.rmSync(home, { recursive: true, force: true });
});
