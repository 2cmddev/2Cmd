// Answers 2Cmd in the Antigravity app (antigravity/launch.mjs): the panel over a chat's message box and the 2Cmd page
// (settings, the update check and the board). Same folder and host as the side panel (antigravity/server.mjs) and the
// hooks (hooks/2cmd-antigravity.js), so all show the same settings and modes.
import { homedir } from 'node:os'
import { join } from 'node:path'
import { eventsOf, recordPath } from './stats.mjs'

process.env.TWOCMD_DATA = join(homedir(), '.gemini', '2cmd') // before the shared modules load
const { createAnswer, PLUGIN_WAITING } = await import('../codex/answer.mjs')

export const answer = createAnswer({
  host: 'antigravity',
  app: 'Antigravity',
  waiting: PLUGIN_WAITING,
  idPattern: /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,
  eventsOf: id => eventsOf(recordPath(id)),
})
