// Answers the 2Cmd page and panel in Orca: the tools list and installs (orca/tools.mjs, through Orca's own CLI), and,
// for Orca's chat, which runs Claude Code, the modes, stats, settings and board of codex/answer.mjs.
import { createHash } from 'node:crypto'
import { execFile, execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, normalize } from 'node:path'
import { TOOLS, toolStates } from '../orca/tools.mjs'
import { createReader } from './claude-stats.mjs'

// shortcut: Claude Code's own folder; a chat Orca starts under another CLAUDE_CONFIG_DIR (an account profile) shows no stats.
const claudeDir = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
process.env.TWOCMD_DATA = join(claudeDir, '2cmd-orca') // settings and board; before the shared modules load
const { createAnswer } = await import('../codex/answer.mjs')

const CLI = '/Applications/Orca.app/Contents/Resources/bin/orca'
const SESSIONS = join(homedir(), 'Library', 'Application Support', 'orca', 'agent-session-domain.db')
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/

// Shown until 2Cmd has run in the chat.
const WAITING = {
  en: 'Send a message to start. Still empty? Add 2Cmd to Claude Code',
  'zh-Hans': '发消息后显示；没有就给 Claude Code 装上 2Cmd',
  'zh-Hant': '傳送訊息後顯示；沒有就為 Claude Code 安裝 2Cmd',
  ja: 'メッセージ送信後に表示。出ない場合は Claude Code に 2Cmd を追加',
  ko: '메시지를 보내면 표시됩니다. 없으면 Claude Code에 2Cmd를 추가하세요',
  es: 'Envía un mensaje. ¿Sigue vacío? Añade 2Cmd a Claude Code',
  fr: 'Envoyez un message. Toujours vide ? Ajoutez 2Cmd à Claude Code',
  de: 'Nachricht senden. Noch leer? 2Cmd zu Claude Code hinzufügen',
  pt: 'Envie uma mensagem. Continua vazio? Adicione o 2Cmd ao Claude Code',
  ru: 'Отправьте сообщение. Всё ещё пусто? Добавьте 2Cmd в Claude Code',
  vi: 'Hãy gửi một tin nhắn. Vẫn trống? Hãy thêm 2Cmd vào Claude Code',
}

// Orca's chat id -> Claude Code's session id, once Claude Code has started. Orca's own records, read only.
const natives = new Map()
function nativeId(id) {
  if (!UUID.test(id)) return undefined
  if (natives.has(id)) return natives.get(id)
  let row
  try {
    row = JSON.parse(execFileSync('/usr/bin/sqlite3', ['-readonly', '-json', SESSIONS, `select adopted_native_id as id, json_extract(record_json, '$.provider') as provider from agent_session_records where session_id = '${id}'`], { encoding: 'utf8', timeout: 3000 }) || '[]')[0]
  } catch {
    return undefined
  }
  if (row?.provider !== 'claude' || !UUID.test(row.id ?? '')) return undefined
  natives.set(id, row.id)
  return row.id
}

const files = new Map() // Claude Code session id -> its record
function recordOf(native) {
  if (!files.has(native)) {
    const projects = join(claudeDir, 'projects')
    let found
    try { found = readdirSync(projects).map(dir => join(projects, dir, `${native}.jsonl`)).find(existsSync) } catch {}
    if (!found) return undefined
    files.set(native, found)
  }
  return files.get(native)
}

const readers = new Map() // Claude Code session id -> reader; only the last few are kept
function liveOf(id) {
  const native = nativeId(id)
  const file = native && recordOf(native)
  if (!file) return undefined
  const read = readers.get(native) ?? createReader()
  readers.delete(native)
  readers.set(native, read)
  if (readers.size > 5) readers.delete(readers.keys().next().value)
  let events, cwd
  try { ({ events, cwd } = read(file)) } catch { return undefined }
  // 2Cmd's hooks keep Claude Code's mode per project (hooks/2cmd-runtime.js); no file is off.
  let mode = 'off'
  if (cwd) try { mode = readFileSync(join(claudeDir, '2cmd-modes', createHash('sha256').update(normalize(cwd)).digest('hex')), 'utf8').trim() || 'off' } catch {}
  return { mode, cwd, events }
}

const panel = createAnswer({
  host: 'claude',
  app: 'Orca',
  waiting: WAITING,
  idPattern: UUID,
  liveOf,
  eventsOf: (id, live) => live?.events ?? [],
  // Read by hooks/2cmd-mode-tracker.js with the next message.
  pendingPath: (id) => {
    const native = nativeId(id)
    if (!native) throw new Error('no session yet')
    return join(claudeDir, '2cmd-pending', native)
  },
})

// Orca's own icons (icons/NOTICE). An SVG goes in as markup, so a one-colour mark follows Orca's text colour.
const icon = (file) => {
  if (!file) return null
  const data = readFileSync(new URL(`./icons/${file}`, import.meta.url))
  return file.endsWith('.svg') ? data.toString('utf8') : `data:image/png;base64,${data.toString('base64')}`
}

const run = args => new Promise((resolve) => {
  execFile(CLI, args, { timeout: 20000 }, error => resolve(!error))
})

export async function answer(request) {
  if (request?.op === 'tools') return (await toolStates()).map(t => ({ ...t, icon: icon(t.icon) }))
  if (request?.op === 'install') {
    const tool = TOOLS.find(t => t.id === request.id)
    if (!tool) return { ok: false }
    // In a visible terminal of the current workspace, with the tool's own commands.
    const ok = await run(['terminal', 'create', '--worktree', 'active', '--title', `2Cmd → ${tool.name}`, '--command', tool.install, '--focus'])
    return { ok }
  }
  return panel(request)
}
