// Answers the 2Cmd panel in T3 Code. T3 Code runs Claude Code and Codex with their own folders, so the modes and
// stats are theirs (codex/claude-stats.mjs, codex/stats.mjs); settings and the board are T3 Code's own.
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'

// shortcut: T3 Code's default folder (~/.t3); another --base-dir shows no panel.
const STATE = join(homedir(), '.t3', 'userdata', 'statev2.sqlite')
process.env.TWOCMD_DATA = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), '2cmd-t3') // settings and board; before the shared modules load
const { createAgentAnswer } = await import('../codex/agents.mjs')

const THREAD = /^[\w:.-]{1,200}$/ // T3 Code's thread ids, such as a uuid or import:claudeAgent:<uuid>

// The agent a thread runs now (it can change mid-thread) and that agent's own session id. T3 Code's records, read only.
const AGENTS = { claudeAgent: 'claude', codex: 'codex' }
const threads = new Map() // thread id -> { agent, native, at }
export function threadOf(id) {
  if (!THREAD.test(id)) return undefined
  const known = threads.get(id)
  if (known && Date.now() - known.at < 5000) return known
  let row
  try {
    row = JSON.parse(execFileSync('/usr/bin/sqlite3', ['-readonly', '-json', STATE, `select t.default_provider as fallback, p.provider, json_extract(p.payload_json, '$.nativeThreadRef.nativeId') as native from orchestration_v2_projection_threads t left join orchestration_v2_projection_provider_threads p on p.provider_thread_id = t.active_provider_thread_id where t.thread_id = '${id}'`], { encoding: 'utf8', timeout: 3000 }) || '[]')[0]
  } catch {
    return undefined
  }
  const agent = AGENTS[row?.provider ?? row?.fallback]
  if (!agent) return undefined
  const thread = { agent, native: row.native ?? undefined, at: Date.now() }
  threads.set(id, thread)
  return thread
}

const panel = createAgentAnswer('T3 Code')
export const answer = request => panel(request, threadOf)
