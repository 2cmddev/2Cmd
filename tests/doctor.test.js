// scripts/doctor.js: finds every app's copy of 2Cmd and flags copies whose rules differ from this checkout.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { report } = require('../scripts/doctor.js');

test('doctor lists copies and flags stale rules, skipping backups', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), '2cmd-doctor-'));
  const copy = (dir, rules) => {
    fs.mkdirSync(path.join(home, dir, 'skills', '2cmd'), { recursive: true });
    fs.writeFileSync(path.join(home, dir, 'package.json'), '{"version":"0.0.1"}');
    fs.writeFileSync(path.join(home, dir, 'skills', '2cmd', 'SKILL.md'), rules);
  };
  const current = fs.readFileSync(path.join(__dirname, '..', 'skills', '2cmd', 'SKILL.md'), 'utf8');
  copy('.claude/plugins/cache/2cmd/2cmd/0.0.1', current);
  copy('.codex/plugins/cache/2cmd/2cmd/0.0.1', 'old rules');
  copy('.codex/backup-2cmd-1/plugins/2cmd', 'old rules');
  const lines = [];
  assert.deepEqual(report(home, line => lines.push(line)), { copies: 2, stale: 1 });
  assert.ok(lines.some(l => l.startsWith('✓') && l.includes('.claude')));
  assert.ok(lines.some(l => l.startsWith('✗') && l.includes('.codex/plugins')));
  fs.rmSync(home, { recursive: true, force: true });
});
