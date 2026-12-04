#!/usr/bin/env node
// Self-check: node version, which apps on this machine hold a copy of 2Cmd, and whether each copy has the same
// rules as this checkout. Reads files only. Usage: node scripts/doctor.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const { getConfigDir } = require('../hooks/2cmd-config');

const root = path.join(__dirname, '..');
const RULES = path.join('skills', '2cmd', 'SKILL.md');
// Where the apps keep plugins: each app's folder in the home folder (CLAUDE_CONFIG_DIR and the like move only Claude Code's).
const APPS = ['.claude', '.codex', '.workbuddy', '.workbuddy-ai', '.codebuddy', '.zcode', '.gemini', '.qoder', '.copilot',
  '.kimi', '.hermes', '.devin', '.grok', '.pi', '.omp', '.cursor', '.config/opencode'];
const SKIP = new Set(['node_modules', '.git', 'projects', 'sessions', 'logs', 'brain', 'cache-temp']);

/** Folders under dir (at most `depth` levels down) that hold skills/2cmd/SKILL.md and a version file. */
function copies(dir, depth = 7, found = []) {
  if (fs.existsSync(path.join(dir, RULES)) && fs.existsSync(path.join(dir, 'package.json'))) return [...found, dir];
  if (depth === 0) return found;
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return found; }
  for (const e of entries) {
    if (e.isDirectory() && !SKIP.has(e.name) && !e.name.startsWith('backup-')) found = copies(path.join(dir, e.name), depth - 1, found);
  }
  return found;
}

function report(home = os.homedir(), log = console.log) {
  const read = file => { try { return fs.readFileSync(file, 'utf8'); } catch { return null; } };
  const version = dir => { try { return JSON.parse(read(path.join(dir, 'package.json'))).version; } catch { return '?'; } };
  const rules = read(path.join(root, RULES));
  const major = Number(process.versions.node.split('.')[0]);
  log(`node ${process.versions.node}${major < 18 ? '  ✗ 2Cmd needs node 18 or later' : '  ✓'}`);
  log(`this checkout: ${version(root)}`);
  const own = path.join(getConfigDir(), 'rules.md');
  log(`your own rules: ${own}${fs.existsSync(own) ? ' ✓' : ' (none yet)'}`);
  const list = APPS.flatMap(app => copies(path.join(home, app)));
  if (!list.length) log('no app on this machine holds a copy of 2Cmd');
  let stale = 0;
  for (const dir of list) {
    const same = read(path.join(dir, RULES)) === rules;
    if (!same) stale++;
    log(`${same ? '✓' : '✗'} ${version(dir)}  ${dir.replace(home, '~')}${same ? '' : '  (rules differ from this checkout: update it)'}`);
  }
  return { copies: list.length, stale };
}

if (require.main === module) process.exitCode = report().stale ? 1 : 0;
module.exports = { copies, report };
