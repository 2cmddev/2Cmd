#!/usr/bin/env node
// ZCode adapter: .zcode-plugin/plugin.json + hooks/zcode-hooks.json. Runs each hook command the way
// ZCode does: ${ZCODE_PLUGIN_ROOT} expanded, CLAUDE_* aliases set, JSON read from stdout.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const readJSON = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const manifest = readJSON('.zcode-plugin/plugin.json');
const hooks = readJSON(manifest.hooks).hooks;

function setup() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-zcode-'));
  const data = path.join(home, 'plugin-data');
  const project = path.join(home, 'project');
  fs.mkdirSync(project);
  const env = { ...process.env, HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: path.join(home, '.config'), TWOCMD_DEFAULT_MODE: 'reuse', TWOCMD_MAP: '0' };
  for (const key of ['PLUGIN_DATA', 'COPILOT_PLUGIN_DATA', 'QODER_SESSION_ID', 'CODEBUDDY_PLUGIN_ROOT', 'CURSOR_VERSION', 'CLAUDE_CONFIG_DIR']) delete env[key];
  Object.assign(env, {
    CLAUDE_PLUGIN_ROOT: root, CLAUDE_PLUGIN_DATA: data, CLAUDE_PROJECT_DIR: project, CLAUDE_SESSION_ID: 's1',
    ZCODE_PLUGIN_ROOT: root, ZCODE_PLUGIN_DATA: data, ZCODE_PROJECT_DIR: project, ZCODE_SESSION_ID: 's1',
  });
  return { home, data, env };
}

function runHook(event, env, input) {
  const command = hooks[event][0].hooks[0].command.replace('${ZCODE_PLUGIN_ROOT}', root);
  const result = spawnSync(command, { shell: true, env, input: JSON.stringify(input), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout); // ZCode ignores stdout that is not JSON
  assert.equal(output.hookSpecificOutput.hookEventName, event);
  return output.hookSpecificOutput.additionalContext;
}

test('manifest uses only events ZCode supports and ships the skills', () => {
  assert.equal(manifest.name, '2cmd');
  assert.equal(manifest.version, readJSON('package.json').version);
  assert.deepEqual(Object.keys(hooks).sort(), ['SessionStart', 'UserPromptSubmit']);
  assert.ok(fs.existsSync(path.join(root, manifest.skills, '2cmd', 'SKILL.md')));
});

test('start and switch modes, kept in the plugin data folder', () => {
  const { home, data, env } = setup();
  const base = { session_id: 's1', cwd: env.CLAUDE_PROJECT_DIR };
  let context = runHook('SessionStart', env, { ...base, hook_event_name: 'SessionStart', source: 'startup' });
  assert.match(context, /TWOCMD MODE ACTIVE — level: reuse/);
  assert.doesNotMatch(context, /STATUSLINE/);
  assert.equal(fs.readFileSync(path.join(data, '.2cmd-active'), 'utf8'), 'reuse');
  assert.equal(fs.existsSync(path.join(home, '.claude')), false, 'must not touch Claude Code mode');

  for (const [prompt, mode] of [['/2cmd pushback', 'pushback'], ['/2cmd:2cmd scout', 'scout']]) {
    context = runHook('UserPromptSubmit', env, { ...base, hook_event_name: 'UserPromptSubmit', prompt });
    assert.match(context, new RegExp('TWOCMD MODE CHANGED — level: ' + mode));
    assert.match(context, /lazy senior developer/i, 'the new level brings its rules');
    assert.equal(fs.readFileSync(path.join(data, '.2cmd-active'), 'utf8'), mode);
  }

  // Each conversation's mode is kept where the optional panel (zcode/) reads it, and a mode picked there
  // takes effect with the next message, bringing its rules.
  const sessions = path.join(home, '.zcode', '2cmd');
  assert.equal(JSON.parse(fs.readFileSync(path.join(sessions, 'live', 's1.json'), 'utf8')).mode, 'scout');
  fs.mkdirSync(path.join(sessions, 'pending'), { recursive: true });
  fs.writeFileSync(path.join(sessions, 'pending', 's1'), 'hindsight');
  context = runHook('UserPromptSubmit', env, { ...base, hook_event_name: 'UserPromptSubmit', prompt: 'fix the bug' });
  assert.match(context, /TWOCMD MODE CHANGED — level: hindsight/);
  assert.equal(fs.existsSync(path.join(sessions, 'pending', 's1')), false, 'a choice applies once');
  assert.equal(JSON.parse(fs.readFileSync(path.join(sessions, 'live', 's1.json'), 'utf8')).mode, 'hindsight');
  fs.rmSync(home, { recursive: true, force: true });
});
