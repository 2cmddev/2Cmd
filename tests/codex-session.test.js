const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const A = '019a0000-0000-7000-8000-00000000000a';
const B = '019a0000-0000-7000-8000-00000000000b';

function setup(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-codex-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const env = { ...process.env, HOME: dir, USERPROFILE: dir, CODEX_HOME: dir, CLAUDE_CONFIG_DIR: path.join(dir, 'claude'), XDG_CONFIG_HOME: path.join(dir, 'config'), APPDATA: path.join(dir, 'config'), PLUGIN_DATA: path.join(dir, 'plugin'), TWOCMD_MAP: '0' };
  for (const key of ['CLAUDE_PROJECT_DIR', 'CLAUDE_PLUGIN_ROOT', 'COPILOT_PLUGIN_DATA', 'QODER_SESSION_ID', 'CODEBUDDY_PLUGIN_ROOT', 'CURSOR_VERSION', 'TWOCMD_DEFAULT_MODE', 'TWOCMD_SUBAGENT_MATCHER']) delete env[key];
  const run = (hook, data) => spawnSync(process.execPath, [path.join(root, 'hooks', hook)], { env, input: JSON.stringify(data), encoding: 'utf8' }).stdout;
  const live = path.join(dir, '2cmd', 'live');
  return {
    dir,
    start: (id, source = 'startup', more) => run('2cmd-activate.js', { session_id: id, source, ...more }),
    send: (id, prompt, more) => run('2cmd-mode-tracker.js', { session_id: id, prompt, ...more }),
    subagent: id => run('2cmd-subagent.js', { session_id: id, agent_id: 'child', agent_type: 'worker' }),
    saved: id => JSON.parse(fs.readFileSync(path.join(live, `${id}.json`), 'utf8')),
    files: () => fs.readdirSync(live),
    choose: (id, mode) => {
      fs.mkdirSync(path.join(dir, '2cmd', 'pending'), { recursive: true });
      fs.writeFileSync(path.join(dir, '2cmd', 'pending', id), mode);
    },
  };
}

test('Codex 的每个对话各用自己的模式，子任务也跟着自己的对话', (t) => {
  const s = setup(t);
  s.start(A);
  s.start(B);
  s.choose(A, 'scout');
  assert.match(s.send(A, '做一个页面'), /level: scout/);
  s.send(B, '/2cmd off');
  assert.equal(s.saved(A).mode, 'scout');
  assert.equal(s.saved(B).mode, 'off');
  assert.match(s.subagent(A), /level: scout/);
  assert.equal(s.subagent(B), '');
  assert.match(s.start(A, 'compact'), /level: scout/);
  assert.equal(s.start(B, 'compact'), '');
});

test('重新打开 Codex 对话会保留模式，新对话用默认模式', (t) => {
  const s = setup(t);
  s.start(A);
  s.send(A, '/2cmd hindsight');
  assert.match(s.start(A, 'resume'), /level: hindsight/);
  assert.match(s.start(B, 'resume'), /level: reuse/, 'nothing saved: the default');
  assert.match(s.start(A, 'clear'), /level: reuse/);
});

test('只保存模式、记录文件和目录；子任务不会覆盖，编号也不能指向其他文件', (t) => {
  const s = setup(t);
  s.start(A, 'startup', { transcript_path: null, cwd: '/work' });
  s.send(A, 'SECRET text', { transcript_path: '/log/a.jsonl', cwd: '/work' });
  assert.deepEqual(s.saved(A), { mode: 'reuse', transcript: '/log/a.jsonl', cwd: '/work' });
  s.send(A, 'task', { transcript_path: '/log/child.jsonl', cwd: '/child', agent_id: 'child' });
  assert.deepEqual(s.saved(A), { mode: 'reuse', transcript: '/log/a.jsonl', cwd: '/work' });
  for (const bad of ['../x', 'a/b', '', 'x'.repeat(101), 5]) s.start(bad);
  assert.deepEqual(s.files(), [`${A}.json`]);
});
