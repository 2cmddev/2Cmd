// 2cmd/rules.md next to config.json: the person's own rules, added at session start after 2Cmd's and kept across updates.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

test('session start adds 2cmd/rules.md after the 2Cmd rules', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-own-'));
  const run = () => spawnSync(process.execPath, [path.join(__dirname, '..', 'hooks', '2cmd-activate.js')], {
    env: { PATH: process.env.PATH, HOME: home, USERPROFILE: home, CLAUDE_CONFIG_DIR: path.join(home, '.claude'), XDG_CONFIG_HOME: path.join(home, 'config'), TWOCMD_MAP: '0', TWOCMD_DEFAULT_MODE: 'reuse' },
    encoding: 'utf8', input: '',
  }).stdout;
  assert.doesNotMatch(run(), /Your own rules/);
  fs.mkdirSync(path.join(home, 'config', '2cmd'), { recursive: true });
  fs.writeFileSync(path.join(home, 'config', '2cmd', 'rules.md'), 'Always use tabs.\n');
  const out = run();
  assert.match(out, /TWOCMD MODE ACTIVE[\s\S]*## Your own rules \(2cmd\/rules\.md, next to config\.json\)\n\nAlways use tabs\./);
  fs.rmSync(home, { recursive: true, force: true });
});
