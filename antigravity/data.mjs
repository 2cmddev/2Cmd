// Answers the 2Cmd page in the Antigravity app (antigravity/launch.mjs): settings, the update check and the board.
// Same folder and host as the side panel (antigravity/server.mjs), so both show the same settings.
import { homedir } from 'node:os'
import { join } from 'node:path'

process.env.TWOCMD_DATA = join(homedir(), '.gemini', '2cmd') // before the shared modules load
const { createAnswer } = await import('../codex/answer.mjs')

// The page names no conversation, so no id is accepted.
export const answer = createAnswer({ host: 'antigravity', app: 'Antigravity', waiting: {}, idPattern: /(?!)/, eventsOf: () => [] })
