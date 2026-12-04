const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { get2CmdInstructions } = require('../hooks/2cmd-instructions');

const dir = path.join(__dirname, '..', 'dsh');
// The plugin needs the Node version DSH needs.
const opts = { skip: Number(process.versions.node.split('.')[0]) < 24 };
const reply = (turn, model, usage) => ({ type: 'assistant/message', data: { turn, message: { source: { kind: 'model', model } }, usage } });
const tempHome = (t) => {
  const saved = process.env.DSH_HOME;
  const home = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-dsh-'));
  process.env.DSH_HOME = home;
  t.after(() => {
    fs.rmSync(home, { recursive: true, force: true });
    if (saved === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = saved;
  });
};
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);

test('DSH prices many models and never guesses', opts, async () => {
  const { costOf, modelPrice, statsOf } = await import('../dsh/stats.js');
  for (const id of ['claude-opus-5-5', 'anthropic/claude-opus-5-5', 'Claude-Opus-5-5-20260101', 'claude-opus-5-5[1m]', 'deepseek-v4-pro']) assert.ok(modelPrice(id), id);
  for (const id of ['unknown-model', '', undefined, 'constructor']) assert.equal(modelPrice(id), undefined);
  close(costOf('deepseek-v4-pro', { inputTokens: 800, cacheReadTokens: 9200, outputTokens: 500 }), (800 * 0.66 + 9200 * 0.022 + 500 * 1.98) / 1e6);

  const known = reply(1, 'deepseek-v4-pro', { inputTokens: 1000, outputTokens: 10 });
  assert.ok(statsOf([known]).cost.total > 0);
  assert.equal(statsOf([known, reply(2, 'unknown-model', { inputTokens: 1, outputTokens: 1 })]).cost, null);
  const stopped = statsOf([known, reply(2, 'deepseek-v4-pro', undefined)]).cost;
  assert.equal(stopped.partial, true);
  close(stopped.total, statsOf([known]).cost.total);
  assert.equal(statsOf([known]).cost.partial, false);
  assert.equal(statsOf([reply(1, 'unknown-model', undefined)]).cost, null);
  assert.deepEqual(statsOf([]), { turns: 0, tokens: 0, model: '', started: null, cost: null, cache: null, ms: 0 });
});

test('DSH cache rate counts unreported misses, weights by tokens and rounds down', opts, async () => {
  const { statsOf } = await import('../dsh/stats.js');
  const miss = reply(1, 'm', { inputTokens: 1000, outputTokens: 10 });
  assert.equal(statsOf([miss]).cache, null);
  assert.deepEqual(statsOf([miss, reply(2, 'm', { inputTokens: 1, cacheReadTokens: 2999, outputTokens: 10 })]).cache, { last: 99.9, avg: 74.9, turns: 2 });
  assert.equal(statsOf([{ type: 'turn/start', time: 5, data: { turn: 1 } }, miss, { type: 'turn/end', time: 1005, data: { turn: 1 } }]).ms, 1000);

  const at = (time, type, data) => ({ type, time, data: { turn: 1, ...data } });
  const start = [at(0, 'turn/start'), { ...miss, time: 100 }, at(1000, 'tool/call', { name: 'ask_user_question', callId: 'a' }), at(2000, 'approval/asked', { id: 'b' })];
  const answered = [at(4000, 'tool/result', { message: { toolCallId: 'a' } }), at(5000, 'approval/decided', { id: 'b' })];
  assert.equal(statsOf([...start, ...answered, at(6000, 'turn/end')]).ms, 2000, 'overlapping waits count once');
  assert.equal(statsOf([...start, at(6000, 'turn/end')]).ms, 1000, 'a wait still open when the turn ends');
  assert.equal(statsOf([at(0, 'turn/start'), { ...miss, time: 100 }, at(1000, 'tool/call', { name: 'bash', callId: 'c' }), at(5000, 'tool/result', { message: { toolCallId: 'c' } }), at(6000, 'turn/end')]).ms, 6000, 'tools still count');
});

