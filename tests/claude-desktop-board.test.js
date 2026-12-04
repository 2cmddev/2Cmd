const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

test('Claude Code dashboard summarizes local session records without message text', async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-claude-board-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const folder = path.join(root, 'projects', 'example');
  fs.mkdirSync(folder, { recursive: true });
  const cwd = path.join(root, 'example');
  const user = { timestamp: '2026-12-04T01:00:00Z', type: 'user', cwd, message: { content: 'PRIVATE_PROMPT' } };
  const assistant = { timestamp: '2026-12-04T01:00:04Z', type: 'assistant', cwd, message: { id: 'm1', model: 'test', content: 'PRIVATE_REPLY', usage: { input_tokens: 19, output_tokens: 5 } } };
  fs.writeFileSync(path.join(folder, 'session.jsonl'), [user, assistant].map(JSON.stringify).join('\n') + '\n');

  const { claudeBoard } = await import('../claude-desktop/board.mjs');
  const html = claudeBoard(root, 'zh-CN');
  const data = JSON.parse(html.match(/id="board-data">([^<]+)<\/script>/)[1]);
  assert.deepEqual(data.tasks.map(({ project, turns, tokens }) => ({ project, turns, tokens })), [{ project: 'example', turns: 1, tokens: 24 }]);
  assert.match(html, /<footer>数据来自 Claude Code 本地会话/);
  assert.doesNotMatch(html, /PRIVATE_PROMPT|PRIVATE_REPLY/);
});

test('Windows board paths are passed as data to the browser launcher', async () => {
  const { windowsBoardCommand } = await import('../hooks/band/windows-board.mjs');
  const file = String.raw`C:\Users\O'Neil & Co\board.html`;
  const { argv, env } = windowsBoardCommand(file);
  assert.equal(env.TWOCMD_BOARD_FILE, file);
  assert.equal(argv.join(' ').includes(file), false);
  assert.match(argv.at(-1), /\$env:TWOCMD_BOARD_FILE/);
});
