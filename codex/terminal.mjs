#!/usr/bin/env node
// 2Cmd panel for the Codex CLI: runs the person's own `codex` in a pseudo-terminal two rows shorter than the window
// and draws the panel in those two rows, under Codex's own footer. Nothing in Codex is changed or patched.
// Usage: 2cmd-codex [codex arguments] (package.json bin), or node codex/terminal.mjs. TWOCMD_PANEL=off runs plain codex,
// for hosts such as terminal apps that show their own 2Cmd panel. macOS and Linux, with python3 for the pseudo-terminal (pty.py).
// The panel shows only while Codex uses the alternate screen (its default); inline mode gets the whole window.
import { spawn, spawnSync } from 'node:child_process'
import { accessSync, appendFileSync, constants, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const { RUNTIME_MODES } = createRequire(import.meta.url)('../hooks/2cmd-config.js')
export const OPEN_ROWS = 6 // header, model, four stats

/** Columns a string takes in a terminal: East Asian wide and fullwidth characters take two. */
export function width(text) {
  let n = 0
  for (const ch of text.replace(/\x1b\[[\d;]*m/g, '')) n += /[ᄀ-ᅟ⺀-〾ぁ-꓏가-힣豈-﫿︰-﹏＀-｠￠-￦]|[\u{20000}-\u{3fffd}]/u.test(ch) ? 2 : 1
  return n
}

/**
 * Watches Codex's output on its way to the screen. It keeps Codex's scroll region out of the panel rows and says
 * when the stream is between sequences and characters, the only place the panel may be drawn in.
 */
export function createScreenFilter(codexRows) {
  let state = 'ground'
  let csi = ''
  let utf8 = 0 // continuation bytes still to come
  let saved = false // between Codex's own cursor save and restore
  const flags = { alt: false, paste: false, sync: false, clear: false }

  function onCsi(params, final) {
    if (final === 'r' && flags.alt) {
      const [top, bottom] = params.split(';').map(Number)
      return `\x1b[${top || 1};${Math.min(bottom || codexRows(), codexRows())}r`
    }
    if (params.startsWith('?') && (final === 'h' || final === 'l')) {
      for (const mode of params.slice(1).split(';')) {
        if (mode === '1049' || mode === '1047' || mode === '47') flags.alt = final === 'h'
        if (mode === '2004') flags.paste = final === 'h'
        if (mode === '2026') flags.sync = final === 'h'
      }
      flags.clear ||= /\b(1049|1047|47)\b/.test(params)
    }
    if (final === 'J' && params !== '1') flags.clear = true // "below the cursor" also wipes the panel rows
    if (params === '' && (final === 's' || final === 'u')) saved = final === 's'
    return null
  }

  function filter(chunk) {
    const out = []
    let from = 0 // start of bytes passed through unchanged
    for (let i = 0; i < chunk.length; i++) {
      const b = chunk[i]
      if (state === 'ground') {
        if (utf8 > 0 && b >= 0x80 && b < 0xc0) utf8--
        else if (b === 0x1b) { state = 'esc'; utf8 = 0 }
        else utf8 = b >= 0xf0 ? 3 : b >= 0xe0 ? 2 : b >= 0xc0 ? 1 : 0
      } else if (state === 'esc') {
        if (b === 0x5b) { state = 'csi'; csi = '' }
        else if (b === 0x5d || b === 0x50 || b === 0x58 || b === 0x5e || b === 0x5f) state = 'string'
        else if (b >= 0x20 && b <= 0x2f) state = 'escInter'
        else {
          if (b === 0x37) saved = true
          if (b === 0x38) saved = false
          if (b === 0x63) Object.assign(flags, { alt: false, clear: true }) // full reset
          state = 'ground'
        }
      } else if (state === 'escInter') {
        if (b < 0x20 || b > 0x2f) state = 'ground'
      } else if (state === 'csi') {
        if (b >= 0x40 && b <= 0x7e) {
          state = 'ground'
          const start = i - csi.length - 2
          const replaced = onCsi(csi, String.fromCharCode(b))
          if (replaced !== null && start >= from) {
            out.push(chunk.subarray(from, start), Buffer.from(replaced))
            from = i + 1
          } else if (replaced !== null) flags.clear = true // split between reads: the next panel draw sets the region again
        } else csi += String.fromCharCode(b)
      } else if (state === 'string') {
        if (b === 0x07) state = 'ground'
        else if (b === 0x1b) state = 'stringEsc'
      } else if (state === 'stringEsc') state = b === 0x5c ? 'ground' : 'string'
    }
    out.push(chunk.subarray(from))
    return Buffer.concat(out)
  }

  /** Drawing here cannot split a sequence, a character or one of Codex's frames. */
  const safe = () => state === 'ground' && utf8 === 0 && !saved && !flags.sync
  /** Codex has been quiet a while, so whatever still looks open was never going to close. Returns what it was. */
  function settle() {
    const stuck = safe() ? null : JSON.stringify({ state, utf8, saved, sync: flags.sync })
    state = 'ground'; utf8 = 0; saved = false; flags.sync = false
    return stuck
  }
  return { filter, safe, settle, flags }
}

const SGR_MOUSE = /\x1b\[<(\d+);(\d+);(\d+)([Mm])/g
// Ctrl+\ as a plain byte, or in the kitty keyboard protocol Codex turns on where the terminal has it (:3 = release).
const SHORTCUT = /\x1c|\x1b\[92(?::\d*)*;5(?::([123]))?u/g

/**
 * Takes what the person types. Clicks in the panel rows and the shortcut are the panel's; the rest goes to Codex.
 * Returns the bytes for Codex and the panel's actions: { click: column, row: panel row from 0 } or { shortcut: true }.
 */
export function splitInput(text, codexRows, panelShown) {
  const actions = []
  if (!panelShown) return { forward: text, actions }
  const forward = text
    .replace(SGR_MOUSE, (whole, button, x, y, kind) => {
      if (Number(y) <= codexRows) return whole
      if (button === '0' && kind === 'M') actions.push({ click: Number(x), row: Number(y) - codexRows - 1 })
      return '' // releases, motion and the wheel over the panel stay with it
    })
    .replace(SHORTCUT, (whole, event) => {
      if (event !== '3') actions.push({ shortcut: true })
      return ''
    })
  return { forward, actions }
}

const BUTTON_LABELS = { fix: 'reviewFix', commit: 'reviewCommit', push: 'reviewPush', copy: 'copy', review: 'review', audit: 'audit' }
const style = (text, codes) => (codes ? `\x1b[${codes}m${text}\x1b[0m` : text)

/**
 * The panel rows for a window `cols` wide (2, or OPEN_ROWS when `open`), and where each clickable part is.
 * `data` is the answer to { op: 'state' } from codex/answer.mjs, or null before this window's conversation is known.
 */
export function layout(t, data, cols, notice = '', open = false) {
  const max = cols - 1 // never write the last column, so the terminal does not wrap
  const rows = []
  const hits = []
  const line = (parts) => {
    let text = ''
    let used = 0
    for (const { label, codes, action, gap = 1 } of parts) {
      const space = used ? ' '.repeat(gap) : ''
      if (used + gap + width(label) > max) break
      const from = used + space.length + 1 // mouse columns start at 1
      used += space.length + width(label)
      text += space + style(label, codes)
      if (action) hits.push({ row: rows.length, from, to: used, action })
    }
    rows.push(text)
  }
  line([
    { label: ` 2Cmd ${open ? '▾' : '▸'} `, codes: '1;7', action: { toggle: true } },
    ...RUNTIME_MODES.map(mode => ({
      label: ` ${mode === 'off' ? t.modeOff : t[mode]} `,
      // The mode that will apply gets the badge's background; the one it replaces stays underlined until then.
      codes: mode === (data?.pending ?? data?.mode) ? '1;7' : mode === data?.mode ? '4' : '2',
      action: { mode },
      gap: 0,
    })),
    ...(data?.pending ? [{ label: t.pending, codes: '2' }] : []), // next to the modes it is about
    { label: '│', codes: '2' },
    // Copy has its own place after the buttons, so a Copy chosen in the settings is not shown twice.
    ...(data?.buttons ?? []).filter(item => item.kind !== 'none' && item.kind !== 'copy').map(item => ({
      label: `[${item.kind === 'prompt' ? item.label : t[BUTTON_LABELS[item.kind]]}]`,
      codes: '36',
      action: { button: item },
    })),
    { label: `[${t.copy}]`, codes: '36', action: { button: { kind: 'copy' } } },
    { label: `[${t.board}]`, codes: '36', action: { board: true } },
    ...(open && notice ? [{ label: notice, codes: '2', gap: 2 }] : []),
  ])
  const waiting = data?.mode == null
  if (!open) {
    line(waiting || notice
      ? [{ label: ` ${notice || t.waiting}`, codes: '2' }]
      : data.cells.map(([label, value], i) => ({ label: `${i ? '' : ' '}${style(label, '2')} ${value}`, gap: 3 })))
    return { rows, hits }
  }
  if (waiting) line([{ label: ` ${t.waiting}`, codes: '2' }])
  else {
    // One fact a row, with its detail after it, like the open panel in Claude Code.
    const pad = Math.max(...[t.model, ...data.cells.map(([label]) => label)].map(width)) + 2
    for (const [label, value, sub] of [[t.model, data.model || '–'], ...data.cells]) {
      line([{ label: ` ${style(label, '2')}${' '.repeat(pad - width(label))}${value}${sub ? style(` · ${sub}`, '2') : ''}` }])
    }
  }
  while (rows.length < OPEN_ROWS) rows.push('')
  return { rows, hits }
}

/** The newest conversation this window's Codex wrote, from the files the 2Cmd hooks keep in `live/`. */
export function findConversation(liveDir, cwds, since) {
  let best = null
  let files = []
  try { files = readdirSync(liveDir) } catch { return null }
  for (const name of files) {
    if (!name.endsWith('.json')) continue
    try {
      const time = statSync(join(liveDir, name)).mtimeMs
      if (time < since || (best && time <= best.time)) continue
      if (cwds.includes(JSON.parse(readFileSync(join(liveDir, name), 'utf8')).cwd)) best = { id: name.slice(0, -5), time }
    } catch { /* a file being replaced */ }
  }
  return best?.id ?? null
}

function findCodex() {
  if (process.env.TWOCMD_CODEX) return process.env.TWOCMD_CODEX
  const self = fileURLToPath(import.meta.url)
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    try {
      accessSync(join(dir, 'codex'), constants.X_OK)
      if (realpathSync(join(dir, 'codex')) !== self) return join(dir, 'codex') // a `codex` that is this wrapper would start itself forever
    } catch {}
  }
  const bundled = '/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex' // the CLI inside the Codex app
  try { accessSync(bundled, constants.X_OK); return bundled } catch { return null }
}

async function main() {
  const codex = findCodex()
  if (!codex) {
    console.error('2cmd: codex not found. Install the Codex CLI or set TWOCMD_CODEX to it.')
    process.exit(127)
  }
  const args = process.argv.slice(2)
  // Orca sets ORCA_PANE_KEY in each of its terminals and shows 2Cmd in its own sidebar (orca/).
  // Without python3 and its Unix pseudo-terminal (Windows, or a Mac without it), Codex still starts, just without the panel.
  const ptyWorks = () => spawnSync('python3', ['-c', 'import pty, termios'], { stdio: 'ignore' }).status === 0
  if (!process.stdin.isTTY || !process.stdout.isTTY || process.env.TWOCMD_PANEL === 'off' || process.env.ORCA_PANE_KEY || !ptyWorks()) {
    spawn(codex, args, { stdio: 'inherit' }).on('exit', code => process.exit(code ?? 1))
    return
  }

  // The shared modules warn on stderr, which is Codex's screen here.
  console.warn = () => {}
  const { answer } = await import('./data.mjs')
  // The Mac's own language first, as in the desktop panels; terminals set LANG on their own, often to en_US.
  const macLanguage = () => process.platform === 'darwin'
    ? spawnSync('/usr/bin/defaults', ['read', '-g', 'AppleLanguages'], { encoding: 'utf8' }).stdout?.match(/"?([A-Za-z]{2,3}(?:-[A-Za-z0-9]+)*)"?/)?.[1]
    : undefined
  const locale = process.env.LC_ALL || process.env.LC_MESSAGES
  const language = locale ? locale.split('.')[0].replace('_', '-')
    : macLanguage() || process.env.LANG?.split('.')[0].replace('_', '-') || Intl.DateTimeFormat().resolvedOptions().locale
  const { t } = await answer({ op: 'start', language })
  const liveDir = join(process.env.TWOCMD_DATA, 'live')
  const cwds = [...new Set([process.cwd(), realpathSync(process.cwd())])]
  const started = Date.now() - 2000

  const out = process.stdout
  let open = false
  const panelShown = () => screen.flags.alt && out.rows >= 12
  const panelRows = () => (open && out.rows >= 20 ? OPEN_ROWS : 2)
  const codexRows = () => (panelShown() ? out.rows - panelRows() : out.rows)
  const screen = createScreenFilter(codexRows)

  const bridge = spawn('python3', [fileURLToPath(new URL('./pty.py', import.meta.url)), String(out.rows), String(out.columns), codex, ...args], {
    stdio: ['pipe', 'pipe', 'inherit', 'pipe'],
  })
  bridge.on('error', () => {
    process.stdin.setRawMode(false)
    console.error('2cmd: could not start python3 for the panel. Run codex directly.')
    process.exit(127)
  })
  let lastSize = `${out.rows} ${out.columns}`
  const sendSize = () => {
    const size = `${codexRows()} ${out.columns}`
    if (size !== lastSize) bridge.stdio[3].write(`${size}\n`)
    lastSize = size
  }

  let id = null
  let early = null // a mode chosen before this window's conversation is known
  let data = null
  let notice = ''
  let noticeUntil = 0
  let drawn = '' // what the panel rows show now
  let hits = []
  let regionSet = false

  // force: redraw even if unchanged, since Codex can scroll or overwrite the rows without clearing the screen.
  function draw(force = false) {
    if (!panelShown()) {
      if (regionSet && screen.safe()) { out.write('\x1b7\x1b[r\x1b8'); regionSet = false; drawn = '' }
      return
    }
    if (!screen.safe()) return
    const view = layout(t, data ?? (early ? { pending: early } : null), out.columns, Date.now() < noticeUntil ? notice : '', panelRows() > 2)
    hits = view.hits
    const top = out.rows - panelRows()
    const text = `\x1b7\x1b[1;${top}r${view.rows.map((row, i) => `\x1b[${top + 1 + i};1H\x1b[0m\x1b[2K${row}`).join('')}\x1b[0m\x1b8`
    if (text === drawn && !screen.flags.clear && !force) return
    screen.flags.clear = false
    regionSet = true
    drawn = text
    out.write(text)
  }

  async function refresh() {
    id = findConversation(liveDir, cwds, started) ?? id
    if (id && early) await answer({ op: 'mode', id, mode: early }).catch(() => say(t.saveFail))
    if (id) early = null
    try { data = id ? await answer({ op: 'state', id, language }) : null } catch { data = null }
    draw(true)
  }

  function say(text) {
    notice = text
    noticeUntil = Date.now() + 3000
    draw()
  }

  async function act(action) {
    if (action.toggle) {
      open = !open
      sendSize() // Codex redraws in its new height and clears the screen, which redraws the panel
      return draw(true)
    }
    if (action.board) return answer({ op: 'board', language }).catch(() => say(t.boardFail))
    if (!id && action.mode) { early = action.mode; return draw(true) } // kept until the first message names the conversation
    if (!id) return say(t.waiting)
    if (action.mode) {
      await answer({ op: 'mode', id, mode: action.mode })
      return refresh()
    }
    const { button } = action
    if (button.kind === 'copy') {
      await answer({ op: 'copy', id }).then(() => say(t.copied), () => say(t.copyFail.replace('{r}', 'pbcopy')))
      return
    }
    // Pasted, so Codex takes it as one piece of text at the cursor instead of keystrokes that open its popups.
    bridge.stdin.write(screen.flags.paste ? `\x1b[200~${button.text} \x1b[201~` : `${button.text} `)
    say(t.filled)
  }

  let quiet = null
  bridge.stdout.on('data', (chunk) => {
    const wasAlt = screen.flags.alt
    out.write(screen.filter(chunk))
    if (screen.flags.alt !== wasAlt) sendSize()
    draw()
    clearTimeout(quiet)
    quiet = setTimeout(() => {
      const stuck = screen.settle()
      if (stuck && process.env.TWOCMD_PANEL_LOG) appendFileSync(process.env.TWOCMD_PANEL_LOG, `${new Date().toISOString()} ${stuck}\n`)
      if (stuck) draw(true)
    }, 500)
  })

  let carry = ''
  let carryTimer = null
  process.stdin.setRawMode(true)
  process.stdin.on('data', (chunk) => {
    clearTimeout(carryTimer)
    let text = carry + chunk.toString('latin1') // one byte per character, so nothing is lost on the way back
    carry = ''
    const tail = text.match(/\x1b(?:\[[<\d;:]*)?$/) // a sequence cut between two reads
    if (tail) {
      carry = tail[0]
      text = text.slice(0, -carry.length)
      carryTimer = setTimeout(() => { bridge.stdin.write(Buffer.from(carry, 'latin1')); carry = '' }, 30)
    }
    const { forward, actions } = splitInput(text, codexRows(), panelShown())
    if (forward) bridge.stdin.write(Buffer.from(forward, 'latin1'))
    for (const { click, row, shortcut } of actions) {
      if (shortcut) {
        const now = early ?? data?.pending ?? data?.mode ?? 'reuse'
        act({ mode: RUNTIME_MODES[(RUNTIME_MODES.indexOf(now) + 1) % RUNTIME_MODES.length] }).catch(() => say(t.saveFail))
      } else {
        const hit = hits.find(h => h.row === row && click >= h.from && click <= h.to)
        if (hit) act(hit.action).catch(() => say(t.saveFail))
      }
    }
  })

  out.on('resize', () => { sendSize(); drawn = ''; draw() })
  const timer = setInterval(refresh, 1000)
  refresh()

  bridge.on('exit', (code, signal) => {
    clearInterval(timer)
    out.write('\x1b7\x1b[r\x1b8')
    process.stdin.setRawMode(false)
    process.exit(code ?? (signal ? 1 : 0))
  })
  for (const signal of ['SIGTERM', 'SIGHUP']) process.on(signal, () => bridge.kill(signal))
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) main()
