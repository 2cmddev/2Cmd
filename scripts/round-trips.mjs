#!/usr/bin/env node
// Round trips in this machine's Claude Code conversations, before and after a date (default: the day the
// snapshot and the "one turn" rule landed). Reads only tool names, file paths and command heads; prints counts.
// shortcut: Claude Code only, and the groups hold different tasks, so this shows a trend, not a controlled result.
// Usage: node scripts/round-trips.mjs [YYYY-MM-DD]
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const since = process.argv[2] || '2026-12-05'
const READS = new Set(['Read', 'Grep', 'Glob', 'LS'])
const LOOK = /^\s*(cd [^;&]+&&\s*)?(ls|find|tree|git (status|log))\b/
const readOnly = /^\s*(cd [^;&]+&&\s*)?(ls|cat|head|tail|sed -n|grep|rg|find|tree|wc|git (status|log|diff|show))\b/
const isRead = t => READS.has(t.name) || (t.name === 'Bash' && readOnly.test(t.input?.command || ''))
const CHECK = /\b(npm (run )?(test|lint|typecheck|check|build)|pnpm|yarn (test|lint)|pytest|tsc|eslint|ruff|mypy|cargo (test|check|clippy|build)|go (test|vet|build)|make (test|check|lint)|node --test|vitest|jest)\b/
const isCheck = t => t.name === 'Bash' && CHECK.test(t.input?.command || '')
const isLook = t => t.name === 'Glob' || t.name === 'LS' || (t.name === 'Bash' && LOOK.test(t.input?.command || ''))

export function sessionOf(lines) {
  const turns = new Map()
  let on = null, started = null
  for (const line of lines) {
    let r
    try { r = JSON.parse(line) } catch { continue }
    if (r.isSidechain) continue
    started ??= r.timestamp
    const type = String(r.attachment?.type || '')
    if (type.startsWith('hook')) {
      const text = JSON.stringify(r.attachment)
      if (text.includes('MODE ACTIVE')) on = true
      else if (text.includes('MODE OFF')) on = false
    }
    const content = r.message?.content
    if (r.type !== 'assistant' || !Array.isArray(content)) continue
    const tools = content.filter(c => c.type === 'tool_use')
    if (tools.length) turns.set(r.message.id, [...(turns.get(r.message.id) || []), ...tools])
  }
  const list = [...turns.values()]
  return {
    on, started, turns: list.length,
    multi: list.filter(t => t.length > 1).length,
    readThenRead: list.filter((t, i) => t.length === 1 && isRead(t[0]) && list[i + 1]?.every(isRead)).length,
    lookFirst: list.slice(0, 3).some(t => t.some(isLook)),
    checkThenCheck: list.filter((t, i) => t.length === 1 && isCheck(t[0]) && list[i + 1]?.length === 1 && isCheck(list[i + 1][0]) && list[i + 1][0].input.command !== t[0].input.command).length,
  }
}

function* transcripts(dir) {
  for (const project of readdirSync(dir)) {
    const path = join(dir, project)
    if (!statSync(path).isDirectory()) continue
    for (const name of readdirSync(path)) if (name.endsWith('.jsonl')) yield join(path, name)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const groups = {}
  for (const file of transcripts(join(homedir(), '.claude', 'projects'))) {
    if (statSync(file).size > 60e6) continue
    const s = sessionOf(readFileSync(file, 'utf8').split('\n'))
    if (s.turns < 3 || !s.started) continue
    const key = `${s.started.slice(0, 10) >= since ? 'after' : 'before'} ${s.on ? '2Cmd on' : '2Cmd off'}`
    const g = groups[key] ??= { sessions: 0, turns: 0, multi: 0, readThenRead: 0, lookFirst: 0, checkThenCheck: 0 }
    g.sessions++; g.turns += s.turns; g.multi += s.multi; g.readThenRead += s.readThenRead; g.lookFirst += s.lookFirst; g.checkThenCheck += s.checkThenCheck
  }
  const pct = (a, b) => b ? `${(100 * a / b).toFixed(a < b / 10 ? 1 : 0)}%` : '–' // small shares keep a decimal
  console.log(`Split at ${since}. Lower is better except "several tools in one turn".`)
  console.table(Object.fromEntries(Object.entries(groups).sort().map(([k, g]) => [k, {
    sessions: g.sessions, 'tool turns': g.turns,
    'several tools in one turn': pct(g.multi, g.turns),
    'lone read, then another read': pct(g.readThenRead, g.turns),
    'lone check, then another check': pct(g.checkThenCheck, g.turns),
    'ls/find/git status in first 3 turns': pct(g.lookFirst, g.sessions),
  }])))
}
