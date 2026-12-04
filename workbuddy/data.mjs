// Answers 2Cmd in WorkBuddy (workbuddy/launch.mjs): the panel over a chat's message box and the 2Cmd page, with the same
// settings as the other apps, and the board from WorkBuddy's own session records (workbuddy/board.mjs), opened in the browser.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { recordEvents, workbuddyBoard } from './board.mjs'

const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/

/** config: WorkBuddy's folder (~/.workbuddy, or ~/.workbuddy-ai for WorkBuddy AI). */
export async function answerFor(config) {
  // Before the shared modules load; the plugin's hooks keep each conversation's mode in the same folder (hooks/2cmd-runtime.js).
  process.env.TWOCMD_DATA = join(config, '2cmd')
  const { createAnswer, openTarget, PLUGIN_WAITING } = await import('../codex/answer.mjs')
  // A conversation's record: projects/<its folder>/<id>.jsonl.
  const recordOf = (id) => {
    const projects = join(config, 'projects')
    let dirs = []
    try { dirs = readdirSync(projects) } catch { return undefined }
    return dirs.map(dir => join(projects, dir, `${id}.jsonl`)).find(existsSync)
  }
  const eventsOf = (id) => {
    const file = recordOf(id)
    if (!file) return []
    // WorkBuddy bills in credits: without the model, no list-price cost is shown, as on the board.
    return recordEvents(readFileSync(file, 'utf8')).events.map(event => (event.type === 'assistant/message' ? { ...event, data: { ...event.data, message: { source: { model: '' } } } } : event))
  }
  const base = createAnswer({ host: 'workbuddy', app: 'WorkBuddy', waiting: PLUGIN_WAITING, idPattern: ID, eventsOf })
  return async function answer(request, options) {
    if (request?.op !== 'board') return base(request, options)
    const file = join(config, '2cmd', 'board.html')
    mkdirSync(join(config, '2cmd'), { recursive: true, mode: 0o700 })
    writeFileSync(file, await workbuddyBoard(config, request.language), { mode: 0o600 })
    await openTarget(file)
    return {}
  }
}
