#!/usr/bin/env node
// Compares this machine's own conversations with and without 2Cmd: tokens, cost and AI time per turn.
// Only numbers are read: the same per-host readers the panels use (times, models, token counts), never chat text.
// A conversation counts as "with 2Cmd" when 2Cmd's hook kept a mode other than off for it.
// shortcut: the two groups hold different tasks, so this shows a trend, not a controlled result; the benchmark
// (benchmarks/agentic) is the controlled one. Run it again after a week or two of real use.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const home = homedir()
const { statsOf } = await import('../dsh/stats.js')
const { readJson } = await import('../dsh/store.js')

const modeOf = (dir, id) => readJson(join(dir, 'live', `${id}.json`))?.mode
const withOf = mode => Boolean(mode) && mode !== 'off'
const files = (dir, test) => {
  const out = []
  const walk = (d) => { for (const name of existsSync(d) ? readdirSync(d) : []) { const p = join(d, name); statSync(p).isDirectory() ? walk(p) : test(name) && out.push(p) } }
  walk(dir)
  return out
}
const row = (host, id, mode, s) => ({ host, id, with: withOf(mode), turns: s.turns, tokens: s.tokens, ms: s.ms, cost: s.cost?.total ?? null })

export async function collect() {
  const rows = []
  // Codex: its own conversation records.
  const { createReader } = await import('../codex/stats.mjs')
  const codex = process.env.CODEX_HOME || join(home, '.codex')
  for (const file of files(join(codex, 'sessions'), n => n.endsWith('.jsonl')).concat(files(join(codex, 'archived_sessions'), n => n.endsWith('.jsonl')))) {
    const id = /([0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})\.jsonl$/.exec(basename(file))?.[1]
    if (id) rows.push(row('codex', id, modeOf(join(codex, '2cmd'), id), statsOf(createReader()(file))))
  }
  // ZCode: its usage tables.
  const zcode = await import('../zcode/stats.mjs')
  try {
    const { DatabaseSync } = await import('node:sqlite')
    const db = new DatabaseSync(zcode.databasePath(home), { readOnly: true })
    const ids = db.prepare('SELECT DISTINCT session_id AS id FROM turn_usage').all().map(r => r.id)
    db.close()
    for (const id of ids) rows.push(row('zcode', id, modeOf(join(home, '.zcode', '2cmd'), id), statsOf(zcode.eventsOf(id, zcode.databasePath(home)))))
  } catch { /* no ZCode, or Node without node:sqlite */ }
  // Antigravity: each conversation's record.
  const agy = await import('../antigravity/stats.mjs')
  const brain = join(home, '.gemini', 'antigravity', 'brain')
  for (const id of existsSync(brain) ? readdirSync(brain) : []) {
    const file = agy.recordPath(id, home)
    if (file) rows.push(row('antigravity', id, modeOf(join(home, '.gemini', '2cmd'), id), statsOf(agy.eventsOf(file))))
  }
  // DSH: the board's own rows already hold each task's totals and mode.
  {
    for (const file of files(join(home, '.dsh', '2cmd', 'sessions'), n => n.endsWith('.json'))) {
      const t = readJson(file)
      if (t?.turns > 0) rows.push({ host: 'dsh', id: basename(file, '.json'), with: withOf(t.mode), turns: t.turns, tokens: t.tokens, ms: (t.agentMinutes ?? 0) * 60000, cost: typeof t.cost === 'number' ? t.cost : null })
    }
  }
  return rows.filter(r => r.turns > 0)
}

const median = (xs) => {
  const v = xs.filter(x => typeof x === 'number' && Number.isFinite(x)).sort((a, b) => a - b)
  return v.length ? (v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2) : null
}

/** Per host and group: conversations, turns, and the median per-turn tokens, cost and AI seconds. */
export function summarize(rows) {
  const out = []
  for (const host of [...new Set(rows.map(r => r.host))].sort()) {
    for (const group of [false, true]) {
      const g = rows.filter(r => r.host === host && r.with === group)
      if (!g.length) continue
      out.push({
        host, group: group ? 'with 2Cmd' : 'without', conversations: g.length, turns: g.reduce((a, r) => a + r.turns, 0),
        tokensPerTurn: median(g.map(r => r.tokens / r.turns)),
        costPerTurn: median(g.map(r => (r.cost === null ? null : r.cost / r.turns))),
        secondsPerTurn: median(g.map(r => r.ms / r.turns / 1000)),
      })
    }
  }
  return out
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const table = summarize(await collect())
  const f = (x, d = 0) => (x === null ? '–' : x.toFixed(d))
  console.log('host         group        convs  turns  tokens/turn  $/turn   AI s/turn')
  for (const r of table) console.log(`${r.host.padEnd(12)} ${r.group.padEnd(12)} ${String(r.conversations).padStart(5)} ${String(r.turns).padStart(6)} ${f(r.tokensPerTurn).padStart(12)} ${f(r.costPerTurn, 4).padStart(8)} ${f(r.secondsPerTurn, 1).padStart(10)}`)
  console.log('\nMedians per conversation. Different tasks in each group: a trend, not a controlled result.')
}
