// Turns an Antigravity conversation record (transcript.jsonl) into the events dsh/stats.js understands. The record
// holds the chat too, so only each step's type, source, time, model and token counts are used.
import { readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, sep } from 'node:path'

const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const count = value => (Number.isSafeInteger(value) && value >= 0 ? value : 0)

/** The App's record of one conversation, only inside Antigravity's own folder. */
export function recordPath(id, home = homedir()) {
  if (!ID.test(id)) return undefined
  try {
    const brain = realpathSync(join(home, '.gemini', 'antigravity', 'brain'))
    const file = realpathSync(join(brain, id, '.system_generated', 'logs', 'transcript.jsonl'))
    return file.startsWith(brain + sep) ? file : undefined
  } catch {
    return undefined // no record yet
  }
}

export function eventsOf(file) {
  if (!file) return []
  let text
  try { text = readFileSync(file, 'utf8') } catch { return [] }
  const events = []
  let turn = 0
  let last // time of the latest step in the open turn
  const close = () => { if (turn > 0 && last !== undefined) events.push({ type: 'turn/end', time: last, data: { turn } }) }
  for (const line of text.split('\n')) {
    if (!line) continue
    let step
    try { step = JSON.parse(line) } catch { continue }
    const time = Date.parse(step.created_at)
    if (Number.isNaN(time)) continue
    if (step.type === 'USER_INPUT' && step.source === 'USER_EXPLICIT') {
      close()
      events.push({ type: 'turn/start', time, data: { turn: ++turn } })
    } else if (turn > 0 && step.type === 'PLANNER_RESPONSE' && typeof step.model === 'string') {
      // Antigravity counts cached tokens apart from the input.
      const usage = { inputTokens: count(step.input_tokens), cacheReadTokens: count(step.cache_read_tokens), cacheWriteTokens: 0, outputTokens: count(step.output_tokens) }
      events.push({ type: 'assistant/message', time, data: { turn, usage, message: { source: { model: step.model } } } })
    }
    if (turn > 0) last = time
  }
  // shortcut: the open turn ends at its latest step, and times are whole seconds, so AI time is approximate.
  close()
  return events
}
