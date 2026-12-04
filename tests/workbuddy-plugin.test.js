#!/usr/bin/env node
// WorkBuddy (and CodeBuddy) read .codebuddy-plugin/plugin.json first. Runs each hook command the way they do:
// ${CODEBUDDY_PLUGIN_ROOT} expanded, the CODEBUDDY_* and CLAUDE_* variables set, JSON read from stdout.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const readJSON = rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const manifest = readJSON('.codebuddy-plugin/plugin.json');
const hooks = readJSON(manifest.hooks).hooks;

function setup() {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-wb-'));
  const data = path.join(home, '.workbuddy-ai', 'plugins', 'data', '2cmd-2cmd');
  const env = { ...process.env, HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: path.join(home, '.config'), TWOCMD_DEFAULT_MODE: 'reuse', TWOCMD_MAP: '0' };
  for (const key of ['PLUGIN_DATA', 'COPILOT_PLUGIN_DATA', 'QODER_SESSION_ID', 'CURSOR_VERSION', 'CLAUDE_CONFIG_DIR', 'CODEBUDDY_CONFIG_DIR', 'ZCODE_PLUGIN_ROOT', 'TWOCMD_HOST']) delete env[key];
  Object.assign(env, { CODEBUDDY_PLUGIN_ROOT: root, CLAUDE_PLUGIN_ROOT: root, CODEBUDDY_PLUGIN_DATA: data, CLAUDE_PLUGIN_DATA: data });
  return { home, data, env };
}

function runHook(event, env, input) {
  const command = hooks[event][0].hooks[0].command.replace('${CODEBUDDY_PLUGIN_ROOT}', root);
  const result = spawnSync(command, { shell: true, env, input: JSON.stringify({ hook_event_name: event, session_id: 's1', ...input }), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const output = JSON.parse(result.stdout);
  assert.equal(output.hookSpecificOutput.hookEventName, event);
  return output.hookSpecificOutput.additionalContext;
}

test('manifest has no Claude-only fields and ships the skills', () => {
  assert.equal(manifest.name, '2cmd');
  assert.equal(manifest.version, readJSON('package.json').version);
  assert.equal(manifest.userConfig, undefined, 'WorkBuddy checks userConfig strictly');
  assert.deepEqual(Object.keys(hooks).sort(), ['SessionStart', 'SubagentStart', 'UserPromptSubmit']);
  assert.ok(fs.existsSync(path.join(root, manifest.skills, '2cmd', 'SKILL.md')));
});

test('modes live in the plugin data folder, apart from the CodeBuddy CLI', () => {
  const { home, data, env } = setup();
  assert.match(runHook('SessionStart', env, { source: 'startup' }), /TWOCMD MODE ACTIVE — level: reuse/);
  assert.equal(fs.readFileSync(path.join(data, '.2cmd-active'), 'utf8'), 'reuse');
  assert.equal(fs.existsSync(path.join(home, '.codebuddy')), false, 'must not touch the CodeBuddy CLI folder');
  assert.equal(fs.existsSync(path.join(home, '.claude')), false, 'must not touch Claude Code');
  assert.match(runHook('UserPromptSubmit', env, { prompt: '/2cmd pushback' }), /TWOCMD MODE CHANGED — level: pushback/);
  assert.equal(fs.readFileSync(path.join(data, '.2cmd-active'), 'utf8'), 'pushback');
  assert.match(runHook('SubagentStart', env, {}), /TWOCMD MODE ACTIVE — level: pushback/);
  fs.rmSync(home, { recursive: true, force: true });
});

test('each conversation keeps its mode where the WorkBuddy panel reads it, and takes the panel\'s choice', () => {
  const { home, env } = setup();
  const live = path.join(home, '.workbuddy-ai', '2cmd');
  runHook('SessionStart', env, { source: 'startup' });
  assert.equal(JSON.parse(fs.readFileSync(path.join(live, 'live', 's1.json'), 'utf8')).mode, 'reuse');
  // The panel's pick (workbuddy/data.mjs through codex/answer.mjs) waits in pending/ until the next message.
  fs.mkdirSync(path.join(live, 'pending'));
  fs.writeFileSync(path.join(live, 'pending', 's1'), 'pushback');
  assert.match(runHook('UserPromptSubmit', env, { prompt: 'hello' }), /TWOCMD MODE CHANGED — level: pushback/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(live, 'live', 's1.json'), 'utf8')).mode, 'pushback');
  assert.equal(fs.existsSync(path.join(live, 'pending', 's1')), false);
  fs.rmSync(home, { recursive: true, force: true });
});