test('DSH applies a mode with the next user message, once', opts, async (t) => {
  const { apply } = await import('../dsh/index.js');
  tempHome(t);
  t.mock.method(globalThis, 'fetch', async () => { throw new Error('offline'); });
  const on = {};
  const skills = {};
  const routes = {};
  const log = [];
  const sent = [];
  const session = {
    id: 's', header: {}, surface: { nodes: [] },
    snapshotEvents: () => log, ownEvents: () => log, eventAt: seq => log[seq],
  };
  const agent = { session, followup: entry => sent.push(entry) };
  apply({
    agents: { get: id => ({ s: agent })[id] },
    connection: { fetch: { register: route => { routes[route.path] = route; } } },
    inject: (names, use) => { // DSH's voice plugin is off
      if (names[0] === 'skills') use({ skills: { register: (skill) => {
        assert.match(skill.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'DSH rejects other skill names');
        skills[skill.name] = skill;
      } } });
    },
    on: (name, handler) => { on[name] = handler; },
  });
  const call = (body, type = 'application/json') => routes['/api/2cmd.session'].fetch(new Request('http://x/', { method: 'POST', headers: { 'content-type': type }, body: JSON.stringify(body) }));
  const pick = async mode => (await call({ session: 's', mode })).json();
  let n = 0;
  const user = () => ({ id: `u${++n}`, role: 'user', content: [], source: { kind: 'user' } });
  const step = (messages, aborted = false, number = 1) => on['agent/pre-step']({ agent, messages, step: number, signal: { aborted } }, async () => ({ kind: 'enter', messages }));
  const commit = ({ messages }) => {
    for (const data of messages) {
      const event = { type: 'user/message', data };
      session.surface.nodes.push(log.push(event) - 1);
      on['session/event'](session, event);
    }
    return messages.map(m => m.source.mode ?? m.source.kind);
  };
  const send = async () => commit(await step([user()]));

  assert.deepEqual(await send(), ['user', 'reuse']);
  assert.deepEqual(await send(), ['user']);

  assert.deepEqual([(await pick('pushback')).mode, sent.length], ['reuse', 0], 'picking a mode sends nothing');
  assert.deepEqual(commit(await step([], false, 2)), [], 'tool steps do not apply it');
  await step([user()]);
  assert.equal((await pick('hindsight')).pending, 'hindsight', 'an unsaved step does not use up the choice');
  assert.equal((await pick('reuse')).pending, null, 'picking the current mode cancels');
  await pick('hindsight');
  assert.deepEqual(await send(), ['user', 'hindsight']);
  assert.equal(log.at(-1).data.content[0].text, get2CmdInstructions('hindsight'));

  session.surface.nodes = [];
  assert.deepEqual(await send(), ['user', 'hindsight'], 'rules come back after compaction');
  await pick('off');
  assert.deepEqual(await send(), ['user', 'off']);
  assert.deepEqual(await send(), ['user']);
  assert.equal((await pick('off')).resume, 'hindsight');

  const say = async text => commit(await step([{ ...user(), content: [{ type: 'text', text }] }]));
  for (const text of ['/2cmd', '/2cmd bad', 'What does /2cmd hindsight do?', '/2cmd hindsight please', '/2cmd-review hindsight']) assert.deepEqual(await say(text), ['user'], text);
  assert.deepEqual(await say(' /2cmd PUSHBACK\n'), ['user', 'pushback'], 'the typed level applies to its own message');
  assert.equal((await call({ session: 's', mode: 'pushback' })).status, 200);
  await pick('hindsight');
  assert.deepEqual(await say('/2cmd pushback'), ['user'], 'typing the current level cancels a panel choice');
  assert.equal((await pick('pushback')).pending, null);
  await pick('scout');
  const scouted = await step([user()]);
  assert.match(scouted.messages.at(-1).content[0].text, /find-skills/);
  assert.deepEqual(commit(scouted), ['user', 'scout']);
  assert.equal(sent.length, 0, 'the plugin sends nothing itself');

  // A session saved before the rename still holds full: it gets the current rules again, not none.
  log.length = 0;
  session.surface.nodes = [log.push({ type: 'user/message', data: { content: [], source: { kind: 'plugin:2cmd', mode: 'full' } } }) - 1];
  assert.deepEqual(await send(), ['user', 'reuse']);
  assert.equal(log.at(-1).data.content[0].text, get2CmdInstructions('reuse'));

  // DSH loads these when the user types their names; the model never sees them otherwise.
  assert.deepEqual(Object.keys(skills), ['2cmd', '2cmd-review', '2cmd-audit']);
  for (const skill of Object.values(skills)) {
    assert.ok(skill.description && skill.content && skill.source);
    assert.deepEqual(skill.invocation, { modelInvocable: false, userInvocable: true });
  }
  assert.match(skills['2cmd-review'].content, /review/i);

  assert.equal((await call({ session: 'other', mode: 'reuse' })).status, 404);
  assert.equal((await call({ session: 's', mode: 'bad' })).status, 400);
  assert.equal((await call({ session: 's', action: 'review' })).status, 400, 'buttons no longer send');
  assert.equal((await call({ session: 's', mode: 'reuse' }, 'text/plain')).status, 415);

  const settings = (body, type = 'application/json') => routes['/api/2cmd.settings'].fetch(new Request('http://x/', body ? { method: 'POST', headers: { 'content-type': type }, body: JSON.stringify(body) } : {}));
  assert.equal((await (await settings()).json()).currency, 'USD');
  const offline = await (await settings({ currency: 'EUR' })).json();
  assert.deepEqual([offline.currency, offline.shown], ['EUR', 'USD']);
  const custom = [{ kind: 'prompt', label: '视频脚本', text: '写脚本' }, { kind: 'tool' }, { kind: 'none' }];
  const saved = await (await settings({ buttons: custom })).json();
  assert.deepEqual(saved.buttons, [custom[0], { kind: 'commit' }, { kind: 'none' }], 'DSH has no tool review, so that slot keeps its default');
  assert.equal(saved.currency, 'EUR', 'saving buttons keeps the currency');
  const old = await (await settings({ buttons: [{ kind: 'copy' }, { kind: 'review' }, { kind: 'audit' }] })).json();
  assert.deepEqual(old.buttons.map(b => b.kind), ['fix', 'commit', 'push'], 'the untouched old defaults become the new ones');
  await settings({ buttons: custom });
  assert.deepEqual((await (await call({ session: 's', mode: 'hindsight' })).json()).buttons.map(b => b.text), ['写脚本', '/2cmd-review commit', undefined]);
  assert.equal((await settings({ currency: 'XXX' })).status, 400);
  assert.equal((await settings({ currency: 'EUR' }, 'text/plain')).status, 415);
});

