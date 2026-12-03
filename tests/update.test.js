const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

// dsh/update.js: "Check for updates" in 2Cmd's settings reads 2cmd.dev/api/version.json and compares versions.
const read = file => JSON.parse(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'));
const answer = (status, body) => async () => ({ ok: status === 200, json: async () => body });

test('check for updates: newer, latest, and no answer', async () => {
  const { checkUpdate, isNewer, siteUrl } = await import('../dsh/update.js');
  assert.equal(isNewer('0.1.0', '0.0.9'), true);
  assert.equal(isNewer('0.0.10', '0.0.9'), true); // by number, not text
  assert.equal(isNewer('1.0.0', '1.0.0'), false);
  assert.equal(isNewer('0.9.0', '1.0.0'), false);

  assert.deepEqual(await checkUpdate('0.0.1', answer(200, { version: '0.2.0' })), { current: '0.0.1', latest: '0.2.0', newer: true });
  assert.deepEqual(await checkUpdate('0.2.0', answer(200, { version: '0.2.0' })), { current: '0.2.0', latest: '0.2.0', newer: false });
  // Not on the site yet, a page instead of the file, a strange version, or no network: no latest, so the site is offered.
  assert.deepEqual(await checkUpdate('0.0.1', answer(404, {})), { current: '0.0.1' });
  assert.deepEqual(await checkUpdate('0.0.1', async () => ({ ok: true, json: async () => { throw new SyntaxError('html') } })), { current: '0.0.1' });
  assert.deepEqual(await checkUpdate('0.0.1', answer(200, { version: '<b>1' })), { current: '0.0.1' });
  assert.deepEqual(await checkUpdate('0.0.1', async () => { throw new Error('offline') }), { current: '0.0.1' });

  assert.equal(siteUrl('en'), 'https://2cmd.dev/');
  assert.equal(siteUrl('zh-Hans'), 'https://2cmd.dev/zh/');
  assert.equal(siteUrl('zh-Hant'), 'https://2cmd.dev/zh-hant/');
  assert.equal(siteUrl('ja'), 'https://2cmd.dev/ja/');
});

test('one version everywhere the update check reads it, and on the site', () => {
  const version = read('package.json').version;
  assert.equal(read('dsh/package.json').version, version); // DSH's own copy
  assert.equal(read('paseo/package.json').version, version);
  assert.deepEqual(read('site/api/version.json'), { version }); // run node site/build.js after changing the version
});
