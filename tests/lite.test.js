const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { get2CmdInstructions } = require('../hooks/2cmd-instructions');

const root = path.join(__dirname, '..');

test('lite 只发自己的规则，并且和 SKILL.md 一致；full 和 ultra 仍有共用规则', () => {
  const [header, , rule, ...rest] = get2CmdInstructions('lite').split('\n');
  assert.equal(header, 'TWOCMD MODE ACTIVE — level: lite');
  assert.deepEqual(rest, []);
  const skill = fs.readFileSync(path.join(root, 'skills/2cmd/SKILL.md'), 'utf8');
  assert.ok(skill.includes(`| **lite** | ${rule} |`));
  for (const mode of ['full', 'ultra']) {
    assert.match(get2CmdInstructions(mode), /The smallest complete change/);
    assert.ok(!get2CmdInstructions(mode).includes(rule));
  }
});

test('会话开始时，lite 不发共用规则和代码地图，full 都会发', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-lite-'));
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
    assert.match(start('full'), /The smallest complete change[\s\S]*Codebase map/);
    const lite = start('lite');
    assert.match(lite, /level: lite/);
    assert.doesNotMatch(lite, /The smallest complete change|Codebase map/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
