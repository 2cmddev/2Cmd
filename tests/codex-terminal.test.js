// The Codex CLI panel's pure parts (codex/terminal.mjs): screen filter, input split and layout.
const test = require('node:test');
const assert = require('node:assert');
const { strings } = require('../dsh/bundle.json');

const load = () => import('../codex/terminal.mjs');

test('Codex keeps its scroll region out of the panel rows, and drawing waits for a safe point', async () => {
  const { createScreenFilter } = await load();
  const screen = createScreenFilter(() => 28);
  assert.equal(screen.filter(Buffer.from('\x1b[?1049h\x1b[r')).toString(), '\x1b[?1049h\x1b[1;28r');
  assert.equal(screen.filter(Buffer.from('\x1b[3;40r')).toString(), '\x1b[3;28r');
  assert.ok(screen.flags.alt && screen.flags.clear);
  screen.flags.clear = false;
  screen.filter(Buffer.from('\x1b[5;1H\x1b[J'));
  assert.ok(screen.flags.clear, 'clearing below the cursor reaches the panel too');
  screen.filter(Buffer.from('\x1b[5;1H\xe4', 'latin1'));
  assert.equal(screen.safe(), false, 'half a character');
  screen.filter(Buffer.from('\xb8\xad\x1b]8;;http://x', 'latin1'));
  assert.equal(screen.safe(), false, 'inside a hyperlink sequence');
  screen.filter(Buffer.from('\x07\x1b7'));
  assert.equal(screen.safe(), false, 'between Codex\'s cursor save and restore');
  screen.filter(Buffer.from('\x1b8\x1b[?2004h'));
  assert.ok(screen.safe() && screen.flags.paste);
  screen.filter(Buffer.from('\x1b[?2026h\x1b_never closed'));
  assert.equal(screen.safe(), false);
  assert.ok(screen.settle(), 'reports what was left open');
  assert.ok(screen.safe() && screen.settle() === null, 'and is safe again');
});

test('clicks and the shortcut over the panel are the panel\'s; everything else goes to Codex', async () => {
  const { splitInput } = await load();
  const { forward, actions } = splitInput('a\x1b[<0;31;29M\x1b[<0;31;29m\x1b[<0;5;3M\x1c\x1b[92;5:3u', 28, true);
  assert.equal(forward, 'a\x1b[<0;5;3M');
  assert.deepEqual(actions, [{ click: 31, row: 0 }, { shortcut: true }]);
  assert.equal(splitInput('\x1c', 28, false).forward, '\x1c', 'no panel, nothing taken');
});

test('the layout fits the window and its click areas match what is shown', async () => {
  const { layout, width } = await load();
  const t = { ...strings['zh-Hans'], waiting: '…' };
  const data = { mode: 'reuse', pending: 'pushback', cells: [['花费', '$1']], buttons: [{ kind: 'fix', text: '$2cmd:2cmd-review fix' }, { kind: 'none' }] };
  const { rows, hits } = layout(t, data, 100);
  const plain = rows[0].replace(/\x1b\[[\d;]*m/g, '');
  for (const hit of hits) {
    const label = hit.action.toggle ? ' 2Cmd ▸ ' : hit.action.mode ? ` ${hit.action.mode === 'off' ? t.modeOff : t[hit.action.mode]} ` : hit.action.board ? `[${t.board}]` : hit.action.button.kind === 'copy' ? `[${t.copy}]` : `[${t.reviewFix}]`;
    const before = [...plain].reduce((acc, ch) => (acc.w < hit.from - 1 ? { w: acc.w + width(ch), s: acc.s + ch } : acc), { w: 0, s: '' }).s;
    assert.ok(plain.slice(before.length).startsWith(label), label);
    assert.equal(hit.to - hit.from + 1, width(label));
  }
  assert.equal(hits.filter(hit => hit.action.button).length, 2, 'hidden buttons are not drawn; Copy is always there');
  assert.ok(layout(t, data, 30).rows.every(row => width(row) <= 29));
  const open = layout(t, { ...data, model: 'gpt-x', cells: [['花费', '$1', '上轮 $0.1'], ['Token', '2k', '3 轮']] }, 100, '', true);
  const { OPEN_ROWS } = await load();
  assert.equal(open.rows.length, OPEN_ROWS, 'open panel keeps its height');
  assert.match(open.rows[1], /gpt-x/);
  assert.ok(open.hits.some(hit => hit.row === 0 && hit.action.board), 'board on the first row, with the review buttons');
  assert.ok(open.hits.some(hit => hit.row === 0 && hit.action.toggle));
  assert.equal(layout(t, null, 60, '', true).rows.length, OPEN_ROWS, 'and before the conversation is known');
});
