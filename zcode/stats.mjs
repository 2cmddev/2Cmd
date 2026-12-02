// Turns ZCode's usage tables into the events dsh/stats.js understands. Only times, model names and token counts are
// read, never a table that holds the chat, and the database is opened read-only.
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const databasePath = (home = homedir()) => join(home, '.zcode', 'cli', 'db', 'db.sqlite')

let open // node:sqlite; missing before Node 22.5, and then there are no stats
try { open = createRequire(import.meta.url)('node:sqlite').DatabaseSync } catch { /* no stats */ }
const count = value => (Number.isSafeInteger(value) && value >= 0 ? value : 0)

/** One conversation's turns and model calls, oldest first. */
export function eventsOf(id, file = databasePath()) {
  if (!open) return []
  let db
  try {
    db = new open(file, { readOnly: true })
    const turns = db.prepare('SELECT turn_id, started_at, completed_at, status FROM turn_usage WHERE session_id = ? ORDER BY started_at').all(id)
    const calls = db.prepare('SELECT turn_id, model_id, started_at, completed_at, status, input_tokens, output_tokens, cache_creation_input_tokens, cache_read_input_tokens FROM model_usage WHERE session_id = ? ORDER BY started_at').all(id)
    const events = []
    turns.forEach((turn, i) => {
      const n = i + 1
      events.push({ type: 'turn/start', time: turn.started_at, data: { turn: n } })
      for (const call of calls) {
        if (call.turn_id !== turn.turn_id || call.status === 'running') continue
        // ZCode counts cached tokens as part of the input, as Codex does.
        const cacheReadTokens = count(call.cache_read_input_tokens)
        const cacheWriteTokens = count(call.cache_creation_input_tokens)
        const usage = { inputTokens: Math.max(0, count(call.input_tokens) - cacheReadTokens - cacheWriteTokens), cacheReadTokens, cacheWriteTokens, outputTokens: count(call.output_tokens) }
        events.push({ type: 'assistant/message', time: call.completed_at ?? call.started_at, data: { turn: n, usage, message: { source: { model: call.model_id } } } })
      }
      // shortcut: time spent waiting for an approval counts as AI time; ZCode's tables do not say how long it waited.
      if (turn.status !== 'running' && turn.completed_at) events.push({ type: 'turn/end', time: turn.completed_at, data: { turn: n } })
    })
    return events
  } catch {
    return [] // no database yet, or ZCode changed its tables
  } finally {
    db?.close()
  }
}
