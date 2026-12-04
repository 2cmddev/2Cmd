#!/usr/bin/env node
// 2cmd — the session's opening snapshot: where the work stands (branch, uncommitted files), how to
// check it (test and lint commands), the top-level folders, and the codebase map below. It saves the
// opening `git status`, `ls` and search turns. Only names reach the model, never free text from the
// repo (commit messages, script bodies), so a cloned repo cannot plant instructions in it.
//
// Codebase map: what already exists, so "reuse first" costs no search.
//
// Lists the top-level functions, classes and exports of the project's source files, one line
// per folder, inside a character budget. No model, no dependencies: `git ls-files` (or a short
// directory walk) plus a regex per language. Tests, generated and vendored files are skipped;
// shared code (utils, lib, services, components, hooks) is listed first when the budget is tight.
//
// 2cmd: regex, not a parser. Misses nested or dynamic definitions; a tree-sitter index is the
// upgrade if the map ever needs to be exact.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

// In UTF-8 bytes (the name is older), for the whole snapshot. The map gets what the other parts leave.
const BUDGET = Number(process.env.TWOCMD_MAP_CHARS || 2500);
const MAX_FILES = 4000;
const SRC = /\.(py|js|jsx|mjs|cjs|ts|tsx|go|rs|rb|java|kt|php|swift|cs)$/;
const SKIP_DIR = /(^|\/)(node_modules|\.git|dist|build|out|vendor|venv|\.venv|__pycache__|coverage|\.next|target|migrations|versions|fixtures|tests?|__tests__|spec)(\/|$)/;
const SKIP_FILE = /(^|\/)(test_[^/]*|[^/]*(_test|\.test|\.spec|\.gen|\.min|\.d)\.[a-z]+)$/;
const NAME = /^(?:type\s+)?(?:[\w$]+\s+as\s+)?([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?)$/;
const SAFE_PATH = /^[\w.@+$()[\]\/-]+$/;
const SHARED = /(util|helper|lib|common|shared|service|component|hook|core|model|schema|api)/i;

const PATTERNS = {
  py: [/^(?:async\s+)?def\s+([A-Za-z]\w*)/gm, /^class\s+([A-Za-z]\w*)/gm],
  js: [/^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|var|interface|type|enum)\s+([A-Za-z_$][\w$]*)/gm,
       /^export\s*\{([^}]*)\}/gm],
  go: [/^func\s+(?:\([^)]*\)\s*)?([A-Z]\w*)/gm, /^type\s+([A-Z]\w*)/gm],
  rs: [/^pub\s+(?:async\s+)?(?:fn|struct|enum|trait|type)\s+(\w+)/gm],
  rb: [/^\s*(?:def|class|module)\s+([A-Za-z][\w.]*)/gm],
  jvm: [/^\s*(?:public\s+)?(?:static\s+)?(?:final\s+)?(?:class|interface|enum|record)\s+(\w+)/gm],
};
const LANG = { py: 'py', js: 'js', jsx: 'js', mjs: 'js', cjs: 'js', ts: 'js', tsx: 'js', go: 'go', rs: 'rs',
               rb: 'rb', java: 'jvm', kt: 'jvm', swift: 'jvm', cs: 'jvm', php: 'jvm' };

function listFiles(root) {
  try {
    // 64 MiB: in repos with many tracked files `git ls-files` overflows Node's 1 MiB
    // default, and the catch below reads that as "not a git repo" and falls back to a
    // walk that ignores .gitignore. The list is capped at MAX_FILES * 5 lines anyway.
    const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 3000, maxBuffer: 64 * 1024 * 1024 })
      .split('\n').filter(Boolean).slice(0, MAX_FILES * 5);
    if (tracked.length) return tracked;
  } catch (e) { /* not a git repo: walk below */ }
  {
    // No git, or an untracked folder inside a parent repo (git ls-files is then empty, not an error).
    const out = [];
    (function walk(dir, depth) {
      if (depth > 6 || out.length > MAX_FILES * 5) return;
      for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
        if (ent.name.startsWith('.')) continue;
        const rel = path.relative(root, path.join(dir, ent.name)).replace(/\\/g, '/');
        if (ent.isDirectory()) { if (!SKIP_DIR.test(rel + '/')) walk(path.join(dir, ent.name), depth + 1); }
        else out.push(rel);
      }
    })(root, 0);
    return out;
  }
}

function namesIn(file, text) {
  const lang = LANG[path.extname(file).slice(1)];
  const names = [];
  for (const re of PATTERNS[lang] || []) {
    for (const m of text.matchAll(re)) {
      for (const n of m[1].split(',').map((s) => (s.trim().match(NAME) || [])[1]).filter(Boolean)) {
        if (!n.startsWith('_') && !names.includes(n)) names.push(n);
      }
    }
  }
  return names;
}

const bytes = (s) => Buffer.byteLength(s, 'utf8');

