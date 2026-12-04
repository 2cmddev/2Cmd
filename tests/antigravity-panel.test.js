// Runs the real side panel page in headless Chrome inside a stand-in for Antigravity's side pane, talking to the real
// MCP server (antigravity/server.mjs) over stdio, with a conversation record shaped like Antigravity's.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');
const { pathToFileURL } = require('node:url');

const oldNode = Number(process.versions.node.split('.')[0]) < 24;
const chrome = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(file => file && fs.existsSync(file));
const ID = '019a0000-0000-7000-8000-00000000000c';

// The host's side of MCP Apps: answers the handshake, records sent messages, and hands tool calls to the test.
const host = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111"><iframe id="f" style="width:380px;height:600px;border:0"></iframe><script>
window.sent = [];
const f = document.getElementById('f');
const reply = (id, result) => f.contentWindow.postMessage({ jsonrpc: '2.0', id, result }, '*');
window.fromServer = reply;
addEventListener('message', (e) => {
  const m = e.data;
  if (m?.jsonrpc !== '2.0' || !m.method || m.id === undefined) return;
  if (m.method === 'ui/initialize') return reply(m.id, { hostContext: { theme: 'dark' }, hostCapabilities: { serverTools: {} } });
  if (m.method === 'ui/message') { sent.push(m.params.content[0].text); return reply(m.id, {}); }
  if (m.method === 'tools/call') return hostCall(JSON.stringify(m));
});
</script>`;

test('Antigravity 桌面端：对话面板、看板和全页设置', { skip: (oldNode && 'needs Node 24') || (!chrome && 'needs Chrome'), timeout: 90000 }, async (t) => {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-agy-panel-')));
  const data = path.join(home, '.gemini', '2cmd');
  fs.mkdirSync(path.join(data, 'live'), { recursive: true });
  fs.mkdirSync(path.join(data, 'seen'), { recursive: true });
  fs.writeFileSync(path.join(data, 'live', `${ID}.json`), JSON.stringify({ mode: 'reuse', cwd: '' }));
  fs.writeFileSync(path.join(data, 'seen', ID), 'x');
  fs.writeFileSync(path.join(data, 'rates.json'), JSON.stringify({ updated: Date.now(), data: { EUR: 0.9 } }));
  const logs = path.join(home, '.gemini', 'antigravity', 'brain', ID, '.system_generated', 'logs');
  fs.mkdirSync(logs, { recursive: true });
  const step = (i, type, extra) => JSON.stringify({ step_index: i, source: type === 'USER_INPUT' ? 'USER_EXPLICIT' : 'MODEL', type, status: 'DONE', content: 'PRIVATE', ...extra });
  fs.writeFileSync(path.join(logs, 'transcript.jsonl'), [
    step(0, 'USER_INPUT', { created_at: '2026-12-02T02:33:37Z' }),
    step(1, 'PLANNER_RESPONSE', { created_at: '2026-12-02T02:33:41Z', model: 'gemini-x', input_tokens: 500, cache_read_tokens: 1500, output_tokens: 500 }),
  ].join('\n') + '\n');
  fs.writeFileSync(path.join(home, 'host.html'), host);

  const server = spawn(process.execPath, [path.join(__dirname, '..', 'antigravity', 'server.mjs')], { env: { ...process.env, HOME: home, USERPROFILE: home }, stdio: ['pipe', 'pipe', 'ignore'] });
  const pending = new Map();
  createInterface({ input: server.stdout }).on('line', (line) => { const m = JSON.parse(line); pending.get(m.id)?.(m); pending.delete(m.id); });
  let n = 0;
  const rpc = (method, params) => new Promise((resolve) => { const id = ++n; pending.set(id, resolve); server.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  await rpc('initialize', { protocolVersion: '2025-06-18' });
  assert.deepEqual((await rpc('tools/list')).result.tools, [], 'the CLI must not see desktop tools');
  assert.ok((await rpc('tools/call', { name: 'answer', arguments: { request: { op: 'board' } } })).error);
  await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: { extensions: { 'io.modelcontextprotocol/ui': {} } } });
  const panel = (await rpc('resources/read', { uri: 'ui://2cmd/panel.html' })).result.contents[0];
  const workspace = (await rpc('resources/read', { uri: 'ui://2cmd/workspace.html' })).result.contents[0];
  assert.equal(panel.mimeType, 'text/html;profile=mcp-app');
  assert.equal(workspace.mimeType, panel.mimeType);
  const tools = (await rpc('tools/list')).result.tools;
  assert.deepEqual(tools.find(tool => tool.name === 'panel')._meta['com.google.antigravity/ui'].entrypoints, [{ type: 'aux_pane', title: '2Cmd' }]);
  assert.deepEqual(tools.find(tool => tool.name === 'workspace')._meta['com.google.antigravity/ui'].entrypoints, [{ type: 'global', title: '2Cmd' }]);
  assert.equal(tools.find(tool => tool.name === 'answer')._meta.ui.visibility.join(), 'app', 'the model never sees the data tool');
  assert.equal(tools.find(tool => tool.name === 'panel')._meta.ui.visibility, undefined, 'the side-pane menu lists only tools the model can see');

  const { connect } = await import('../codex/pipe.mjs');
  const app = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--use-mock-keychain', '--password-store=basic', '--no-sandbox', `--user-data-dir=${path.join(home, 'profile')}`, '--window-size=500,700', 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const exited = new Promise(resolve => app.on('exit', resolve));
  t.after(async () => {
    server.kill();
    app.kill();
    await exited;
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });
  const browser = connect(app.stdio[3], app.stdio[4]);
  // Chrome can take a while to start on a busy CI runner: wait for it, as the launchers do.
  let ready = false;
  for (const end = Date.now() + 60000; !ready && Date.now() < end;) ready = await browser.ask('Browser.getVersion', {}, undefined, 5000).then(() => true, () => false);
  assert.ok(ready, 'Chrome did not start');
  const { targetId } = await browser.ask('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.ask('Target.attachToTarget', { targetId, flatten: true });
  await browser.ask('Runtime.enable', {}, sessionId);
  await browser.ask('Runtime.addBinding', { name: 'hostCall' }, sessionId);
  browser.on('Runtime.bindingCalled', async ({ name, payload }) => {
    if (name !== 'hostCall') return;
    const call = JSON.parse(payload);
    const { result } = await rpc('tools/call', call.params);
    await browser.ask('Runtime.evaluate', { expression: `fromServer(${call.id}, ${JSON.stringify(result)})` }, sessionId);
  });
  await browser.ask('Page.enable', {}, sessionId);
  await browser.ask('Page.navigate', { url: pathToFileURL(path.join(home, 'host.html')).href }, sessionId);
  await new Promise(resolve => setTimeout(resolve, 300));
  await browser.ask('Runtime.evaluate', { expression: `f.srcdoc = ${JSON.stringify(panel.text)}` }, sessionId);

  const inner = async (expression) => {
    const { result, exceptionDetails } = await browser.ask('Runtime.evaluate', { expression: `(() => { const document = f.contentDocument; return ${expression} })()`, returnByValue: true }, sessionId);
    assert.ok(!exceptionDetails, `${expression}: ${exceptionDetails?.exception?.description}`);
    return result.value;
  };
  const until = async (expression, what = expression, read = inner) => {
    for (let i = 0; i < 80; i++) {
      if (await read(expression)) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.fail(`never true: ${what}`);
  };

  // Stats from the record: 2,500 tokens, cache 1,500 of 2,000 input, 4 s.
  await until(`document.querySelectorAll('.twocmd-stats strong').length === 4`);
  assert.deepEqual(await inner(`[...document.querySelectorAll('.twocmd-stats strong')].slice(1).map(n => n.textContent)`), ['2.5k', '75%', '4s']);
  assert.match(await inner(`document.querySelector('.twocmd-hint').textContent`), /latest|最近/, 'says which conversation it shows');
  assert.equal(await inner(`document.querySelector('[data-key=reuse]').getAttribute('aria-pressed')`), 'true');

  // A mode waits for the next message, where the hook picks it up.
  await inner(`document.querySelector('[data-key=pushback]').click()`);
  await until(`document.querySelector('[data-key=pushback]').getAttribute('aria-pressed') === 'true'`);
  assert.equal(fs.readFileSync(path.join(data, 'pending', ID), 'utf8'), 'pushback');

  // Review sends Antigravity's skill command, as its tooltip says.
  assert.match(await inner(`document.querySelector('[data-key=b1]').dataset.tip`), /send|发送/i);
  await inner(`document.querySelector('[data-key=b1]').click()`);
  const { result: sent } = await browser.ask('Runtime.evaluate', { expression: 'JSON.stringify(sent)', returnByValue: true }, sessionId);
  assert.deepEqual(JSON.parse(sent.value), ['/2cmd-review commit']);

  await inner(`document.querySelector('[data-key=board]').click()`);
  await until(`document.querySelector('dialog[open] iframe')?.srcdoc.includes('board-data')`);
  assert.equal(fs.existsSync(path.join(data, 'board.html')), false, 'the board stays inside the panel');

  // The full page has its own board and settings and does not send messages to a conversation.
  await browser.ask('Runtime.evaluate', { expression: `f.style.width = '100%'; f.srcdoc = ${JSON.stringify(workspace.text)}` }, sessionId);
  await until(`document.querySelector('.workspace iframe')?.srcdoc.includes('board-data')`);
  await inner(`document.querySelectorAll('.workspace-header button')[1].click()`);
  await until(`document.querySelectorAll('.twocmd-column select').length === 3`);
  await inner(`(() => { const kind = document.querySelector('.twocmd-column select'); kind.value = 'audit'; kind.dispatchEvent(new Event('change')); document.querySelector('.twocmd-row select').value = 'EUR'; document.querySelector('.twocmd-save').click(); return true })()`);
  await until(`Boolean(document.querySelector('.twocmd-actions [role=status]').textContent)`);
  const saved = JSON.parse(fs.readFileSync(path.join(data, 'settings.json'), 'utf8'));
  assert.equal(saved.buttons[0].kind, 'audit');
  assert.equal(saved.currency, 'EUR');
  const { result: finalSent } = await browser.ask('Runtime.evaluate', { expression: 'JSON.stringify(sent)', returnByValue: true }, sessionId);
  assert.deepEqual(JSON.parse(finalSent.value), ['/2cmd-review commit']);

  // Only field names of the call's metadata are kept, to see what Antigravity sends.
  assert.ok(fs.existsSync(path.join(data, 'panel-fields.json')));

  // The optional launcher adds a 2Cmd row under Customizations that opens the 2Cmd page, and hides the plugin's own entry.
  const nav = `<div role="navigation"><div data-testid="sidebar-navigation-items"><a href="/customizations">Customizations</a></div>
    <div data-testid="plugins-section"><div data-testid="plugins-section-header">Plugins</div>
    <div data-testid="plugin-sidebar-sortable-item"><a data-testid="plugin-sidebar-mcp-app-item" href="/view/mcp-app%2F2cmd_panel%2Fworkspace">2Cmd</a></div></div></div>`;
  const script = fs.readFileSync(path.join(__dirname, '..', 'antigravity', 'sidebar.js'), 'utf8');
  const logo = `data:image/svg+xml;base64,${fs.readFileSync(path.join(__dirname, '..', 'assets', 'icon.svg')).toString('base64')}`;
  const outer = async expression => {
    const { result, exceptionDetails } = await browser.ask('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, sessionId);
    assert.ok(!exceptionDetails, exceptionDetails?.exception?.description);
    return result.value;
  };
  assert.deepEqual(await outer(`(() => {
    document.body.insertAdjacentHTML('afterbegin', ${JSON.stringify(nav)});
    let clicks = 0;
    globalThis.twoCmdPage = () => clicks++;
    (${script})(${JSON.stringify(logo)});
    const direct = document.querySelector('a[href="/customizations"]').nextElementSibling;
    direct.click();
    return [direct.textContent, direct.querySelector('img')?.width, clicks, getComputedStyle(document.querySelector('[data-testid="plugins-section"]')).display];
  })()`), ['2Cmd', 16, 1, 'none']);
  await outer(`document.querySelector('[data-testid="plugins-section"]').insertAdjacentHTML('beforeend', '<div data-testid="plugin-sidebar-sortable-item"><a href="/other">Other</a></div>')`);
  await until(`(() => {
    const section = document.querySelector('[data-testid="plugins-section"]');
    return getComputedStyle(section).display === 'block' && getComputedStyle(section.children[1]).display === 'none' && getComputedStyle(section.children[2]).display === 'block';
  })()`, 'the section stays visible for other plugins', outer);
  await outer(`document.querySelector('a[href="/customizations"]').remove()`);
  await until(`!document.querySelector('[data-twocmd-antigravity-nav]') && getComputedStyle(document.querySelector('[data-testid="plugin-sidebar-sortable-item"]')).display === 'block'`, 'the original entry returns when the anchor is removed', outer);
});
