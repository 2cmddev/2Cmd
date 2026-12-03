// Answers the 2Cmd panel in T3 Code. T3 Code runs Claude Code and Codex with their own folders, so the modes and
// stats are theirs (codex/claude-stats.mjs, codex/stats.mjs); settings and the board are T3 Code's own.
import { execFileSync } from 'node:child_process'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createClaudeLive } from '../codex/claude-stats.mjs'
import { createEvents } from '../codex/stats.mjs'
import { readJson } from '../dsh/store.js'

// shortcut: the agents' default folders and T3 Code's (~/.t3); another CLAUDE_CONFIG_DIR, CODEX_HOME or --base-dir set in T3 Code shows no panel.
const claudeDir = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex')
const STATE = join(homedir(), '.t3', 'userdata', 'statev2.sqlite')
process.env.TWOCMD_DATA = join(claudeDir, '2cmd-t3') // settings and board; before the shared modules load
const { createAnswer } = await import('../codex/answer.mjs')

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const THREAD = /^[\w:.-]{1,200}$/ // T3 Code's thread ids, such as a uuid or import:claudeAgent:<uuid>

// Shown until 2Cmd has run in the thread.
const WAITING = {
  en: 'Send a message to start. Still empty? Add 2Cmd to Claude Code or Codex',
  'zh-Hans': '发消息后显示；没有就给 Claude Code 或 Codex 装上 2Cmd',
  'zh-Hant': '傳送訊息後顯示；沒有就為 Claude Code 或 Codex 安裝 2Cmd',
  ja: 'メッセージ送信後に表示。出ない場合は Claude Code か Codex に 2Cmd を追加',
  ko: '메시지를 보내면 표시됩니다. 없으면 Claude Code나 Codex에 2Cmd를 추가하세요',
  es: 'Envía un mensaje. ¿Sigue vacío? Añade 2Cmd a Claude Code o Codex',
  fr: 'Envoyez un message. Toujours vide ? Ajoutez 2Cmd à Claude Code ou Codex',
  de: 'Nachricht senden. Noch leer? 2Cmd zu Claude Code oder Codex hinzufügen',
  pt: 'Envie uma mensagem. Continua vazio? Adicione o 2Cmd ao Claude Code ou Codex',
  ru: 'Отправьте сообщение. Всё ещё пусто? Добавьте 2Cmd в Claude Code или Codex',
  vi: 'Hãy gửi một tin nhắn. Vẫn trống? Hãy thêm 2Cmd vào Claude Code hoặc Codex',
}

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
  const thread = { agent, native: UUID.test(row.native ?? '') ? row.native : undefined, at: Date.now() }
  threads.set(id, thread)
  return thread
}

const claudeLive = createClaudeLive(claudeDir)
const panels = {
  claude: createAnswer({
    host: 'claude',
    app: 'T3 Code',
    waiting: WAITING,
    idPattern: UUID,
    liveOf: claudeLive,
    eventsOf: (id, live) => live?.events ?? [],
    pendingPath: id => join(claudeDir, '2cmd-pending', id), // read by hooks/2cmd-mode-tracker.js with the next message
  }),
  codex: createAnswer({
    host: 'codex',
    app: 'T3 Code',
    waiting: WAITING,
    idPattern: UUID,
    liveOf: id => readJson(join(codexHome, '2cmd', 'live', `${id}.json`)), // what hooks/2cmd-runtime.js keeps for Codex
    eventsOf: createEvents(codexHome),
    pendingPath: id => join(codexHome, '2cmd', 'pending', id),
  }),
}
const NONE = '00000000-0000-0000-0000-000000000000' // a session with nothing yet, before the agent has started

export async function answer(request) {
  if (typeof request?.id !== 'string') return panels.claude(request) // start, settings and the board
  const thread = threadOf(request.id)
  if (!thread) throw new Error('refused') // another agent: no panel
  if (!thread.native && request.op !== 'state') throw new Error('no session yet')
  return panels[thread.agent]({ ...request, id: thread.native ?? NONE })
}