test('Windows launcher finds the app next to WorkBuddy.exe (5.11) or the version activation.record names (5.12)', async () => {
  const { workBuddyExecutable } = await import('../workbuddy/executable.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-wb-exe-'));
  const put = (file, text = '') => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };
  const old = path.join(dir, 'old', 'WorkBuddy AI.exe');
  put(old); put(path.join(dir, 'old', 'resources', 'app.asar'));
  assert.equal(workBuddyExecutable(old), old);
  const stub = path.join(dir, 'new', 'WorkBuddy.exe');
  put(stub); put(path.join(dir, 'new', 'activation.record'), 'WB-ACTIVATION-1\r\nx\r\ny\r\n5.12.3\r\n');
  assert.equal(workBuddyExecutable(stub), undefined, 'the version folder is missing');
  const app = path.join(dir, 'new', 'versions', '5.12.3', 'WorkBuddy-app.exe');
  put(app); put(path.join(dir, 'new', 'versions', '5.12.3', 'resources', 'app.asar'));
  assert.equal(workBuddyExecutable(stub), app);
  put(path.join(dir, 'new', 'activation.record'), 'WB-ACTIVATION-1\n\n\n../../x\n');
  assert.equal(workBuddyExecutable(stub), undefined, 'a version that is not a version number is refused');
  assert.equal(workBuddyExecutable(path.join(dir, 'other.exe')), undefined);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('desktop extension installs a standalone board with deduplicated local usage', async t => {
  const config = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-wb-board-'));
  t.after(() => fs.rmSync(config, { recursive: true, force: true }));
  const folder = path.join(config, 'projects', 'example');
  fs.mkdirSync(folder, { recursive: true });
  const cwd = path.join(config, 'sample');
  const title = 'sample </script> project';
  const user = time => ({ timestamp: Date.parse(`2026-12-04T01:00:${time}Z`), cwd, type: 'message', role: 'user', content: 'PRIVATE_CONTENT' });
  const reply = (time, messageId, outputTokens) => ({ ...user(time), role: 'assistant', providerData: { messageId, model: 'sample', usage: { inputTokens: 10, outputTokens } } });
  const file = path.join(folder, 'session.jsonl');
  fs.writeFileSync(file, [user('00'), reply('01', 'one', 2), { ...reply('03', 'one', 5), type: 'function_call', role: undefined }, user('04'), reply('06', 'two', 6), { ...user('07'), type: 'ai-title', aiTitle: title }].map(JSON.stringify).join('\n') + '\n{"partial"');

  const { taskFromRecord } = await import('../workbuddy/board.mjs');
  const task = await taskFromRecord(file);
  assert.deepEqual([task.project, task.name, task.tokens, task.turns, task.cost, task.agentMinutes], ['sample', title, 31, 2, null, 5 / 60]);

  const install = () => spawnSync(process.execPath, [path.join(root, 'workbuddy', 'install.mjs')], { env: { ...process.env, WORKBUDDY_CONFIG_DIR: config }, encoding: 'utf8' });
  const result = install();
  assert.equal(result.status, 0, result.stderr);
  const extension = path.join(config, 'extensions-dev', 'twocmd');
  const configFile = path.join(extension, 'extension.json');
  const entry = JSON.parse(fs.readFileSync(configFile, 'utf8')).ui.entry;
  assert.equal(entry.placement, 'more');
  const html = fs.readFileSync(path.join(extension, entry.url), 'utf8');
  assert.doesNotMatch(html, /PRIVATE_CONTENT|sample <\/script>/);
  assert.deepEqual(JSON.parse(html.match(/id="board-data">([^<]+)<\/script>/)[1]).tasks, [task]);
  assert.equal(install().status, 0, 'rerunning refreshes the same extension');
  fs.writeFileSync(configFile, '{"description":"other extension"}');
  assert.notEqual(install().status, 0, 'an unrelated extension keeps its files');
});

const chrome = process.env.CHROME_PATH || path.join(process.env.ProgramFiles ?? '', 'Google', 'Chrome', 'Application', 'chrome.exe');
test('sidebar shortcut appears before Discover and opens the native dashboard', { skip: !fs.existsSync(chrome), timeout: 15000 }, async t => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-wb-nav-'));
  const { connect } = await import('../codex/pipe.mjs');
  const app = spawn(chrome, ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  const exited = new Promise(resolve => app.once('exit', resolve));
  const browser = connect(app.stdio[3], app.stdio[4]);
  t.after(async () => {
    await browser.ask('Browser.close', {}, undefined, 2000).catch(() => app.kill());
    await exited;
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  });
  const { targetId } = await browser.ask('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await browser.ask('Target.attachToTarget', { targetId, flatten: true });
  const source = fs.readFileSync(path.join(root, 'workbuddy', 'sidebar.js'), 'utf8');
  const { result, exceptionDetails } = await browser.ask('Runtime.evaluate', { returnByValue: true, awaitPromise: true, expression: `(async () => {
    document.body.innerHTML = '<aside data-view-id="sidebar"><div class="conversation-list-tabs" style="display:flex"><button data-track-id="expert_menu_click" style="order:3">Experts</button><button class="conversation-list-tab-button-more" style="order:5">Discover</button></div></aside><main data-view-id="main-content"></main>';
    const opened = [];
    globalThis.twoCmdPage = () => { opened.push('page'); document.querySelector('[data-twocmd-menu]').setAttribute('aria-pressed', 'true'); };
    (${source})('');
    const shortcut = document.querySelector('[data-twocmd-workbuddy-nav]');
    shortcut.click();
    for (let i = 0; i < 40 && shortcut.getAttribute('aria-selected') !== 'true'; i++) await new Promise(r => setTimeout(r, 40));
    const discover = shortcut.nextElementSibling;
    const windows = [discover.textContent, shortcut.style.order, shortcut.getBoundingClientRect().right <= discover.getBoundingClientRect().left, opened, shortcut.getAttribute('aria-selected')];
    // WorkBuddy AI on macOS has no Discover: the row follows the last entry, in its order.
    discover.remove();
    for (let i = 0; i < 40 && shortcut.previousElementSibling?.textContent !== 'Experts'; i++) await new Promise(r => setTimeout(r, 40));
    return [...windows, shortcut.previousElementSibling.textContent, shortcut.style.order];
  })()` }, sessionId);
  assert.ok(!exceptionDetails, exceptionDetails?.exception?.description);
  assert.deepEqual(result.value, ['Discover', '5', true, ['page'], 'true', 'Experts', '3']);
});
