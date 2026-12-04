const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const OPEN = (process.platform === 'darwin' ? '/usr/bin/open' : process.platform === 'win32' ? 'rundll32' : 'xdg-open')

const opts = { skip: Number(process.versions.node.split('.')[0]) < 24 }; // like the DSH code it uses
const ID = '019a0000-0000-7000-8000-00000000000a';
const OTHER = '019a0000-0000-7000-8000-00000000000b';
const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-codex-panel-')));
process.env.CODEX_HOME = home;
test.after(() => fs.rmSync(home, { recursive: true, force: true }));

const at = s => new Date(Date.UTC(2026, 11, 1, 10, 0, s)).toISOString();
const row = (s, type, payload) => `${JSON.stringify({ timestamp: at(s), type, payload })}\n`;
const tokens = (s, total, input, cached, output) => row(s, 'event_msg', { type: 'token_count', info: {
  total_token_usage: { total_tokens: total },
  last_token_usage: { input_tokens: input, cached_input_tokens: cached, cache_write_input_tokens: 0, output_tokens: output },
}, rate_limits: null });
const record = [
  row(0, 'session_meta', { id: ID, note: 'SECRET' }),
  row(1, 'event_msg', { type: 'task_started', turn_id: 't1' }),
  row(1, 'turn_context', { cwd: '/w', model: 'test-model' }),
  // Chat text that looks like a token count must not be counted.
  row(2, 'response_item', { type: 'message', text: `SECRET "type":"event_msg","payload":{"type":"token_count"` }),
  tokens(3, 1100, 1000, 800, 100),
  tokens(4, 1100, 1000, 800, 100), // repeated when only the limits change
  row(11, 'event_msg', { type: 'task_complete', last_agent_message: 'SECRET' }),
].join('');
const more = row(20, 'event_msg', { type: 'task_started' }) + tokens(21, 2300, 1000, 900, 200) + row(25, 'event_msg', { type: 'turn_aborted' });

