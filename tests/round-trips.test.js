const test = require('node:test')
const assert = require('node:assert')

test('round-trips counts lone reads, multi-tool turns and opening look-arounds', async () => {
  const { sessionOf } = await import('../scripts/round-trips.mjs')
  const turn = (id, ...tools) => JSON.stringify({ type: 'assistant', timestamp: '2026-12-06T00:00:00Z', message: { id, content: tools.map(([name, input]) => ({ type: 'tool_use', name, input })) } })
  const s = sessionOf([
    JSON.stringify({ attachment: { type: 'hook_success', content: 'TWOCMD MODE ACTIVE — level: reuse' } }),
    turn('a', ['Bash', { command: 'git status --short' }]),
    turn('b', ['Read', { file_path: 'x.js' }]),
    turn('c', ['Read', { file_path: 'y.js' }], ['Grep', { pattern: 'z' }]),
    turn('d', ['Edit', { file_path: 'y.js' }]),
    turn('e', ['Bash', { command: 'npm test' }]),
    turn('f', ['Bash', { command: 'npm run lint' }]),
  ])
  assert.deepStrictEqual(s, { on: true, started: '2026-12-06T00:00:00Z', turns: 6, multi: 1, readThenRead: 2, lookFirst: true, checkThenCheck: 1 })
})