function buildMap(root = process.cwd(), budget = BUDGET, all = listFiles(root)) {
  const files = all
    .filter((f) => SAFE_PATH.test(f) && SRC.test(f) && !SKIP_DIR.test(f) && !SKIP_FILE.test(f))
    .slice(0, MAX_FILES)
    .sort((a, b) => (SHARED.test(b) - SHARED.test(a)) || a.localeCompare(b));
  // One line per directory: names are enough to know something exists; grep finds the file.
  const dirs = new Map();
  for (const f of files) {
    let text;
    try {
      if (!fs.lstatSync(path.join(root, f)).isFile()) continue;
      text = fs.readFileSync(path.join(root, f), 'utf8').slice(0, 65536);
    } catch (e) { continue; }
    const names = namesIn(f, text);
    if (!names.length) continue;
    const dir = path.dirname(f) === '.' ? '.' : path.dirname(f);
    dirs.set(dir, [...(dirs.get(dir) || []), names]);
  }
  const lines = [];
  let used = 0;
  let skipped = 0;
  for (const [dir, perFile] of dirs) {
    // The first exports say what a file is; in a folder of many files (a UI kit) one name each.
    const names = [...new Set(perFile.flatMap((n) => n.slice(0, perFile.length > 8 ? 1 : 3)))];
    const line = `${dir}/: ${names.slice(0, 30).join(', ')}${names.length > 30 ? ', ...' : ''}`;
    if (used + bytes(line) > budget) { skipped++; continue; }
    lines.push(line);
    used += bytes(line) + 1;
  }
  if (!lines.length) return '';
  return 'Codebase map (what already exists; reuse it, read a file only when you need its details):\n' +
    lines.join('\n') + (skipped ? `\n(${skipped} more folders not listed)` : '');
}

// "a, b, c (+4 more)" within a byte limit; items arrive in the order they should be kept.
function list(label, items, limit) {
  const shown = [];
  for (const item of items) {
    const more = items.length - shown.length - 1;
    const line = `${label}${[...shown, item].join(', ')}${more ? ` (+${more} more)` : ''}`;
    if (bytes(line) > limit) break;
    shown.push(item);
  }
  if (!shown.length) return '';
  return `${label}${shown.join(', ')}${shown.length < items.length ? ` (+${items.length - shown.length} more)` : ''}`;
}

// Branch, ahead/behind and uncommitted files from one `git status`. A path git has to quote (spaces,
// newlines, odd bytes) or that is not a plain name is counted, never shown.
function gitState(root, limit) {
  let out;
  try {
    out = execFileSync('git', ['status', '--porcelain=v1', '--branch'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 1500, maxBuffer: 4 * 1024 * 1024 });
  } catch (e) { return ''; }
  const [head = '', ...rest] = out.split('\n');
  const name = head.replace(/^## (No commits yet on )?/, '').split('...')[0].split(' ')[0];
  const track = (/\[((?:ahead|behind) \d+(?:, behind \d+)?)\]$/.exec(head) || [])[1];
  const branch = SAFE_PATH.test(name) ? name : 'a detached or unusual branch';
  const changed = rest.filter(Boolean).map((l) => [l.slice(0, 2).trim(), l.slice(3).split(' -> ').pop()]);
  const plain = changed.filter(([, f]) => SAFE_PATH.test(f)).map(([code, f]) => `${code} ${f}`);
  const hidden = changed.length - plain.length;
  const where = `Git: on ${branch}${track ? ` (${track})` : ''}; `;
  if (!changed.length) return `${where}nothing uncommitted`;
  return list(`${where}uncommitted: `, plain.concat(hidden ? [`${hidden} other file${hidden > 1 ? 's' : ''}`] : []), limit) || `${where}${changed.length} uncommitted files`;
}

// Test, type and lint commands the project declares at its root. Only the script names: a script's
// body is free text, and the name is enough to run it.
function checks(root, limit) {
  const has = (f) => fs.existsSync(path.join(root, f));
  const read = (f) => { try { return fs.readFileSync(path.join(root, f), 'utf8').slice(0, 65536); } catch (e) { return ''; } };
  const out = [];
  try {
    const scripts = Object.keys(JSON.parse(read('package.json')).scripts || {});
    const pm = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : has('bun.lock') || has('bun.lockb') ? 'bun' : 'npm';
    for (const n of scripts) {
      // `bun test` is bun's own runner, not the script, so bun always gets `run`.
      if (/^(test|lint|typecheck|type-check|check|tsc)(:[\w:-]+)?$/.test(n)) out.push(n === 'test' && pm !== 'bun' ? `${pm} test` : `${pm} run ${n}`);
    }
  } catch (e) { /* no package.json, or not JSON */ }
  if (has('pytest.ini') || /\bpytest\b/.test(read('pyproject.toml') + read('setup.cfg') + read('tox.ini'))) out.push('pytest');
  for (const m of read('Makefile').matchAll(/^(test|check|lint)\s*:/gm)) out.push(`make ${m[1]}`);
  if (has('go.mod')) out.push('go test ./...');
  if (has('Cargo.toml')) out.push('cargo test');
  return list('Checks: ', [...new Set(out)], limit);
}

// Top-level folders, the biggest first, without generated and hidden ones.
const GENERATED = /^(node_modules|dist|build|out|vendor|venv|\.venv|__pycache__|coverage|\.next|target)$/;
function layout(files, limit) {
  const count = new Map();
  for (const f of files) {
    const top = f.split('/')[0];
    if (f.includes('/') && !top.startsWith('.') && !GENERATED.test(top) && SAFE_PATH.test(top)) count.set(top, (count.get(top) || 0) + 1);
  }
  return list('Top level: ', [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([d, n]) => `${d}/ (${n})`), limit);
}

// The home folder, its parent or a drive root is not a project: walking it is slow and would put the
// names of private folders in front of the model.
function notAProject(root) {
  const r = path.resolve(root);
  const home = path.resolve(os.homedir());
  return r === path.parse(r).root || r === home || r === path.dirname(home);
}

function buildSnapshot(root = process.cwd()) {
  if (notAProject(root)) return '';
  const files = listFiles(root);
  const head = [gitState(root, 600), checks(root, 250), layout(files, 400)].filter(Boolean);
  const map = buildMap(root, BUDGET - head.reduce((n, l) => n + bytes(l) + 1, 0), files);
  return [...head, map].filter(Boolean).join('\n');
}

module.exports = { buildMap, buildSnapshot };

if (require.main === module) process.stdout.write(buildSnapshot(process.argv[2] || process.cwd()) + '\n');
