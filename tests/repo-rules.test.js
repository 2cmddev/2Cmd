// House rules that used to live only in CLAUDE.md, checked instead of read.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0')
  .filter(file => file && !file.includes('node_modules/') && fs.existsSync(path.join(root, file)));
const texts = tracked.filter(file => !/\.(png|jpe?g|gif|ico|webp|woff2?|zip|gz)$/i.test(file));

test('the old project name only appears in the credits, licenses, benchmarks and its import marker', () => {
  const allowed = [
    /^benchmarks\//, /(^|\/)LICENSE$/, /^README\.md$/, /^docs\/i18n\/README\./, /^site\/(.+\/)?index\.html$/,
    /^site\/texts\//, /^site\/build\.js$/, /^CLAUDE\.md$/,
    /^hooks\/2cmd-band-import\.js$/, /^tests\/band-import\.test\.js$/, /^tests\/repo-rules\.test\.js$/,
  ];
  const found = texts.filter(file => !allowed.some(re => re.test(file)) && /ponytail/i.test(read(file)));
  assert.deepEqual(found, []);
});

test('no private paths or personal mail in tracked files', () => {
  const placeholder = new Set(['me', 'you', 'name', 'user', 'runner', 'USERNAME']);
  const found = [];
  for (const file of texts) {
    const text = read(file);
    if (/\/Volumes\/|@gmail\.com/.test(text)) found.push(file);
    for (const [, who] of text.matchAll(/\/Users\/([A-Za-z][\w.-]+)/g)) if (!placeholder.has(who)) found.push(`${file}: ${who}`);
  }
  assert.deepEqual(found, []);
});

test('every copy of the logo draws the same shapes as assets/icon.svg', () => {
  const shapes = [...read('assets/icon.svg').matchAll(/ d="([^"]+)"/g)].map(m => m[1]);
  assert.ok(shapes.length >= 2);
  for (const copy of ['hooks/band/logo.ts', 'codex/page.js', 'paseo/client/icon.svg', 'dsh/client.js']) {
    for (const d of shapes) assert.ok(read(copy).includes(d), `${copy} is out of date with assets/icon.svg`);
  }
});

test('every list of modes has the five modes', () => {
  const modes = read('hooks/2cmd-config.js').match(/RUNTIME_MODES = \[([^\]]+)\]/)[1].match(/[a-z]+/g).filter(m => m !== 'off');
  assert.deepEqual(modes, ['hindsight', 'reuse', 'pushback', 'scout', 'hifi']);
  for (const file of ['__init__.py', 'dsh/index.js', 'dsh/build.mjs', 'dsh/client.js', 'hooks/band/register.tsx', 'pi-extension/names.js']) {
    for (const mode of modes) assert.match(read(file), new RegExp(`\\b${mode}\\b`), `${file} has no ${mode}`);
  }
});

test('the gain scoreboards show the measured numbers the site shows', () => {
  const measured = Function(`const window = {}; ${read('site/support.js')}; return window.MEASURED`)();
  for (const copy of ['skills/2cmd-gain/SKILL.md', 'commands/2cmd-gain.toml', '.opencode/command/2cmd-gain.md', 'docs/showcase.md']) {
    for (const key of ['lines', 'tokens', 'cost', 'time']) {
      const saved = measured[key];
      assert.ok(read(copy).includes(`${100 - saved}%`) && read(copy).includes(`${saved}%`), `${copy}: ${key} is not ${saved}%`);
    }
  }
});