test('DSH board keeps unknown prices out of totals and escapes titles', opts, async (t) => {
  const { saveTask, readTasks } = await import('../dsh/ledger.js');
  const { boardHtml } = await import('../dsh/board.js');
  const { strings } = JSON.parse(fs.readFileSync(path.join(dir, 'bundle.json'), 'utf8'));
  tempHome(t);
  assert.deepEqual(readTasks(), []);
  const session = { id: '../x', header: { cwd: '/tmp/demo' }, snapshotEvents: () => [{ type: 'session/title', data: { title: '</script><b>' } }] };
  const stats = { turns: 1, tokens: 10, model: 'm', started: 0, cost: null, cache: null, ms: 60000 };
  saveTask(session, stats, 'reuse');
  saveTask(session, stats, 'reuse');
  saveTask({ ...session, id: 'empty' }, { ...stats, turns: 0 }, 'reuse');
  assert.deepEqual(fs.readdirSync(path.join(process.env.DSH_HOME, '2cmd', 'sessions')), ['..%2Fx.json']);
  const [task] = readTasks();
  assert.deepEqual([task.project, task.cost, task.agentMinutes], ['demo', null, 1]);
  fs.writeFileSync(path.join(process.env.DSH_HOME, '2cmd', 'sessions', 'broken.json'), '{');
  assert.equal(readTasks().length, 1);
  for (const [lang, pack] of Object.entries(strings)) {
    const html = boardHtml(readTasks(), 0, { lang, t: pack });
    assert.ok(!html.includes('</script><b>') && !html.includes('Claude Code'), lang);
  }
});

