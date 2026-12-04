const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { getFallbackInstructions, get2CmdInstructions } = require('../hooks/2cmd-instructions');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const list = (dir) => fs.readdirSync(path.join(root, dir)).map((name) => `${dir}/${name}`);
const REPLY = "Reply in the user's language, including reports and their headings.";

test("every tool's rules, skills and commands ask for the user's language", () => {
  const files = [
    'AGENTS.md', '.cursor/rules/2cmd.mdc', '.windsurf/rules/2cmd.md', '.clinerules/2cmd.md', '.agents/rules/2cmd.md',
    '.qoder/rules/2cmd.md', '.github/copilot-instructions.md', '.kiro/steering/2cmd.md',
    ...list('skills').filter((dir) => fs.existsSync(path.join(root, dir, 'SKILL.md'))).map((dir) => `${dir}/SKILL.md`),
    ...list('.openclaw/skills').map((dir) => `${dir}/SKILL.md`),
    ...list('commands'), ...list('.opencode/command'),
  ];
  for (const file of files) {
    assert.ok(read(file).includes(REPLY), file);
    assert.doesNotMatch(read(file), /Very simple English|lazier alternative/, file);
  }
  assert.ok(getFallbackInstructions('reuse').includes(REPLY));
});

test('hindsight has the same rule in every tool, and Hermes sends only that rule', () => {
  const expected = get2CmdInstructions('hindsight');
  const rule = expected.split('\n').at(-1);
  for (const file of ['skills/2cmd/SKILL.md', '.openclaw/skills/2cmd/SKILL.md', 'commands/2cmd.toml', '.opencode/command/2cmd.md']) {
    assert.ok(read(file).includes(rule), file);
  }
  const script = 'import importlib.util,sys\n' +
    's=importlib.util.spec_from_file_location("twocmd_plugin",sys.argv[1]);m=importlib.util.module_from_spec(s);s.loader.exec_module(m)\n' +
    'sys.stdout.buffer.write(m.build_injected_context("hindsight").encode("utf-8"))';
  const run = spawnSync(process.platform === 'win32' ? 'python' : 'python3', ['-c', script, path.join(root, '__init__.py')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, expected);
});
