// The panel's answers for an app that runs both Claude Code and Codex (T3 Code, Paseo): each agent's modes and
// stats come from its own folder; settings and the board from the app's (TWOCMD_DATA, set before this loads).
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createAnswer } from './answer.mjs'
import { createClaudeLive } from './claude-stats.mjs'
import { createEvents } from './stats.mjs'
import { install, tools, toolTexts } from './install.mjs'
import { readJson } from '../dsh/store.js'

// shortcut: the agents' default folders; an app that starts them with another CLAUDE_CONFIG_DIR or CODEX_HOME shows no stats.
export const claudeDir = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex')
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const NONE = '00000000-0000-0000-0000-000000000000' // a session with nothing yet, before the agent has started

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

/** answer(request, threadOf): threadOf(id) gives the app's thread as { agent: 'claude' | 'codex', native? }, or nothing. */
export function createAgentAnswer(app) {
  const panels = {
    claude: createAnswer({
      host: 'claude',
      app,
      waiting: WAITING,
      idPattern: UUID,
      liveOf: createClaudeLive(claudeDir),
      eventsOf: (id, live) => live?.events ?? [],
      pendingPath: id => join(claudeDir, '2cmd-pending', id), // read by hooks/2cmd-mode-tracker.js with the next message
    }),
    codex: createAnswer({
      host: 'codex',
      app,
      waiting: WAITING,
      idPattern: UUID,
      liveOf: id => readJson(join(codexHome, '2cmd', 'live', `${id}.json`)), // what hooks/2cmd-runtime.js keeps for Codex
      eventsOf: createEvents(codexHome),
      pendingPath: id => join(codexHome, '2cmd', 'pending', id),
    }),
  }
  return async function answer(request, threadOf) {
    // The tools section of the app's 2Cmd page.
    if (request?.op === 'tools') return { tools: await tools(), t: toolTexts((await panels.claude({ op: 'start', language: request.language })).pack) }
    if (request?.op === 'install') return { ok: await install(request.tool) }
    if (typeof request?.id !== 'string') return panels.claude(request) // start, settings and the board
    const thread = threadOf(request.id)
    if (!thread || !panels[thread.agent]) throw new Error('refused') // another agent: no panel
    const native = UUID.test(thread.native ?? '') ? thread.native : undefined
    if (!native && request.op !== 'state') throw new Error('no session yet')
    return panels[thread.agent]({ ...request, id: native ?? NONE })
  }
}
