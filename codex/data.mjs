// Answers the Codex panel: modes, stats, settings and the board. Each request is one of a few fixed operations.
import { spawn } from 'node:child_process'
import { readFileSync, rmSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { basename, join } from 'node:path'
import { createReader, recordPath } from './stats.mjs'

const codexHome = process.env.CODEX_HOME || join(homedir(), '.codex')
process.env.TWOCMD_DATA = join(codexHome, '2cmd') // before the shared modules load; hooks/2cmd-runtime.js uses the same folder
const { boardHtml, buttonText, normalizeButtons } = await import('../dsh/board.js')
const { readTasks, saveTask } = await import('../dsh/ledger.js')
const { money, refreshWhenDue } = await import('../dsh/market.js')
const { changeSettings, settingsFor } = await import('../dsh/settings.js')
const { statsOf } = await import('../dsh/stats.js')
const { pathOf, readJson, readSettings } = await import('../dsh/store.js')
const { RUNTIME_MODES, normalizeMode } = createRequire(import.meta.url)('../hooks/2cmd-config.js')

// The texts come from DSH; only its name differs.
const { strings: STRINGS } = JSON.parse(readFileSync(new URL('../dsh/bundle.json', import.meta.url), 'utf8').replaceAll('DeepSeek Harness', 'Codex'))
// Shown until the plugin has run in a conversation; without it, modes and stats do nothing.
const WAITING = {
  en: 'Trust the 2Cmd hooks (Settings > Hooks, or /hooks in the Codex CLI), then send a message',
  'zh-Hans': '请先信任 2Cmd 的钩子（设置 → Hooks，或在 Codex 终端版输入 /hooks），再发一条消息',
  'zh-Hant': '請先信任 2Cmd 的 hooks（設定 → Hooks，或在 Codex 終端版輸入 /hooks），再傳送一則訊息',
  ja: '2Cmd のフックを信頼してから（設定 → Hooks、または Codex CLI で /hooks）、メッセージを送信してください',
  ko: '2Cmd 훅을 신뢰한 후(설정 → Hooks 또는 Codex CLI에서 /hooks) 메시지를 보내세요',
  es: 'Confía en los hooks de 2Cmd (Ajustes > Hooks, o /hooks en la CLI de Codex) y envía un mensaje',
  fr: 'Approuvez les hooks 2Cmd (Paramètres > Hooks, ou /hooks dans la CLI Codex), puis envoyez un message',
  de: 'Vertraue den 2Cmd-Hooks (Einstellungen > Hooks oder /hooks in der Codex-CLI) und sende dann eine Nachricht',
  pt: 'Confie nos hooks do 2Cmd (Configurações > Hooks, ou /hooks na CLI do Codex) e envie uma mensagem',
  ru: 'Разрешите хуки 2Cmd (Настройки > Hooks или /hooks в Codex CLI), затем отправьте сообщение',
  vi: 'Hãy tin cậy các hook của 2Cmd (Cài đặt > Hooks, hoặc /hooks trong Codex CLI), rồi gửi một tin nhắn',
}
const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/

const packFor = (language) => {
  const id = String(language)
  return [id, /^zh-(hant|tw|hk|mo)/i.test(id) ? 'zh-Hant' : id.startsWith('zh') ? 'zh-Hans' : id.split('-')[0]].find(x => Object.hasOwn(STRINGS, x)) ?? 'en'
}
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (whole, key) => values[key] ?? whole)
const cash = (value, { currency, rate }, language) => {
  const amount = value * rate
  const digits = amount > 0 && amount < 0.01 ? 4 : amount < 100 ? 2 : undefined
  return new Intl.NumberFormat(language, { style: 'currency', currency, currencyDisplay: currency === 'USD' ? 'narrowSymbol' : 'symbol', minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount)
}
const short = n => (n < 1000 ? String(n) : n < 1e6 ? `${(n / 1000).toFixed(1)}k` : `${(n / 1e6).toFixed(1)}M`)
const elapsed = (ms) => {
  const s = Math.round(ms / 1000)
  return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
}

const readers = new Map() // conversation id -> reader; only the last few are kept
function statsFor(id, live) {
  const file = recordPath(live?.transcript, id, codexHome)
  if (!file) return statsOf([])
  const read = readers.get(id) ?? createReader()
  readers.delete(id)
  readers.set(id, read)
  if (readers.size > 5) readers.delete(readers.keys().next().value)
  return statsOf(read(file))
}

const pendingPath = id => pathOf('pending', id)
function pendingMode(id) {
  try { return normalizeMode(readFileSync(pendingPath(id), 'utf8')) } catch { return null }
}

const saved = new Map() // conversation id -> what the board last got, so unchanged stats are not written again
function state(id, t, pack) {
  refreshWhenDue()
  const live = readJson(pathOf('live', `${id}.json`))
  const mode = normalizeMode(live?.mode)
  const stats = statsFor(id, live)
  const mark = JSON.stringify([stats.turns, stats.tokens, stats.ms, stats.cost?.total, mode])
  if (stats.turns > 0 && saved.get(id) !== mark) {
    try {
      saveTask({ id, snapshotEvents: () => [], header: { cwd: typeof live?.cwd === 'string' ? live.cwd : '' } }, stats, mode ?? 'off')
      saved.set(id, mark)
    } catch (error) {
      console.warn(`2cmd: could not save the board: ${error.code ?? error.name}`)
    }
  }
  if (mode && mode !== 'off') resume.set(id, mode)
  const m = money()
  const { cost, cache } = stats
  return {
    mode, // null: the 2Cmd plugin has not run in this conversation
    pending: pendingMode(id),
    resume: resume.get(id) ?? 'full',
    model: stats.model,
    cells: [
      [t.cost, cost ? cash(cost.total, m, pack) : '–', cost ? fill(t.costSub, { last: cash(cost.last, m, pack), avg: cash(cost.avg, m, pack) }) : ''],
      [t.tokens, stats.tokens ? short(stats.tokens) : '–', fill(t.turnsN, { n: stats.turns })],
      [t.cache, cache ? `${cache.last}%` : '–', cache ? fill(t.cacheSub, { n: cache.turns, v: cache.avg }) : ''],
      [t.time, stats.ms ? elapsed(stats.ms) : '–', stats.ms ? fill(t.avgTurn, { t: elapsed(stats.ms / stats.turns) }) : ''],
    ],
    buttons: normalizeButtons(readSettings().buttons, 'codex').map(button => ({ ...button, text: buttonText(button, 'codex') })),
  }
}
const resume = new Map() // conversation id -> the mode 启用 goes back to

function choose(id, mode) {
  const current = normalizeMode(readJson(pathOf('live', `${id}.json`))?.mode)
  if (mode === current) return rmSync(pendingPath(id), { force: true })
  mkdirSync(pathOf('pending'), { recursive: true, mode: 0o700 })
  // Renamed into place, so the hook never reads half a word.
  const temporary = pathOf('pending', `.${id}.tmp`)
  writeFileSync(temporary, mode, { mode: 0o600 })
  renameSync(temporary, pendingPath(id))
}

const run = (file, args, input) => new Promise((resolve, reject) => {
  const child = spawn(file, args, { stdio: ['pipe', 'ignore', 'ignore'] })
  child.on('error', reject)
  child.on('close', code => (code === 0 ? resolve() : reject(new Error(`${basename(file)} failed`))))
  child.stdin.on('error', () => {})
  child.stdin.end(input)
})

/** One request from the panel. Anything that is not exactly one of these is refused. */
export async function answer(request, { system = run } = {}) {
  const { op, id } = request ?? {}
  const pack = packFor(request?.language)
  const t = STRINGS[pack]
  if (op === 'start') return { t: { ...t, waiting: WAITING[pack] ?? WAITING.en }, pack }
  if (op === 'settings') return settingsFor('codex')
  if (op === 'change') {
    const changed = await changeSettings(request.change, 'codex')
    if (changed) return changed
  }
  if (op === 'board') {
    const { currency, rate } = money()
    const tasks = readTasks().map(task => ({ ...task, cost: typeof task.cost === 'number' ? task.cost * rate : null }))
    mkdirSync(pathOf(), { recursive: true, mode: 0o700 })
    writeFileSync(pathOf('board.html'), boardHtml(tasks, Date.now(), { lang: pack, t }, currency === 'USD' ? undefined : currency), { mode: 0o600 })
    await system('/usr/bin/open', [pathOf('board.html')])
    return {}
  }
  if (ID.test(id)) {
    if (op === 'mode' && RUNTIME_MODES.includes(request.mode)) choose(id, request.mode)
    else if (op === 'copy') {
      const { model, cells, mode } = state(id, t, pack)
      const rows = [[t.model, model || '–'], ...cells, [t.mode, mode ?? '–'], [t.session, id]]
      await system('/usr/bin/pbcopy', [], ['## 2Cmd', '', '| | |', '|---|---|', ...rows.map(([label, value, sub]) => `| ${label} | ${value}${sub ? ` · ${sub}` : ''} |`)].join('\n'))
      return {}
    } else if (op !== 'state') throw new Error('refused')
    return state(id, t, pack)
  }
  throw new Error('refused')
}
