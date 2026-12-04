#!/usr/bin/env node
// Antigravity: .antigravity-plugin/plugin.json and hooks.json at the plugin root. Runs each hook command the way
// Antigravity does (from the plugin folder, its JSON on stdin) and reads injectSteps back.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const readJSON = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const hooks = readJSON('hooks.json');

function setup() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-agy-'));
  const env = { ...process.env, HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: path.join(home, '.config'), TWOCMD_DEFAULT_MODE: 'reuse', TWOCMD_MAP: '0' };
  for (const key of ['CLAUDE_PROJECT_DIR', 'CLAUDE_PLUGIN_ROOT', 'CLAUDE_CONFIG_DIR', 'COPILOT_PLUGIN_DATA', 'QODER_SESSION_ID', 'CODEBUDDY_PLUGIN_ROOT', 'CURSOR_VERSION', 'ZCODE_PLUGIN_ROOT', 'TWOCMD_HOST']) delete env[key];
  env.PLUGIN_DATA = path.join(home, 'plugin-data'); // Antigravity may set it; this must not look like Codex
  return { home, env };
}

function runHook(event, env, input) {
  const result = spawnSync(hooks['2cmd'][event][0].command, { shell: true, cwd: root, env, input: JSON.stringify({ hookEventName: event, ...input }), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const steps = JSON.parse(result.stdout).injectSteps;
  return steps ? steps.map(step => step.systemMessage.systemMessage).join('\n') : '';
}

test('manifest and hooks use what Antigravity reads', () => {
  const manifest = readJSON('.antigravity-plugin/plugin.json');
  assert.equal(manifest.name, '2cmd');
  assert.equal(manifest.version, readJSON('package.json').version);
  assert.ok(fs.existsSync(path.join(root, manifest.logo)));
  const { command, args } = readJSON('mcp_config.json').mcpServers.panel;
  assert.equal(command, 'node');
  assert.deepEqual(args, ['${PLUGIN_ROOT}/antigravity/server.mjs']);
  assert.ok(fs.existsSync(args[0].replace('${PLUGIN_ROOT}', root)));
  assert.deepEqual(Object.keys(hooks['2cmd']).sort(), ['PreInvocation', 'SessionStart']);
  for (const handlers of Object.values(hooks['2cmd'])) assert.match(handlers[0].command, /^node \.\/hooks\/2cmd-antigravity\.js$/);
});

test('rules at the start and on a mode change, once per message', () => {
  const { home, env } = setup();
  const base = { conversationId: 'c1', cwd: home };
  assert.match(runHook('SessionStart', env, base), /TWOCMD MODE ACTIVE — level: reuse/);

  const pushback = { ...base, lastUserInput: '/2cmd pushback', invocationNum: 0 };
  assert.match(runHook('PreInvocation', env, pushback), /TWOCMD MODE CHANGED — level: pushback[\s\S]*lazy senior developer/i);
  // Steps stay in the conversation: the next model calls of the same reply add nothing.
  assert.equal(runHook('PreInvocation', env, { ...pushback, invocationNum: 1 }), '');
  assert.equal(runHook('PreInvocation', env, { ...base, lastUserInput: 'fix the login bug' }), '');
  assert.match(runHook('PreInvocation', env, { ...base, lastUserInput: 'stop 2cmd' }), /TWOCMD MODE OFF/);

  // The conversation's mode is kept in ~/.gemini/2cmd, and a conversation opened again keeps it.
  assert.equal(JSON.parse(fs.readFileSync(path.join(home, '.gemini', '2cmd', 'live', 'c1.json'), 'utf8')).mode, 'off');
  runHook('PreInvocation', env, { ...base, lastUserInput: '/2cmd hindsight' });
  assert.match(runHook('SessionStart', env, base), /TWOCMD MODE ACTIVE — level: hindsight/);
  assert.equal(fs.existsSync(path.join(home, '.codex')), false, 'PLUGIN_DATA must not make it Codex');
  fs.rmSync(home, { recursive: true, force: true });
});

test('input from another tool gets nothing', () => {
  const { home, env } = setup();
  assert.equal(runHook('SessionStart', env, { session_id: 'x', hookEventName: undefined }), '');
  fs.rmSync(home, { recursive: true, force: true });
});