test('DSH updates prices and rates safely, and converts only with a real rate', opts, async (t) => {
  tempHome(t);
  t.mock.method(console, 'warn', () => {});
  const { CURRENCIES, chooseCurrency, chosenCurrency, findPrice, money, prices, rates, refreshWhenDue, trimPrices, trimRates } = await import('../dsh/market.js');
  const models = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`claude-${i}`, { cost: { input: i, output: i } }]));
  const catalogue = {
    reseller: { models: { 'claude-1': { cost: { input: 99, output: 99 } } } },
    anthropic: { models: { ...models, 'claude-free': { cost: { input: 0, output: 0 } }, 'claude-bad': { cost: { input: -1, output: 1 } }, 'claude-none': {} } },
    deepseek: { models: { 'DeepSeek-New': { cost: { input: 1, output: 2, cache_read: 0.1, tiers: [{ input: 5, output: 6, tier: { size: 400 } }, { input: 3, output: 4, tier: { size: 200 } }, { input: 1, tier: { size: 9 } }] } } } },
  };
  const trimmed = trimPrices(catalogue);
  assert.deepEqual([trimmed['claude-1'].input, trimmed['claude-free'].input, trimmed['claude-bad'], trimmed['claude-none']], [1, 0, undefined, undefined]);
  assert.deepEqual(trimmed['deepseek-new'].tiers.map(tier => tier.size), [200, 400]);
  assert.throws(() => trimPrices({ anthropic: catalogue.anthropic }), /models/);
  assert.throws(() => trimPrices(null), /models/);
  const good = { result: 'success', base_code: 'USD', rates: Object.fromEntries(CURRENCIES.map(code => [code, 7])) };
  assert.equal(trimRates(good).USD, 1);
  for (const bad of [null, { ...good, base_code: 'EUR' }, { ...good, rates: { ...good.rates, CNY: 0 } }, { ...good, rates: { ...good.rates, CNY: '7' } }]) assert.throws(() => trimRates(bad));

  let reply = () => { throw new Error('offline'); };
  const asked = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    asked.push(new URL(url).host);
    assert.ok(!init.body && !init.headers, 'sends nothing');
    return reply(url);
  });
  const before = prices.current();
  assert.equal(await prices.refresh(true), false);
  assert.equal(prices.current(), before, 'a failure keeps the prices');
  reply = () => Response.json({ broken: true });
  assert.equal(await prices.refresh(true), false);
  assert.equal(prices.current(), before, 'so does a broken download');
  reply = url => Response.json(url.includes('models.dev') ? catalogue : good);
  assert.equal(await prices.refresh(true), true);
  assert.equal(findPrice('deepseek-new').output, 2);
  assert.ok(findPrice('deepseek-v4-pro'), 'a dropped model keeps its bundled price');
  assert.equal(findPrice('constructor'), undefined);

  asked.length = 0;
  refreshWhenDue();
  assert.deepEqual(asked, [], 'fresh prices are not downloaded again, and USD needs no rates');
  chooseCurrency('CNY');
  assert.equal(chosenCurrency(), 'CNY');
  assert.deepEqual(money(), { currency: 'USD', rate: 1 }, 'no rate yet, so still USD');
  reply = () => { throw new Error('offline'); };
  assert.equal(await rates.refresh(), false);
  asked.length = 0;
  await rates.refresh();
  assert.deepEqual(asked, [], 'waits after a failure');
  reply = () => Response.json(good);
  assert.equal(await rates.refresh(true), true);
  assert.deepEqual(money(), { currency: 'CNY', rate: 7 });
  fs.writeFileSync(path.join(process.env.DSH_HOME, '2cmd', 'settings.json'), '{"currency":"XXX"}');
  assert.equal(chosenCurrency(), 'USD');

  const { boardHtml } = await import('../dsh/board.js');
  const { strings } = JSON.parse(fs.readFileSync(path.join(dir, 'bundle.json'), 'utf8'));
  // Runs the board page's own code: checking only its data missed a crash here.
  const shown = (lang, currency) => {
    const html = boardHtml([], 0, { lang, t: strings[lang] }, currency);
    const data = JSON.parse(html.match(/id="board-data">(.*?)<\/script>/)[1]);
    return new Function('D', `${html.match(/function money\(n\) .*/)[0]}\nreturn money(1234.5)`)(data);
  };
  assert.equal(shown('zh-Hans', 'CNY'), '¥1,234.50');
  assert.equal(shown('zh-Hans'), '$1,234.50');
  for (const lang of Object.keys(strings)) for (const currency of CURRENCIES) assert.match(shown(lang, currency), /\d/);
  assert.doesNotMatch(boardHtml([], 0, { lang: 'en', t: strings.en }), /"currency":"[A-Z]{3}"/);
});