function write(id = ID, text = record) {
  const file = path.join(home, 'sessions', '2026', `rollout-${id}.jsonl`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
}
function live(id, data) {
  fs.mkdirSync(path.join(home, '2cmd', 'live'), { recursive: true });
  fs.writeFileSync(path.join(home, '2cmd', 'live', `${id}.json`), JSON.stringify(data));
}

test('统计只取 Token、模型和时间，重复的不算，新增内容接着读', opts, async () => {
  const { createReader } = await import('../codex/stats.mjs');
  const { statsOf } = await import('../dsh/stats.js');
  const file = write();
  const read = createReader();
  assert.ok(!JSON.stringify(read(file)).includes('SECRET'));
  let stats = statsOf(read(file));
  assert.deepEqual([stats.turns, stats.tokens, stats.model, stats.ms, stats.cache.last], [1, 1100, 'test-model', 10000, 80]);
  // A line is counted once it is complete, even when a character is split between two reads.
  const bytes = Buffer.from(row(19, 'response_item', { text: '中文' }) + more);
  fs.appendFileSync(file, bytes.subarray(0, 75));
  read(file);
  fs.appendFileSync(file, bytes.subarray(75));
  stats = statsOf(read(file));
  assert.deepEqual([stats.turns, stats.tokens, stats.ms, stats.cache.last, stats.cache.avg], [2, 2300, 15000, 90, 85]);
  fs.writeFileSync(file, record);
  assert.equal(statsOf(read(file)).turns, 1, 'a replaced file is read from the start');
});

test('只读 Codex 自己文件夹里、属于当前对话的记录', opts, async () => {
  const { recordPath } = await import('../codex/stats.mjs');
  const file = write();
  assert.equal(recordPath(file, ID, home), file);
  assert.equal(recordPath(file, OTHER, home), undefined);
  const outside = path.join(home, `rollout-${ID}.jsonl`);
  fs.writeFileSync(outside, record);
  assert.equal(recordPath(outside, ID, home), undefined);
  const link = path.join(home, 'sessions', `link-${ID}.jsonl`);
  fs.symlinkSync(outside, link);
  assert.equal(recordPath(link, ID, home), undefined, 'a link out of the folder');
  for (const bad of [undefined, 5, '', path.join(home, 'sessions', `no-${ID}.jsonl`)]) assert.equal(recordPath(bad, ID, home), undefined);
});

test('面板的模式、复制、看板和设置都能用，其他请求一律拒绝', opts, async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  const { answer } = await import('../codex/data.mjs');
  const calls = [];
  const system = async (...args) => { calls.push(args); };
  const ask = request => answer({ language: 'zh-CN', ...request }, { system });
  const pending = path.join(home, '2cmd', 'pending', ID);

  const { t: texts, pack } = await ask({ op: 'start' });
  assert.equal(pack, 'zh-Hans');
  assert.equal(texts.scout, '找对标');
  assert.match(texts.footer, /Codex/);
  assert.equal((await ask({ op: 'state', id: OTHER })).mode, null, 'the plugin has not run there');

  live(ID, { mode: 'reuse', transcript: write(), cwd: '/work/shop' });
  let state = await ask({ op: 'state', id: ID });
  assert.deepEqual([state.mode, state.pending, state.cells[1][1], state.cells[2][1]], ['reuse', null, '1.1k', '80%']);
  assert.deepEqual(state.buttons.map(b => b.text), ['$2cmd:2cmd-review fix', '$2cmd:2cmd-review commit', '$2cmd:2cmd-review push']);
  assert.equal((await ask({ op: 'mode', id: ID, mode: 'scout' })).pending, 'scout');
  assert.equal(fs.readFileSync(pending, 'utf8'), 'scout');
  assert.equal((await ask({ op: 'mode', id: ID, mode: 'reuse' })).pending, null, 'picking the current mode cancels');
  assert.ok(!fs.existsSync(pending));
  live(ID, { mode: 'hindsight', transcript: write(), cwd: '/work/shop' });
  await ask({ op: 'state', id: ID });
  live(ID, { mode: 'off', transcript: write(), cwd: '/work/shop' });
  assert.equal((await ask({ op: 'state', id: ID })).resume, 'hindsight');

  await ask({ op: 'copy', id: ID });
  await ask({ op: 'board' });
  assert.deepEqual(calls.map(call => call[0]), ['/usr/bin/pbcopy', OPEN]); // the board opens with each system's own command
  assert.match(calls[0][2], /\| Token \| 1\.1k/);
  const board = fs.readFileSync(calls[1][1][0], 'utf8');
  assert.match(board, /"project":"shop"/);
  assert.ok(![calls[0][2], board, JSON.stringify(state)].some(text => text.includes('SECRET')));

  assert.equal((await ask({ op: 'settings' })).buttons.length, 3);
  const buttons = [{ kind: 'prompt', label: '写脚本', text: '写一个脚本' }, { kind: 'none' }, { kind: 'copy' }];
  assert.deepEqual((await ask({ op: 'change', change: { buttons } })).buttons, buttons);
  assert.equal((await ask({ op: 'state', id: ID })).buttons[0].text, '写一个脚本');

  // The language chosen in the settings wins over the app's; 'auto' goes back to the app's.
  assert.equal((await ask({ op: 'settings' })).language, 'auto');
  assert.equal((await ask({ op: 'change', change: { language: 'ja' } })).language, 'ja');
  assert.equal((await ask({ op: 'start' })).pack, 'ja');
  await ask({ op: 'change', change: { language: 'auto' } });
  assert.equal((await ask({ op: 'start' })).pack, 'zh-Hans');

  for (const bad of [undefined, {}, { op: 'state' }, { op: 'state', id: '../x' }, { op: 'mode', id: ID, mode: 'review' }, { op: 'mode', id: ID }, { op: 'eval', id: ID }, { op: 'change', change: { currency: 'XXX' } }, { op: 'change', change: { language: 'xx' } }, { op: 'change' }]) {
    await assert.rejects(answer(bad, { system }), /refused/, JSON.stringify(bad));
  }
  assert.equal(calls.length, 2);
});
