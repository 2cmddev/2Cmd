// Answers the 2Cmd page in WorkBuddy (workbuddy/launch.mjs): the same settings as the other apps' 2Cmd page, and the
// board from WorkBuddy's own session records (workbuddy/board.mjs), opened in the browser.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { workbuddyBoard } from './board.mjs'

/** config: WorkBuddy's folder (~/.workbuddy, or ~/.workbuddy-ai for WorkBuddy AI). */
export async function answerFor(config) {
  process.env.TWOCMD_DATA = join(config, '2cmd') // before the shared modules load
  const { createAnswer, openTarget } = await import('../codex/answer.mjs')
  const base = createAnswer({ host: 'workbuddy', app: 'WorkBuddy', waiting: {}, idPattern: /(?!)/, eventsOf: () => [] })
  return async function answer(request, options) {
    if (request?.op !== 'board') return base(request, options)
    const file = join(config, '2cmd', 'board.html')
    mkdirSync(join(config, '2cmd'), { recursive: true, mode: 0o700 })
    writeFileSync(file, await workbuddyBoard(config, request.language), { mode: 0o600 })
    await openTarget(file)
    return {}
  }
}
