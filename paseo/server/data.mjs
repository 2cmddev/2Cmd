// Answers the 2Cmd panel in Paseo. Loaded at run time by server/bridge.ts, outside Paseo's plugin compiler, so it can
// use 2Cmd's shared modules: Paseo runs Claude Code and Codex with their own folders, so the modes and stats are theirs.
import { readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const paseoHome = process.env.PASEO_HOME || join(homedir(), '.paseo')
process.env.TWOCMD_DATA = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), '2cmd-paseo') // settings and board; before the shared modules load
const { createAgentAnswer } = await import('../../codex/agents.mjs')

const AGENT = /^[\w-]{1,100}$/
// The agent a Paseo agent runs now (it can switch mid-session) and that agent's own session id: Paseo's own record
// of it, <paseo home>/agents/<project>/<agent id>.json, read only.
// shortcut: Paseo's stored agent format, not a plugin API; check it when Paseo changes how it stores agents.
const agents = new Map() // agent id -> { agent, native, at }
export function agentOf(id) {
  if (!AGENT.test(id)) return undefined
  const known = agents.get(id)
  if (known && Date.now() - known.at < 3000) return known
  const root = join(paseoHome, 'agents')
  let record
  try {
    for (const dir of readdirSync(root, { withFileTypes: true })) {
      if (!dir.isDirectory()) continue
      try { record = JSON.parse(readFileSync(join(root, dir.name, `${id}.json`), 'utf8')) } catch {}
      if (record) break
    }
  } catch {}
  if (!record) return undefined
  const handle = record.persistence ?? record.runtimeInfo
  const agent = { agent: handle?.provider ?? record.provider, native: handle?.sessionId ?? undefined, at: Date.now() }
  agents.set(id, agent)
  return agent
}

const panel = createAgentAnswer('Paseo')
export const answer = request => panel(request, agentOf)