test('DSH system voice keeps recordings private and cleans up', opts, async (t) => {
  tempHome(t);
  const { SYSTEM, addSystemVoice, systemProvider } = await import('../dsh/voice.js');
  const audio = new Uint8Array(44 + 32000);
  const signal = new AbortController().signal;
  let seen;
  const answer = result => async (app, [folder, language]) => {
    seen = { app, folder, language, mode: fs.statSync(folder).mode & 0o777 };
    assert.equal(fs.readFileSync(path.join(folder, 'audio.wav')).length, audio.length);
    if (result) fs.writeFileSync(path.join(folder, 'result.json'), JSON.stringify(result));
  };
  const run = (result, s = signal) => systemProvider('/x.app', answer(result)).transcribe({ audio, language: 'zh' }, s);

  const done = await run({ text: ' hello ' });
  assert.deepEqual([done.text, done.audioSeconds], ['hello', 1]);
  assert.deepEqual([seen.app, seen.language, seen.mode], ['/x.app', 'zh', 0o700]);
  assert.equal(fs.existsSync(seen.folder), false, 'the recording is deleted');
  assert.equal((await run({ text: '' })).text, '', 'silence is not an error');
  await assert.rejects(run({ error: 'permission' }), /2cmd-voice:permission/);
  await assert.rejects(run(null), /2cmd-voice:failed/);
  assert.equal(fs.existsSync(seen.folder), false, 'also after a failure');

  const abort = new AbortController();
  const waiting = systemProvider('/x.app', async (app, [folder]) => {
    seen.folder = folder;
    abort.abort();
    while (fs.existsSync(folder)) await new Promise(next => setTimeout(next, 5));
  }).transcribe({ audio, language: 'auto' }, abort.signal);
  await assert.rejects(waiting, { name: 'AbortError' });
  assert.equal(fs.existsSync(seen.folder), false, 'cancelling deletes it, which makes the helper quit');

  const configured = [];
  const registered = [];
  const ctx = {
    effect: run => run(),
    speechToText: { register: (provider) => { registered.push(provider.info.id); return async () => {}; }, configure: async patch => configured.push(patch) },
  };
  addSystemVoice(ctx);
  assert.deepEqual(registered, [], 'hidden without the helper');
  if (process.platform !== 'darwin') return;
  fs.mkdirSync(path.join(process.env.DSH_HOME, '2cmd', 'voice', 'TwoCmdVoice.app'), { recursive: true });
  addSystemVoice(ctx);
  await new Promise(next => setTimeout(next, 5));
  addSystemVoice(ctx);
  assert.deepEqual(registered, [SYSTEM, SYSTEM]);
  assert.deepEqual(configured, [{ providerId: SYSTEM, language: 'auto' }], 'becomes the default only once');
});

test('DSH Mac voice keeps sentences before a pause', { skip: process.platform !== 'darwin' || spawnSync('xcrun', ['--find', 'swiftc']).status !== 0 }, (t) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-swift-'));
  t.after(() => fs.rmSync(out, { recursive: true, force: true }));
  const helper = path.join(dir, 'voice-helper');
  const built = spawnSync('xcrun', ['swiftc', '-parse-as-library', path.join(helper, 'Transcript.swift'), path.join(helper, 'test.swift'), '-o', path.join(out, 'test')], { encoding: 'utf8' });
  assert.equal(built.status, 0, built.stderr);
  const run = spawnSync(path.join(out, 'test'), { encoding: 'utf8' });
  assert.equal(run.stdout.trim(), 'ok', run.stderr);
});

test('DSH files match the plugin, and routes need the owner', opts, async () => {
  const { build } = await import('../dsh/build.mjs');
  for (const [file, text] of Object.entries(await build())) assert.equal(fs.readFileSync(path.join(dir, file), 'utf8'), text, `run node dsh/build.mjs: ${file}`);
  const { version } = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
  assert.equal(version, JSON.parse(fs.readFileSync(path.join(dir, '..', 'package.json'), 'utf8')).version);
  for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.js'))) assert.doesNotMatch(fs.readFileSync(path.join(dir, file), 'utf8'), /from '\.\.|\('\.\.\//, `${file} must not need the rest of the repo`);
  assert.doesNotMatch(fs.readFileSync(path.join(dir, 'index.js'), 'utf8'), /webServer\.register/);
});
