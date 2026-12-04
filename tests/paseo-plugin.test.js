const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// paseo/server/data.mjs: a Paseo agent id -> its agent and session, and only Claude Code and Codex agents get a panel.
const opts = { skip: Number(process.versions.node.split('.')[0]) < 24 }; // like the DSH code it uses
const SESSION = '019a0000-0000-7000-8000-00000000000a';
const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-paseo-')));
process.env.PASEO_HOME = path.join(home, 'paseo');
process.env.CLAUDE_CONFIG_DIR = path.join(home, 'claude');
process.env.CODEX_HOME = path.join(home, 'codex');
test.after(() => fs.rmSync(home, { recursive: true, force: true }));

const agent = (id, record) => {
  const dir = path.join(home, 'paseo', 'agents', 'project');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(record));
};
agent('a-claude', { provider: 'claude', persistence: { provider: 'claude', sessionId: SESSION } });
agent('a-new', { provider: 'codex' });
agent('a-other', { provider: 'opencode', persistence: { provider: 'opencode', sessionId: SESSION } });

test('Paseo agents map to their session, other agents and bad ids are refused', opts, async () => {
  const { agentOf, answer } = await import('../paseo/server/data.mjs');
  assert.equal(agentOf('a-claude').native, SESSION);
  assert.equal(agentOf('a-new').agent, 'codex');
  assert.equal(agentOf('../a-claude'), undefined);
  assert.equal(agentOf('missing'), undefined);

  assert.equal((await answer({ op: 'state', id: 'a-claude' })).mode, null); // no 2Cmd run yet
  assert.equal((await answer({ op: 'state', id: 'a-new' })).mode, null); // before the first message
  await assert.rejects(answer({ op: 'mode', id: 'a-new', mode: 'reuse' }), /no session yet/);
  await assert.rejects(answer({ op: 'state', id: 'a-other' }), /refused/);
  await assert.rejects(answer({ op: 'state', id: 'missing' }), /refused/);
  assert.ok((await answer({ op: 'start' })).t); // the texts, no agent needed
  const { tools, t } = await answer({ op: 'tools', language: 'zh-CN' }); // the settings' tools section, shared with T3 Code
  assert.equal(t.install, '安装插件');
  assert.deepEqual(tools.map(tool => tool.id), ['claude', 'codex', 'copilot', 'gemini', 'qwen-code', 'pi', 'omp']);
  assert.equal((await answer({ op: 'install', tool: 'nope' })).ok, false);
});
