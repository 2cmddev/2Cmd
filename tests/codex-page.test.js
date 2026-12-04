// Runs the real pipe, page script and data layer in headless Chrome, on a mock page with Codex's data-* attributes.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const OPEN = (process.platform === 'darwin' ? '/usr/bin/open' : process.platform === 'win32' ? 'rundll32' : 'xdg-open')

const oldNode = Number(process.versions.node.split('.')[0]) < 24;
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(file => file && fs.existsSync(file));
const ID = '019a0000-0000-7000-8000-00000000000c';

const mock = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>
p{margin:0}body{margin:0;font:14px sans-serif;background:#181818;color:#eee}button{height:28px;border:0;background:none;color:inherit;font:inherit}
aside{position:fixed;inset:0 auto 0 0;width:52px}nav>div{display:flex;flex-direction:column}nav button{width:36px;height:36px}
main{position:fixed;left:60px;right:8px;bottom:0;padding-bottom:16px;overflow:hidden auto}#drop{display:flex;flex-direction:column}.s{border-radius:20px;background:#303030}
.g{display:grid;grid-template-columns:auto 1fr;grid-template-areas:"i i" "l t";padding:8px;row-gap:8px}
.i{grid-area:i}[data-composer-input]{min-height:44px}.l{grid-area:l;display:flex}.t{grid-area:t;display:flex;justify-content:flex-end}.t>div{display:flex}
</style><body>
<aside data-app-shell-left-panel-appearance><nav data-app-navigation-rail><div><div></div>
<button class="rail" data-color="ghost" data-size="lg" data-sidebar-destination="home" data-state="open"><span class="in"><svg width="20" height="20"></svg></span></button>
<button class="rail" data-color="ghost" data-size="lg" data-sidebar-destination="last" data-state="closed"><span class="in"><svg width="20" height="20"></svg></span></button>
<div id="line"></div></div></nav></aside>
<main><div id="root" data-codex-composer-root data-composer-placement="thread"><div id="id" data-above-composer-conversation-id="${ID}"></div>
<div id="drop" data-codex-composer-reference-drop-target><div><div class="s" id="box" data-composer-surface-variant="default" data-composer-layout="multiline">
<div data-composer-attachments></div><div class="g" data-composer-footer-responsive>
<div class="i" data-composer-layout="multiline"><div data-composer-input><div data-composer-input-layout><div id="editor" data-codex-composer contenteditable="true"><p><br></p></div></div></div></div>
<div class="l" data-composer-leading-controls><button data-composer-navigation-target="add-context">+</button><button data-composer-navigation-target="permissions">权限</button></div>
<div class="t" data-composer-trailing-controls><div><div><button data-composer-navigation-target="reasoning">模型</button></div><button data-composer-voice-start>语音</button></div></div>
</div></div></div></div></div></main></body></html>`;

test('面板、设置、左侧按钮和单行布局在真实浏览器里能用', { skip: (oldNode && 'needs Node 24, like the DSH code it uses') || (!chrome && 'needs Chrome'), timeout: 90000 }, async (t) => {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-codex-page-')));
  process.env.CODEX_HOME = home;
  t.mock.method(globalThis, 'fetch', () => Promise.reject(new Error('offline test')));
  fs.mkdirSync(path.join(home, '2cmd', 'live'), { recursive: true });
  fs.writeFileSync(path.join(home, '2cmd', 'live', `${ID}.json`), JSON.stringify({ mode: 'reuse', cwd: '/w' }));
  fs.writeFileSync(path.join(home, 'mock.html'), mock);
  // Copy first, then two review buttons, so one run covers the clipboard and replacing a command with its word.
  fs.writeFileSync(path.join(home, '2cmd', 'settings.json'), JSON.stringify({ buttons: [{ kind: 'copy' }, { kind: 'fix' }, { kind: 'push' }] }));
  const url = pathToFileURL(path.join(home, 'mock.html')).href;

  const { connect, addScript } = await import('../codex/pipe.mjs');
  const { answer } = await import('../codex/data.mjs');
  // A CI server has no mouse, so Chrome would leave out everything shown on hover.
  const mouse = '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4';
  const app = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--use-mock-keychain', '--password-store=basic', '--no-sandbox', mouse, `--user-data-dir=${path.join(home, 'profile')}`, '--window-size=1000,700', 'about:blank'],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const exited = new Promise(resolve => app.on('exit', resolve));
  t.after(async () => {
    app.kill();
    await exited;
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });

  const browser = connect(app.stdio[3], app.stdio[4]);
  const read = name => fs.readFileSync(path.join(__dirname, '..', 'codex', name), 'utf8');
  const calls = [];
  const system = [];
  await addScript(browser, {
    allow: address => address === url,
    source: `(${read('page.js')})(${JSON.stringify({ css: read('panel.css'), protocol: 'file:' })})`,
    answer: (request) => {
      calls.push(request);
      // Chinese whatever the server's language, since the checks below read the texts.
      return answer({ ...request, language: 'zh-CN' }, { system: async (...args) => { system.push(args); } });
    },
  });

  // A second, separate connection to the page stands in for the user.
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
  const click = text => page(`[...document.querySelectorAll('.twocmd button')].find(b => b.textContent === ${JSON.stringify(text)}).click()`);
  const key = name => page(`document.querySelector('.twocmd-panel [data-key=${name}]').click()`);

  await until(`document.querySelectorAll('.twocmd-stats>div').length === 4`);
  assert.equal(await page('typeof twoCmdCall + typeof twoCmdReply'), 'undefinedundefined', 'the page itself cannot call 2Cmd');
  assert.equal(await page(`document.querySelector('#drop').previousElementSibling.className`), 'twocmd twocmd-panel');

  // One line, with permission and model under the box.
  await until(`document.querySelector('#box').dataset.twocmd === 'on'`);
  const layout = await page(`(() => { const r = s => document.querySelector(s).getBoundingClientRect(); return {
    height: r('#box').height, bottom: r('#box').bottom, permission: r('[data-composer-navigation-target=permissions]').top, model: r('[data-composer-navigation-target=reasoning]').top,
    end: r('[data-composer-navigation-target=reasoning]').bottom, window: innerHeight } })()`);
  assert.ok(layout.height <= 48, JSON.stringify(layout));
  assert.ok(layout.permission >= layout.bottom && layout.model >= layout.bottom && layout.end <= layout.window, JSON.stringify(layout));

  // The row under the box uses Codex's empty strip, but is never cut off.
  assert.ok(layout.window - layout.end >= 4 && layout.window - layout.end <= 8, JSON.stringify(layout));
  const below = () => page(`document.querySelector('main').getBoundingClientRect().bottom - document.querySelector('[data-composer-navigation-target=permissions]').getBoundingClientRect().bottom`);
  await page(`document.querySelector('main').style.paddingBottom = '0'; dispatchEvent(new Event('resize'))`);
  await until(`getComputedStyle(document.querySelector('#box')).marginBottom === '30px'`);
  assert.ok(await below() >= 0);
  await page(`document.querySelector('main').style.paddingBottom = '16px'; dispatchEvent(new Event('resize'))`);
  await until(`getComputedStyle(document.querySelector('#box')).marginBottom === '18px'`);

  // A small gap keeps the hovered colour apart from the mode in use.
  assert.equal(await page(`(() => { const r = k => document.querySelector('[data-key=' + k + ']').getBoundingClientRect(); return Math.round(r('pushback').left - r('reuse').right) })()`), 2);

  // The stripes of the mode in use move.
  const stripes = `getComputedStyle(document.querySelector('[data-key=reuse]')).backgroundPosition`;
  const first = await page(stripes);
  await until(`${stripes} !== ${JSON.stringify(first)}`, 'the stripes move');

  // Hover text, and the reason when the plugin has not run here yet
  const tip = `getComputedStyle(document.querySelector('[data-key=scout]'), '::after')`;
  assert.equal(await page(`${tip}.visibility`), 'hidden');
  const spot = await page(`(() => { const r = document.querySelector('[data-key=scout]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`);
  await browser.ask('Input.dispatchMouseEvent', { type: 'mouseMoved', ...spot }, sessionId);
  await until(`${tip}.visibility === 'visible' && ${tip}.content.length > 5`);
  assert.match(await page(`getComputedStyle(document.querySelector('[data-key=scout]')).backgroundColor`), /0\.60\d* 0\.45\d* 0\.85\d* \/ 0\.55/, 'hover shows the mode colour');
  const moving = `getComputedStyle(document.querySelector('[data-key=scout]')).backgroundPosition`;
  const start = await page(moving);
  await until(`${moving} !== ${JSON.stringify(start)}`, 'the hovered stripes move');
  await browser.ask('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 }, sessionId);
  const liveFile = path.join(home, '2cmd', 'live', `${ID}.json`);
  const live = fs.readFileSync(liveFile);
  fs.rmSync(liveFile);
  await until(`document.querySelector('.twocmd-note').textContent.includes('信任')`);
  fs.writeFileSync(liveFile, live);
  await until(`document.querySelector('.twocmd-note').textContent === ''`);

  // Modes
  await key('pushback');
  await until(`document.querySelector('[data-key=pushback]').getAttribute('aria-pressed') === 'true'`);
  assert.equal(fs.readFileSync(path.join(home, '2cmd', 'pending', ID), 'utf8'), 'pushback');
  await key('power');
  await until(`document.querySelector('[data-key=pushback]').getAttribute('aria-pressed') === 'false'`);
  assert.equal(fs.readFileSync(path.join(home, '2cmd', 'pending', ID), 'utf8'), 'off');
  await key('reuse');
  await until(`document.querySelector('[data-key=reuse]').dataset.live === 'true'`);

  // Copy and board
  await key('b0');
  await key('board');
  for (let i = 0; i < 50 && system.length < 2; i++) await new Promise(resolve => setTimeout(resolve, 100));
  assert.deepEqual(system.map(([file]) => file).sort(), [OPEN, '/usr/bin/pbcopy'].sort()); // the board opens with each system's own command

  // Review and audit only fill the box: a draft is kept and commands do not stack.
  await page(`window.sent = 0; document.addEventListener('keydown', () => sent++); document.querySelector('#editor').innerHTML = '<p>DRAFT</p>'`);
  await key('b1');
  assert.equal(await page(`document.querySelector('#editor').textContent.replace(/\\u00a0/g, ' ')`), '$2cmd:2cmd-review fix DRAFT');
  await key('b2');
  await key('b2');
  assert.equal(await page(`document.querySelector('#editor').textContent.replace(/\\u00a0/g, ' ')`), '$2cmd:2cmd-review push DRAFT');
  assert.equal(await page('sent'), 0);
  assert.ok(!JSON.stringify(calls).includes('DRAFT'), 'the draft never leaves the page');

  // Fold and unfold
  await key('toggle');
  assert.equal(await page(`document.querySelector('.twocmd-stats') === null && !!document.querySelector('[data-key=chip]')`), true);
  await key('toggle');

  // Left menu and settings
  assert.equal(await page(`(() => { const b = document.querySelector('[data-twocmd-menu]'); return [b.nextElementSibling.id, b.className, b.dataset.size, b.hasAttribute('data-sidebar-destination'), b.hasAttribute('data-state')].join() })()`), 'line,rail,lg,false,false');
  await page(`document.querySelector('[data-twocmd-menu]').click()`);
  await until(`document.querySelectorAll('.twocmd-column').length === 3`);
  // Choosing a kind fills in its name and text; nothing changes until Save.
  assert.equal(await page(`(() => { const c = document.querySelector('.twocmd-column'); const s = c.querySelector('select'); s.value = 'audit'; s.dispatchEvent(new Event('change')); return [c.querySelector('input').value, c.querySelector('textarea').value].join('|') })()`), '全审|$2cmd:2cmd-audit');
  await page(`(() => { const s = document.querySelector('.twocmd-column select'); s.value = 'none'; s.dispatchEvent(new Event('change')) })()`);
  assert.ok(await page(`!!document.querySelector('.twocmd-panel [data-key=b0]')`), 'not saved yet');
  await page(`document.querySelector('.twocmd-save').click()`);
  await until(`!document.querySelector('.twocmd-panel [data-key=b0]')`, 'the removed button leaves the panel');
  // Editing the name or text of any kind makes it a custom button.
  await page(`(() => { const c = document.querySelector('.twocmd-column'); const s = c.querySelector('select'); s.value = 'fix'; s.dispatchEvent(new Event('change'));
    const i = c.querySelector('input'); i.value = '<b>x'; i.dispatchEvent(new Event('input')); const a = c.querySelector('textarea'); a.value = 'hello'; a.dispatchEvent(new Event('input')) })()`);
  assert.equal(await page(`document.querySelector('.twocmd-column select').value`), 'prompt');
  await page(`document.querySelector('.twocmd-save').click()`);
  await until(`document.querySelector('.twocmd-panel [data-key=b0]')?.textContent === '<b>x'`, 'custom button, shown as plain text');
  await click('关闭');
  await until(`!document.querySelector('.twocmd-settings')`);

  // Codex redraws its page: the menu button comes back once, and the panel follows the conversation.
  await page(`document.querySelector('[data-twocmd-menu]').remove(); document.querySelector('.twocmd-panel').remove()`);
  await until(`document.querySelectorAll('[data-twocmd-menu]').length === 1 && document.querySelectorAll('.twocmd-panel').length === 1`);
  await page(`document.querySelector('#id').removeAttribute('data-above-composer-conversation-id')`);
  await until(`!document.querySelector('.twocmd-panel') && document.querySelector('#box').dataset.twocmd === 'on'`, 'home page: one line, no panel');

  // A layout that does not fit goes back to Codex's own.
  await page(`document.querySelector('[data-composer-navigation-target=permissions]').style.cssText = 'width:2000px'; document.querySelector('#box').setAttribute('data-composer-layout', 'other'); document.querySelector('#box').setAttribute('data-composer-layout', 'multiline')`);
  await until(`!document.querySelector('#box').hasAttribute('data-twocmd')`);

  // Codex's Home list with "Your Dot": the one 2Cmd entry moves under it, drawn like its row.
  await page(`(() => { const list = document.createElement('div'); list.setAttribute('role', 'list');
    list.innerHTML = '<div role="listitem" class="li"><div><button class="row" data-sidebar-destination="builtin:orbit:x"><div class="in"><span class="flex icon-leading-slot"><img alt=""></span><span class="text-fade-truncate">你的 Dot</span></div></button></div></div>';
    document.querySelector('aside').append(list) })()`);
  await until(`document.querySelector('[role=list] [data-twocmd-menu]') !== null`);
  assert.deepEqual(await page(`(() => { const b = document.querySelector('[data-twocmd-menu]'); return [document.querySelectorAll('[data-twocmd-menu]').length, b.parentElement.getAttribute('role'), b.parentElement.previousElementSibling.textContent, b.className, b.textContent, b.querySelector('.icon-leading-slot svg').getAttribute('class')] })()`),
    [1, 'listitem', '你的 Dot', 'row', '2Cmd', 'icon-leading']);
});
