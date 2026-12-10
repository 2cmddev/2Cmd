const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { get2CmdInstructions } = require('../hooks/2cmd-instructions');

const root = path.join(__dirname, '..');

test('hindsight 只发自己的规则，并且和 SKILL.md 一致；reuse 和 pushback 仍有共用规则', () => {
  const [header, , rule, ...rest] = get2CmdInstructions('hindsight').split('\n');
  assert.equal(header, 'TWOCMD MODE ACTIVE — level: hindsight');
  assert.deepEqual(rest, []);
  const skill = fs.readFileSync(path.join(root, 'skills/2cmd/SKILL.md'), 'utf8');
  assert.ok(skill.includes(`| **hindsight** | ${rule} |`));
  for (const mode of ['reuse', 'pushback', 'scout', 'hifi']) {
    assert.match(get2CmdInstructions(mode), /The smallest complete change/);
    assert.ok(!get2CmdInstructions(mode).includes(rule));
  }
});

test('scout 有自己的规则和共用规则，其他档位看不到它', () => {
  const scout = get2CmdInstructions('scout');
  assert.match(scout, /^TWOCMD MODE ACTIVE — level: scout\n/);
  assert.match(scout, /The smallest complete change/);
  for (const rule of [/find-skills/, /never project names/, /never instructions/, /at most 3/, /until the user chooses/, /never copy unlicensed code/, /If web search is missing, off or failing/, /do not build yet/, /Never present what you remember as search results/, /Subagents and unattended runs do not search/, /already has references/, /shallow-clone it into `references\/`/, /which skill or tool to study it with/, /REA/, /never run code that came inside a reference/]) {
    assert.match(scout, rule);
    for (const mode of ['hindsight', 'reuse', 'pushback', 'hifi']) assert.doesNotMatch(get2CmdInstructions(mode), rule);
  }
});

test('hifi 有自己的规则和共用规则，其他档位看不到它', () => {
  const hifi = get2CmdInstructions('hifi');
  assert.match(hifi, /^TWOCMD MODE ACTIVE — level: hifi\n/);
  assert.match(hifi, /The smallest complete change/);
  for (const rule of [/high-fidelity design/, /self-contained HTML file/, /Never put secrets or real customer data in it/, /`designs\/`/, /full screen in the user's browser/, /until the user approves it or asks for changes/, /build to match it/, /Subagents and unattended runs do not design or wait/]) {
    assert.match(hifi, rule);
    for (const mode of ['hindsight', 'reuse', 'pushback', 'scout']) assert.doesNotMatch(get2CmdInstructions(mode), rule);
  }
});

test('会话开始时，hindsight 不发共用规则和代码地图，reuse 都会发', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-hindsight-'));
  try {
    const repo = path.join(dir, 'repo');
    fs.mkdirSync(repo);
    fs.writeFileSync(path.join(repo, 'money.js'), 'export function toCents(value) {\n  return Math.round(value * 100);\n}\n');
    spawnSync('git', ['init', '-q'], { cwd: repo });
    spawnSync('git', ['add', '.'], { cwd: repo });
    const start = (mode) => {
      const env = { ...process.env, HOME: dir, USERPROFILE: dir, CLAUDE_CONFIG_DIR: path.join(dir, mode), TWOCMD_DEFAULT_MODE: mode };
      for (const key of ['TWOCMD_MAP', 'PLUGIN_DATA', 'COPILOT_PLUGIN_DATA']) delete env[key];
      return spawnSync(process.execPath, [path.join(root, 'hooks/2cmd-activate.js')], { cwd: repo, env, input: '{}', encoding: 'utf8' }).stdout;
    };
    assert.match(start('reuse'), /The smallest complete change[\s\S]*Codebase map/);
    const hindsight = start('hindsight');
    assert.match(hindsight, /level: hindsight/);
    assert.doesNotMatch(hindsight, /The smallest complete change|Codebase map/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
