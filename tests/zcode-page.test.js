// Runs the real pipe, page script and data layer in headless Chrome, on a mock page shaped like ZCode's (its data-testid
// and data-* attributes, measured in ZCode 4.1.2), with a usage database like ZCode's.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const oldNode = Number(process.versions.node.split('.')[0]) < 24;
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(file => file && fs.existsSync(file));
const ID = 'sess_019a0000-0000-7000-8000-00000000000c';

const mock = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
.relative{position:relative}body{margin:0;font:14px sans-serif;background:#181818;color:#eee}button{height:28px;border:0;background:none;color:inherit;font:inherit}
aside{position:fixed;inset:0 auto 0 0;width:250px}aside button{display:flex;gap:8px;align-items:center}svg{width:16px;height:16px}
#pane{position:fixed;left:260px;right:8px;top:0;bottom:0;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:12px}
#box{position:relative;display:flex;flex-direction:column;gap:12px;padding:12px;overflow:hidden;border-radius:16px;background:#303030}
#editor{min-height:40px;max-height:160px;overflow-y:auto}.tb{display:flex;align-items:flex-end;gap:12px}
[data-composer-leading-actions]{display:flex;flex:1;min-width:0}[data-composer-trailing-actions]{margin-left:auto;display:flex}[data-composer-trailing-actions]>div{display:flex}
</style><body>
<aside data-testid="sidebar" data-workspace-sidebar-panel data-panel><div data-testid="sidebar-primary-navigation"><div data-testid="task-new-button"></div><button>自动化</button>
<button class="nav" data-slot="button" data-variant="ghost" data-size="lg" data-testid="plugin-store-sidebar-open"><svg class="lucide size-4"></svg>插件市场</button></div></aside>
<div id="pane" data-panel data-session-pane-root data-session-id="${ID}"><div id="timeline"></div>
<div data-testid="v4-composer"><input class="hidden" hidden><div id="surface"><form class="relative"><div></div>
<div id="box" data-composer-layout="stacked">
<div style="display:contents"><div class="relative"><div class="relative"><div id="editor" contenteditable="true" data-testid="v4-composer-input" style="line-height:20px"><p style="margin:0"><br></p></div><div id="hint" style="position:absolute;left:0;top:0;line-height:20px">提出后续修改要求</div></div></div></div>
<div class="tb"><div data-composer-leading-actions><div style="display:flex"><button data-testid="chat-attachment-button">+</button><button data-testid="chat-mode-select-trigger">完全访问</button></div></div>
<div data-composer-trailing-actions><div><span style="display:flex"><button data-testid="chat-model-select-trigger">模型</button></span><span><button data-testid="v4-composer-voice-input">语音</button></span><button data-testid="v4-composer-send">发送</button></div></div></div>
</div></form></div></div></div></body></html>`;

function usageDatabase(file) {
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(file);
  db.exec(`CREATE TABLE turn_usage (session_id text, turn_id text, started_at integer, completed_at integer, status text);
    CREATE TABLE model_usage (session_id text, turn_id text, model_id text, started_at integer, completed_at integer, status text,
      input_tokens integer, output_tokens integer, cache_creation_input_tokens integer, cache_read_input_tokens integer);
    CREATE TABLE message (session_id text, data text);`);
  db.prepare('INSERT INTO turn_usage VALUES (?, ?, ?, ?, ?)').run(ID, 't1', 1000, 5000, 'completed');
  db.prepare('INSERT INTO turn_usage VALUES (?, ?, ?, ?, ?)').run(ID, 't2', 9000, null, 'running');
  db.prepare('INSERT INTO model_usage VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(ID, 't1', 'deepseek-v4-pro', 1000, 4000, 'completed', 2000, 500, 0, 1500);
  db.prepare('INSERT INTO model_usage VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(ID, 't2', 'deepseek-v4-pro', 9000, null, 'running', 0, 0, 0, 0);
  db.prepare('INSERT INTO message VALUES (?, ?)').run(ID, 'PRIVATE CHAT TEXT');
  db.close();
}

test('ZCode：单行、对话里的面板、左侧菜单和用量', { skip: (oldNode && 'needs Node 24') || (!chrome && 'needs Chrome'), timeout: 90000 }, async (t) => {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-zcode-page-')));
  process.env.HOME = home; // ZCode's folders are under the home folder
  t.mock.method(globalThis, 'fetch', () => Promise.reject(new Error('offline test')));
  fs.mkdirSync(path.join(home, '.zcode', '2cmd', 'live'), { recursive: true });
  fs.mkdirSync(path.join(home, '.zcode', 'cli', 'db'), { recursive: true });
  fs.writeFileSync(path.join(home, '.zcode', '2cmd', 'live', `${ID}.json`), JSON.stringify({ mode: 'reuse', cwd: '/w' }));
  usageDatabase(path.join(home, '.zcode', 'cli', 'db', 'db.sqlite'));
  fs.writeFileSync(path.join(home, 'mock.html'), mock);
  const url = pathToFileURL(path.join(home, 'mock.html')).href;

  const { connect, addScript } = await import('../codex/pipe.mjs');
  const { answer } = await import('../zcode/data.mjs');
  const mouse = '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4';
  const app = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--use-mock-keychain', '--password-store=basic', '--no-sandbox', mouse, `--user-data-dir=${path.join(home, 'profile')}`, '--window-size=1100,700', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const exited = new Promise(resolve => app.on('exit', resolve));
  t.after(async () => {
    app.kill();
    await exited;
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });

  const browser = connect(app.stdio[3], app.stdio[4]);
  const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  await addScript(browser, {
    allow: address => address === url,
    source: `(${read('codex/page.js')})(${JSON.stringify({ css: read('codex/panel.css') + read('zcode/layout.css'), protocol: 'file:', host: 'zcode', logo: read('assets/icon.svg') })});
(${read('codex/app-page.js')})(${JSON.stringify({ host: 'zcode', logo: read('assets/icon.svg') })})`,
    answer: request => (request?.op === 'update' ? { current: '0.0.1' } : answer({ ...request, language: 'zh-CN' }, { system: async () => {} })), // no network in tests
  });

  const { targetId } = await browser.ask('Target.createTarget', { url });
  const { sessionId } = await browser.ask('Target.attachToTarget', { targetId, flatten: true });
  const page = async (expression) => {
    const { result, exceptionDetails } = await browser.ask('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
    assert.ok(!exceptionDetails, `${expression}: ${exceptionDetails?.exception?.description}`);
    return result.value;
  };
  const until = async (expression, what = expression) => {
    for (let i = 0; i < 80; i++) {
      if (await page(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.fail(`never true: ${what}`);
  };

  // The panel sits right above ZCode's message box, with the four stats from the usage tables.
  await until(`document.querySelectorAll('.twocmd-stats>div').length === 4`);
  assert.equal(await page(`document.querySelector('#surface').previousElementSibling.className`), 'twocmd twocmd-panel');
  const cells = await page(`[...document.querySelectorAll('.twocmd-stats strong')].map(n => n.textContent)`);
  assert.equal(cells[1], '2.5k', 'tokens of the finished call; the running one is left out');
  assert.equal(cells[2], '75%', 'cache hit rate: 1500 of 2000 input tokens');
  assert.equal(cells[3], '4s');

  // One line, with permission and model under the box.
  await until(`document.querySelector('#box').dataset.twocmd === 'zcode'`);
  const layout = await page(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return {
    height: r('#box').height, bottom: r('#box').bottom, mode: r('[data-testid=chat-mode-select-trigger]').top, model: r('[data-testid=chat-model-select-trigger]').top,
    editor: r('#editor').left, add: r('[data-testid=chat-attachment-button]').right, send: r('[data-testid=v4-composer-send]').left, editorRight: r('#editor').right } })()`);
  assert.ok(layout.height <= 48, JSON.stringify(layout));
  assert.ok(layout.mode >= layout.bottom && layout.model >= layout.bottom, JSON.stringify(layout));
  assert.ok(layout.add <= layout.editor && layout.editorRight <= layout.send, JSON.stringify(layout));
  // The text line sits in the middle of the row, level with the buttons (ZCode pins its placeholder to the editor's top).
  const middle = await page(`(() => { const m = s => { const r = document.querySelector(s).getBoundingClientRect(); return r.top + r.height / 2 }; return Math.max(Math.abs(m('#editor') - m('[data-testid=v4-composer-send]')), Math.abs(m('#hint') - m('[data-testid=v4-composer-send]'))) })()`);
  assert.ok(Math.abs(middle) <= 1, String(middle) + await page(`JSON.stringify(['#box','#editor','#hint','[data-testid=v4-composer-send]','#editor>p'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [s, r.top, r.height] }))`));

  // A mode picked on the panel waits in ZCode's 2Cmd folder for the next message.
  await page(`document.querySelector('.twocmd-panel [data-key=pushback]').click()`);
  await until(`document.querySelector('.twocmd-panel [data-key=pushback]').getAttribute('aria-pressed') === 'true'`);
  assert.equal(fs.readFileSync(path.join(home, '.zcode', '2cmd', 'pending', ID), 'utf8'), 'pushback');

  // Review puts ZCode's skill command in the box; nothing is sent.
  await page(`[...document.querySelectorAll('.twocmd-panel button')].find(b => b.textContent === '审改').click()`);
  await until(`document.querySelector('#editor').textContent.trim() === '/2cmd-review fix'`);

  // A 2Cmd item after 插件市场 in the left menu, drawn like it with 2Cmd's icon, opens the 2Cmd page with the settings (no tools: ZCode runs only its own agent).
  assert.deepEqual(await page(`(() => { const b = document.querySelector('[data-twocmd-menu]'); return [b.previousElementSibling.dataset.testid, b.textContent, b.className, b.querySelector('svg').getAttribute('viewBox')] })()`),
    ['plugin-store-sidebar-open', '2Cmd', 'nav', '0 0 140 140']);
  await page(`document.querySelector('[data-twocmd-menu]').click()`);
  await until(`document.querySelector('#twocmd-apppage:not([hidden]) .twocmd-settings input[role=switch]') !== null`);
  assert.deepEqual(await page(`(() => { const p = document.getElementById('twocmd-apppage'); return [p.querySelector('h1').textContent, p.querySelectorAll('.twocmd-tool').length, document.querySelector('[data-twocmd-menu]').getAttribute('aria-pressed'), !!document.querySelector('dialog[open]')] })()`),
    ['2Cmd', 0, 'true', false]);
  // Under the switch, check for updates: nothing is read until it is clicked; with no answer it offers 2Cmd's site.
  const update = `document.querySelectorAll('#twocmd-apppage .twocmd-settings > *')[1]`;
  assert.equal(await page(`${update}.textContent`), '更新新版本发布在 2cmd.dev，到网站复制安装命令重新安装即可。检查更新');
  await page(`${update}.querySelector('button').click()`);
  await until(`${update}.querySelector('button').textContent === '打开 2cmd.dev'`);
  assert.equal(await page(`${update}.querySelector('small').textContent`), '没能检查更新，可以直接去 2cmd.dev 看看。');
  await page(`document.querySelector('[data-testid=plugin-store-sidebar-open]').click()`);
  await page(`document.querySelector('[data-twocmd-menu]').click()`);
  // Another sidebar item leaves the page.
  await page(`document.querySelector('[data-testid=plugin-store-sidebar-open]').click()`);
  assert.deepEqual(await page(`[document.getElementById('twocmd-apppage').hidden, document.querySelector('[data-twocmd-menu]').getAttribute('aria-pressed')]`), [true, 'false']);

  // The panel is drawn like ZCode's box, in its colour: ZCode's message area floats over the conversation.
  await page(`document.documentElement.style.setProperty('--color-input', 'rgb(43, 43, 43)')`);
  assert.equal(await page(`getComputedStyle(document.querySelector('.twocmd-panel')).backgroundColor`), 'rgb(43, 43, 43)');

  // The row under the box uses ZCode's empty strip at the bottom, but is never cut off.
  const gap = await page(`innerHeight - document.querySelector('[data-testid=chat-mode-select-trigger]').getBoundingClientRect().bottom`);
  assert.ok(gap >= 0 && gap <= 8, String(gap));

  // The new-task page keeps ZCode's own box, with no panel.
  await page(`document.querySelector('#timeline').dataset.testid = 'chat-empty'; document.querySelector('#pane').append(document.createElement('i'))`);
  await until(`!document.querySelector('.twocmd-panel') && !document.querySelector('#box').hasAttribute('data-twocmd')`, 'new-task page: ZCode\'s own look');
});
