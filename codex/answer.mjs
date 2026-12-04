// The panel's answers for one app (Codex or ZCode): modes, stats, settings and the board. Each request is one of a
// few fixed operations. The app's module sets TWOCMD_DATA first, so settings and the board live in its own folder.
import { spawn } from 'node:child_process'
import { readFileSync, rmSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname } from 'node:path'
import { boardHtml, buttonKinds, buttonText, normalizeButtons } from '../dsh/board.js'
import { readTasks, saveTask } from '../dsh/ledger.js'
import { money, refreshWhenDue } from '../dsh/market.js'
import { changeSettings, chosenLanguage, settingsFor } from '../dsh/settings.js'
import { statsOf } from '../dsh/stats.js'
import { pathOf, readJson, readSettings } from '../dsh/store.js'
import { checkUpdate, siteUrl } from '../dsh/update.js'

const { RUNTIME_MODES, normalizeMode } = createRequire(import.meta.url)('../hooks/2cmd-config.js')
// The person's browser or default app for a link or a file.
const opener = target => (process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', target]] : process.platform === 'darwin' ? ['/usr/bin/open', [target]] : ['xdg-open', [target]])
const run = (file, args, input) => new Promise((resolve, reject) => {
  const child = spawn(file, args, { stdio: ['pipe', 'ignore', 'ignore'] })
  child.on('error', reject)
  child.on('close', code => (code === 0 ? resolve() : reject(new Error(`${basename(file)} failed`))))
  child.stdin.on('error', () => {})
  child.stdin.end(input)
})
/** Opens a link or a file in the person's browser or default app. */
export const openTarget = target => run(...opener(target))
const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version

// Shown until the plugin has run in a conversation, for apps where 2Cmd is a plugin (ZCode, WorkBuddy, Antigravity).
export const PLUGIN_WAITING = {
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

/**
 * host: the button commands to use; app: its name in the texts; waiting: shown until the plugin has run in a
 * conversation; idPattern: what a conversation id looks like; eventsOf(id, live): its turns, in dsh/stats.js events.
 * liveOf(id) ({ mode, cwd, transcript }) and pendingPath(id) are where the hooks keep the mode, if not in TWOCMD_DATA.
 * inline: the board and the copied text are returned (Antigravity's panel shows them itself) instead of opened here.
 */
export function createAnswer({ host, app, waiting, idPattern, eventsOf, liveOf = id => readJson(pathOf('live', `${id}.json`)), pendingPath = id => pathOf('pending', id), inline = false }) {
  // The texts come from DSH; only its name differs.
  const { strings: STRINGS } = JSON.parse(readFileSync(new URL('../dsh/bundle.json', import.meta.url), 'utf8').replaceAll('DeepSeek Harness', app))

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

  function pendingMode(id) {
    try { return normalizeMode(readFileSync(pendingPath(id), 'utf8')) } catch { return null }
  }

  const saved = new Map() // conversation id -> what the board last got, so unchanged stats are not written again
  function state(id, t, pack) {
    refreshWhenDue()
    const live = liveOf(id)
    const mode = normalizeMode(live?.mode)
    const stats = statsOf(eventsOf(id, live))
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
      resume: resume.get(id) ?? 'reuse',
      model: stats.model,
      cells: [
        [t.cost, cost ? cash(cost.total, m, pack) : '–', cost ? fill(t.costSub, { last: cash(cost.last, m, pack), avg: cash(cost.avg, m, pack) }) : ''],
        [t.tokens, stats.tokens ? short(stats.tokens) : '–', fill(t.turnsN, { n: stats.turns })],
        [t.cache, cache ? `${cache.last}%` : '–', cache ? fill(t.cacheSub, { n: cache.turns, v: cache.avg }) : ''],
        [t.time, stats.ms ? elapsed(stats.ms) : '–', stats.ms ? fill(t.avgTurn, { t: elapsed(stats.ms / stats.turns) }) : ''],
      ],
      buttons: normalizeButtons(readSettings().buttons, host).map(button => ({ ...button, text: buttonText(button, host) })),
    }
  }
  const resume = new Map() // conversation id -> the mode 启用 goes back to

  function choose(id, mode) {
    const current = normalizeMode(liveOf(id)?.mode)
    const file = pendingPath(id)
    if (mode === current) return rmSync(file, { force: true })
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
    // Renamed into place, so the hook never reads half a word.
    const temporary = `${dirname(file)}/.${basename(file)}.tmp`
    writeFileSync(temporary, mode, { mode: 0o600 })
    renameSync(temporary, file)
  }


  /** One request from the panel. Anything that is not exactly one of these is refused. */
  return async function answer(request, { system = run } = {}) {
    const { op, id } = request ?? {}
    const chosen = chosenLanguage()
    const pack = packFor(chosen === 'auto' ? request?.language : chosen)
    const t = STRINGS[pack]
    if (op === 'start') return { t: { ...t, waiting: waiting[pack] ?? waiting.en }, pack }
    // With each button kind's own text, which the settings fill in when a kind is chosen.
    const withTexts = data => ({ ...data, texts: Object.fromEntries(buttonKinds(host).map(kind => [kind, buttonText({ kind }, host) ?? ''])) })
    if (op === 'settings') return withTexts(settingsFor(host))
    if (op === 'change') {
      const changed = await changeSettings(request.change, host)
      if (changed) return withTexts(changed)
    }
    // Check for updates, when the person asks; a newer version is installed again from 2Cmd's site.
    if (op === 'update') return checkUpdate(VERSION)
    if (op === 'site') {
      await system(...opener(siteUrl(pack)))
      return {}
    }
    if (op === 'board') {
      const { currency, rate } = money()
      const tasks = readTasks().map(task => ({ ...task, cost: typeof task.cost === 'number' ? task.cost * rate : null }))
      const html = boardHtml(tasks, Date.now(), { lang: pack, t }, currency === 'USD' ? undefined : currency)
      if (inline) return { html }
      mkdirSync(pathOf(), { recursive: true, mode: 0o700 })
      writeFileSync(pathOf('board.html'), html, { mode: 0o600 })
      await system(...opener(pathOf('board.html')))
      return {}
    }
    if (typeof id === 'string' && idPattern.test(id)) {
      if (op === 'mode' && RUNTIME_MODES.includes(request.mode)) choose(id, request.mode)
      else if (op === 'copy') {
        const { model, cells, mode } = state(id, t, pack)
        const rows = [[t.model, model || '–'], ...cells, [t.mode, mode ?? '–'], [t.session, id]]
        const text = ['## 2Cmd', '', '| | |', '|---|---|', ...rows.map(([label, value, sub]) => `| ${label} | ${value}${sub ? ` · ${sub}` : ''} |`)].join('\n')
        if (inline) return { text }
        await system('/usr/bin/pbcopy', [], text)
        return {}
      } else if (op !== 'state') throw new Error('refused')
      return state(id, t, pack)
    }
    throw new Error('refused')
  }
}
