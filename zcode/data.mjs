// Answers the ZCode panel: ZCode's own folder, conversation ids and usage tables, on top of codex/answer.mjs.
import { homedir } from 'node:os'
import { join } from 'node:path'
import { eventsOf } from './stats.mjs'

process.env.TWOCMD_DATA = join(homedir(), '.zcode', '2cmd') // before the shared modules load; hooks/2cmd-runtime.js uses the same folder
const { createAnswer } = await import('../codex/answer.mjs')

// Shown until the plugin has run in a conversation; without it, modes do nothing.
const WAITING = {
  en: 'Send a message to start. Still empty? Enable the 2Cmd plugin',
  'zh-Hans': '发消息后显示；没有就检查 2Cmd 插件是否已启用',
  'zh-Hant': '傳送訊息後顯示；沒有就檢查 2Cmd 外掛是否已啟用',
  ja: 'メッセージ送信後に表示。出ない場合は 2Cmd プラグインを有効に',
  ko: '메시지를 보내면 표시됩니다. 없으면 2Cmd 플러그인을 켜세요',
  es: 'Envía un mensaje. ¿Sigue vacío? Activa el plugin 2Cmd',
  fr: 'Envoyez un message. Toujours vide ? Activez le plugin 2Cmd',
  de: 'Nachricht senden. Noch leer? Das 2Cmd-Plugin aktivieren',
  pt: 'Envie uma mensagem. Continua vazio? Ative o plugin 2Cmd',
  ru: 'Отправьте сообщение. Всё ещё пусто? Включите плагин 2Cmd',
  vi: 'Hãy gửi một tin nhắn. Vẫn trống? Hãy bật plugin 2Cmd',
}

export const answer = createAnswer({
  host: 'zcode',
  app: 'ZCode',
  waiting: WAITING,
  idPattern: /^sess_[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/,
  eventsOf: id => eventsOf(id),
})
