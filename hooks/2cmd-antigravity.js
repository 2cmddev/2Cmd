#!/usr/bin/env node
// 2cmd — Antigravity hook entry (hooks.json at the plugin root runs it for SessionStart and PreInvocation).
// It hands Antigravity's input to 2Cmd's own hooks and turns their answer into injectSteps.
// Injected steps stay in the conversation, so rules go in only at the start and when the mode changes.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { createHash } = require('crypto');
const { spawnSync } = require('child_process');

const none = () => { fs.writeSync(1, '{}'); process.exit(0); };

let data;
try {
  data = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^﻿/, ''));
} catch (e) {
  none();
}
// Only Antigravity's shape: another tool that reads a root hooks.json gets nothing.
const id = data && data.conversationId;
if (typeof id !== 'string' || !/^[\w-]{1,100}$/.test(id)) none();

const data2cmd = path.join(os.homedir(), '.gemini', '2cmd');
let script;
let input;
if (data.hookEventName === 'SessionStart') {
  // A conversation opened again keeps the mode it had.
  const known = fs.existsSync(path.join(data2cmd, 'live', id + '.json'));
  script = '2cmd-activate.js';
  input = { session_id: id, cwd: data.cwd, source: known ? 'resume' : 'startup' };
} else if (data.hookEventName === 'PreInvocation') {
  // This runs before every model call, several times in one reply. Each message is looked at once.
  const prompt = typeof data.lastUserInput === 'string' ? data.lastUserInput : '';
  const seen = path.join(data2cmd, 'seen', id);
  const mark = createHash('sha256').update(prompt).digest('hex');
  try {
    if (fs.readFileSync(seen, 'utf8') === mark) none();
  } catch (e) { /* first message */ }
  try {
    fs.mkdirSync(path.dirname(seen), { recursive: true, mode: 0o700 });
    fs.writeFileSync(seen, mark, { mode: 0o600 });
  } catch (e) {
    none(); // without the mark every model call would add the rules again
  }
  script = '2cmd-mode-tracker.js';
  input = { session_id: id, cwd: data.cwd, prompt };
} else {
  none();
}

const run = spawnSync(process.execPath, [path.join(__dirname, script)], {
  input: JSON.stringify(input),
  env: { ...process.env, TWOCMD_HOST: 'antigravity' },
  encoding: 'utf8',
  timeout: 10000,
});
let context = '';
try {
  context = JSON.parse(run.stdout).hookSpecificOutput.additionalContext || '';
} catch (e) { /* nothing to add */ }
fs.writeSync(1, JSON.stringify(context
  ? { injectSteps: [{ systemMessage: { systemMessage: context, metadata: { source: '2cmd' } } }] }
  : {}));
