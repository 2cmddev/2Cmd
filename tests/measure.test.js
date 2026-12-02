// scripts/measure.mjs: per-host medians, split by whether 2Cmd kept a mode for the conversation.
const test = require('node:test');
const assert = require('node:assert/strict');

test('summarize splits by 2Cmd and takes per-turn medians', { skip: Number(process.versions.node.split('.')[0]) < 24 && 'needs Node 24, like the DSH code it uses' }, async () => {
  const { summarize } = await import('../scripts/measure.mjs');
  const rows = [
    { host: 'codex', with: false, turns: 2, tokens: 200, ms: 4000, cost: 0.2 },
    { host: 'codex', with: false, turns: 1, tokens: 300, ms: 1000, cost: null },
    { host: 'codex', with: false, turns: 4, tokens: 200, ms: 4000, cost: 0.4 },
    { host: 'codex', with: true, turns: 2, tokens: 100, ms: 2000, cost: 0.1 },
  ];
  assert.deepEqual(summarize(rows), [
    { host: 'codex', group: 'without', conversations: 3, turns: 7, tokensPerTurn: 100, costPerTurn: 0.1, secondsPerTurn: 1 },
    { host: 'codex', group: 'with 2Cmd', conversations: 1, turns: 2, tokensPerTurn: 50, costPerTurn: 0.05, secondsPerTurn: 1 },
  ]);
});
