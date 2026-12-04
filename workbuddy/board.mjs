import { readFileSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { boardHtml } from '../dsh/board.js'
import { taskOf } from '../dsh/ledger.js'
import { statsOf } from '../dsh/stats.js'

const { strings } = JSON.parse(readFileSync(new URL('../dsh/bundle.json', import.meta.url), 'utf8'))
const footers = {
  en: 'Token counts, turns, and elapsed time come from local WorkBuddy session records.',
  'zh-Hans': 'Token、轮数和用时来自 WorkBuddy 本地会话记录。',
  'zh-Hant': 'Token、輪數和用時來自 WorkBuddy 本機會話紀錄。',
}

/** A WorkBuddy session record's turns, in dsh/stats.js events, with its folder and title. */
export function recordEvents(text) {
  const events = []
  const replies = new Map()
  let turn = 0, last, cwd, title
  for (const line of text.split('\n')) {
    let entry
    try { entry = JSON.parse(line) } catch { continue }
    const timestamp = entry?.timestamp
    const time = typeof timestamp === 'number' ? new Date(timestamp).getTime() : Date.parse(timestamp)
    if (!Number.isFinite(time)) continue
    if (typeof entry.cwd === 'string') cwd ||= entry.cwd
    if (entry.type === 'ai-title' && typeof entry.aiTitle === 'string') title = entry.aiTitle
    if (entry.type === 'message' && entry.role === 'user') {
      if (last !== undefined) events.push({ type: 'turn/end', time: last, data: { turn } })
      events.push({ type: 'turn/start', time, data: { turn: ++turn } })
      last = undefined
    } else if (entry.type === 'function_call' || (entry.type === 'message' && entry.role === 'assistant')) {
      const { messageId, model, usage } = entry.providerData ?? {}
      if (![usage?.inputTokens, usage?.outputTokens].every(n => Number.isSafeInteger(n) && n >= 0)) continue
      if (turn === 0) events.push({ type: 'turn/start', time, data: { turn: ++turn } })
      const event = { type: 'assistant/message', time, data: { turn, usage: { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens }, message: { source: { model: typeof model === 'string' ? model : '' } } } }
      const previous = typeof messageId === 'string' ? replies.get(messageId) : undefined
      if (previous !== undefined && events[previous].data.turn !== turn) continue
      if (previous !== undefined) events[previous] = event
      else {
        if (typeof messageId === 'string') replies.set(messageId, events.length)
        events.push(event)
      }
      last = time
    }
  }
  if (last !== undefined) events.push({ type: 'turn/end', time: last, data: { turn } })
  return { events, cwd, title }
}

export async function taskFromRecord(file) {
  const { events, cwd, title } = recordEvents(await readFile(file, 'utf8'))
  const stats = statsOf(events)
  // WorkBuddy reports credits. Provider list prices would give the board a different cost.
  return taskOf({ header: { cwd }, snapshotEvents: () => [{ type: 'session/title', data: { title } }] }, { ...stats, cost: null }, '')
}

export async function workbuddyBoard(config, locale = Intl.DateTimeFormat().resolvedOptions().locale) {
  const projects = join(config, 'projects')
  const dirs = await readdir(projects, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  const tasks = []
  for (const dir of dirs.filter(dir => dir.isDirectory())) {
    const folder = join(projects, dir.name)
    for (const file of await readdir(folder, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.jsonl')) continue
      const task = await taskFromRecord(join(folder, file.name))
      if (task) tasks.push(task)
    }
  }
  const lang = /^zh-(hant|tw|hk|mo)/i.test(locale) ? 'zh-Hant' : /^zh/i.test(locale) ? 'zh-Hans' : 'en'
  return boardHtml(tasks, Date.now(), { lang, t: { ...strings[lang], footer: footers[lang] } })
}
