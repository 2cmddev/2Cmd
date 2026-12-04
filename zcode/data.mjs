// Answers the ZCode panel: ZCode's own folder, conversation ids and usage tables, on top of codex/answer.mjs.
import { homedir } from 'node:os'
import { join } from 'node:path'
import { eventsOf } from './stats.mjs'

process.env.TWOCMD_DATA = join(homedir(), '.zcode', '2cmd') // before the shared modules load; hooks/2cmd-runtime.js uses the same folder
const { createAnswer, PLUGIN_WAITING } = await import('../codex/answer.mjs')

export const answer = createAnswer({
  host: 'zcode',
  app: 'ZCode',
  waiting: PLUGIN_WAITING,
  idPattern: /^sess_[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,
  eventsOf: id => eventsOf(id),
})
