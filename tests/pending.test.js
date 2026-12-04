const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');

function setup(t, initial = 'reuse') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-pending-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const flag = path.join(dir, '.2cmd-active');
  const env = { ...process.env, HOME: dir, USERPROFILE: dir, CLAUDE_CONFIG_DIR: dir };
  for (const key of ['CLAUDE_PROJECT_DIR', 'CLAUDE_PLUGIN_ROOT', 'PLUGIN_DATA', 'COPILOT_PLUGIN_DATA', 'QODER_SESSION_ID', 'CODEBUDDY_PLUGIN_ROOT', 'CURSOR_VERSION']) delete env[key];
  fs.writeFileSync(flag, initial);
  fs.mkdirSync(path.join(dir, '2cmd-pending'));
  const file = (id) => path.join(dir, '2cmd-pending', id);
  return {
    dir,
    file,
    choose: (id, mode) => fs.writeFileSync(file(id), mode),
    level: () => (fs.existsSync(flag) ? fs.readFileSync(flag, 'utf8') : 'off'),
    send: (id, prompt) => spawnSync(process.execPath, [path.join(root, 'hooks/2cmd-mode-tracker.js')], {
      env, input: JSON.stringify({ session_id: id, prompt }), encoding: 'utf8',
    }).stdout,
  };
}

test('选择随下一条普通消息生效，规则一起发送，而且只生效一次', (t) => {
  const s = setup(t);
  s.choose('s1', 'pushback');
  const out = s.send('s1', '修复登录');
  assert.match(out, /^TWOCMD MODE CHANGED — level: pushback/);
  assert.match(out, /The smallest complete change[\s\S]*Also question the request/);
  assert.equal(s.level(), 'pushback');
  assert.ok(!fs.existsSync(s.file('s1')));
  assert.equal(s.send('s1', '继续'), '');
});

test('hindsight 只发自己的规则，off 会说明停用之前的规则', (t) => {
  const s = setup(t);
  s.choose('s1', 'hindsight');
  const hindsight = s.send('s1', '继续');
  assert.match(hindsight, /the way you would without this skill/);
  assert.doesNotMatch(hindsight, /The smallest complete change/);
  s.choose('s1', 'off');
  assert.match(s.send('s1', '继续'), /^TWOCMD MODE OFF[\s\S]*do not use any 2Cmd rules/);
  assert.equal(s.level(), 'off');
});

test('一个会话的选择不会被其他会话使用', (t) => {
  const s = setup(t);
  s.choose('s1', 'pushback');
  assert.equal(s.send('s2', '继续'), '');
  assert.equal(s.level(), 'reuse');
  assert.ok(fs.existsSync(s.file('s1')));
});

test('输入的切换命令优先；查询档位不影响选择', (t) => {
  const s = setup(t);
  s.choose('s1', 'pushback');
  s.send('s1', '/2cmd');
  assert.ok(fs.existsSync(s.file('s1')));
  s.send('s1', '/2cmd:2cmd hindsight');
  assert.equal(s.level(), 'hindsight');
  assert.ok(!fs.existsSync(s.file('s1')));
  s.choose('s1', 'pushback');
  s.send('s1', 'stop 2cmd');
  assert.equal(s.level(), 'off');
  assert.ok(!fs.existsSync(s.file('s1')));
});

test('找对标可以在面板选择、用命令切换，也能设为默认', (t) => {
  const s = setup(t);
  s.choose('s1', 'scout');
  assert.match(s.send('s1', '继续'), /level: scout/);
  assert.equal(s.level(), 'scout');
  s.send('s1', '/2cmd reuse');
  s.send('s1', '/2cmd scout');
  assert.equal(s.level(), 'scout');
  assert.match(s.send('s1', '/2cmd default scout'), /new sessions start in scout/);
});

test('审查命令也会让选择生效', (t) => {
  const s = setup(t);
  s.choose('s1', 'pushback');
  assert.match(s.send('s1', '/2cmd:2cmd-review'), /level: pushback/);
});

test('已取消或无效的选择不生效，会话 ID 也不能指向其他文件', (t) => {
  const s = setup(t);
  for (const bad of ['', 'review', 'pushback; rm']) {
    s.choose('s1', bad);
    assert.equal(s.send('s1', '继续'), '');
  }
  fs.writeFileSync(path.join(s.dir, 'outside'), 'pushback');
  assert.equal(s.send('../outside', '继续'), '');
  assert.ok(fs.existsSync(path.join(s.dir, 'outside')));
  assert.equal(s.level(), 'reuse');
});
