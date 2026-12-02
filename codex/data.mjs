// Answers the Codex panel: Codex's own folder, conversation ids and records, on top of answer.mjs.
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createReader, recordPath } from './stats.mjs'

const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex')
process.env.TWOCMD_DATA = join(codexHome, '2cmd') // before the shared modules load; hooks/2cmd-runtime.js uses the same folder
const { createAnswer } = await import('./answer.mjs')

// Shown until the plugin has run in a conversation; without it, modes and stats do nothing.
const WAITING = {
  en: 'Send a message to start. Still empty? Trust the 2Cmd hooks',
  'zh-Hans': '发消息后显示；没有就检查钩子是否已信任',
  'zh-Hant': '傳送訊息後顯示；沒有就檢查 hooks 是否已信任',
  ja: 'メッセージ送信後に表示。出ない場合はフックの信頼を確認',
  ko: '메시지를 보내면 표시됩니다. 없으면 훅 신뢰를 확인하세요',
  es: 'Envía un mensaje. ¿Sigue vacío? Confía en los hooks',
  fr: 'Envoyez un message. Toujours vide ? Approuvez les hooks',
  de: 'Nachricht senden. Noch leer? Den Hooks vertrauen',
  pt: 'Envie uma mensagem. Continua vazio? Confie nos hooks',
  ru: 'Отправьте сообщение. Всё ещё пусто? Разрешите хуки',
  vi: 'Hãy gửi một tin nhắn. Vẫn trống? Hãy tin cậy các hook',
}

const readers = new Map() // conversation id -> reader; only the last few are kept
function eventsOf(id, live) {
  const file = recordPath(live?.transcript, id, codexHome)
  if (!file) return []
  const read = readers.get(id) ?? createReader()
  readers.delete(id)
  readers.set(id, read)
  if (readers.size > 5) readers.delete(readers.keys().next().value)
  return read(file)
}

export const answer = createAnswer({
  host: 'codex',
  app: 'Codex',
  waiting: WAITING,
  idPattern: /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,
  eventsOf,
})
