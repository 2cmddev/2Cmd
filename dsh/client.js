// DeepSeek Harness browser half, written in the format DSH loads directly, so it needs no build step.
window.__ModuleLoader__.load({ id: '2cmd-dsh', factory: require => {
  const { createElement: h, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } = require('react')
  const { createPortal } = require('react-dom')
  const { IconChevronDownOutlineRegular, Menu } = require('@deepseek-ai/dsh-client-ui-primitives')

  // Applies only in the working window, only while the panel is on screen, and only if the composer has the parts
  // this layout expects. Otherwise, or while a plugin such as voice input takes over the row, DSH's layout stays.
  const ON = '[data-content-phase="active"]:has([data-2cmd]):has([data-composer-card] > :last-child > :first-child:not([hidden]) + * [data-slot="conversation.input.model"]):has([data-composer-dock])'
  const CARD = `${ON} [data-composer-card]`
  const ROW = `${CARD} > :last-child`
  const DOCK = `${ON} [data-composer-dock]`
  // DSH pulls the row below attachments up by 6px, so the 14px there leaves 8px above the + button.
  // The panel uses the composer's own surface: its background, corners and shadow.
  // The permission icon lines up with the composer's left edge. Its padding is set too, because it varies by DSH version.
  const CSS = `
[data-2cmd]{display:none}
[data-content-phase="active"] [data-2cmd]{display:block}
[data-2cmd]{box-sizing:border-box;width:calc(100% - 2*var(--dsh-composer-side-clearance));max-width:var(--dsh-composer-card-max-width);margin:0 auto;padding:6px 12px;border-radius:var(--dsw-radius-panel);background:var(--dsw-specific-input-major);--dsw-elevation-stroke-color:var(--dsw-alias-border-l2);box-shadow:var(--dsw-elevation-soft);color:var(--dsw-alias-label-secondary);font:13px/20px var(--dsw-font-family)}
[data-2cmd] *{box-sizing:border-box}
.pt-bar{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;min-height:32px}
.pt-bar button{position:relative;height:28px;padding:0 8px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;white-space:nowrap;cursor:pointer}
.pt-bar button:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}
.pt-bar button:disabled{opacity:.5;cursor:default}
.pt-end{display:flex;margin-left:auto}
.pt-switch{position:relative;display:flex;gap:2px;border-radius:7px;background:rgba(0,0,0,.06)}
.pt-switch button,.pt-chip{padding:0 10px!important}
.pt-switch button[aria-checked=true],.pt-chip{color:var(--dsw-alias-label-primary)!important;font-weight:600!important}
.pt-thumb{position:absolute;inset:0 auto 0 0;overflow:hidden;border-radius:7px;opacity:.5;pointer-events:none}
.pt-thumb.pt-move{transition:transform .2s ease-out,width .2s ease-out}
.pt-thumb::before{content:"";position:absolute;inset:0 0 0 -28.284px;background:repeating-linear-gradient(45deg,transparent 0 10px,rgba(255,255,255,.5) 10px 20px)}
.pt-thumb[data-live=true]::before{animation:pt-flow 1.6s linear infinite}
.pt-chip .pt-thumb,.pt-hover{width:100%}.pt-hover{display:none}.pt-chip>span:not([class]),.pt-switch button>span:not([class]){position:relative}
.pt-thumb[data-mode=hindsight]{background:#45a16b}.pt-thumb[data-mode=reuse]{background:#598ad9}.pt-thumb[data-mode=pushback]{background:#d97757}.pt-thumb[data-mode=scout]{background:#9a73d9}.pt-thumb[data-mode=hifi]{background:#c48a2c}
body[data-ds-dark-theme] .pt-switch{background:rgba(255,255,255,.06)}
body[data-ds-dark-theme] .pt-thumb::before{background:repeating-linear-gradient(45deg,transparent 0 10px,rgba(0,0,0,.4) 10px 20px)}
.pt-note{color:var(--dsw-alias-label-caption);font-size:12px}
.pt-switch+.pt-note,.pt-note+.pt-note{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pt-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:4px;padding:8px 0 4px;border-top:1px solid var(--dsw-alias-border-l2)}
.pt-stats>div{min-width:0;padding:0 12px;border-left:1px solid var(--dsw-alias-border-l2)}
.pt-stats>div:first-child{padding-left:0;border-left:0}
.pt-stats span,.pt-stats small,.pt-stats strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:17px;color:var(--dsw-alias-label-caption)}
.pt-stats strong{font-size:16px;line-height:22px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary)}
.pt-tip{position:absolute;z-index:20;top:calc(100% + 6px);left:50%;transform:translateX(-50%);width:max-content;max-width:min(320px,80vw);padding:4px 8px;border-radius:6px;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);font:12px/18px var(--dsw-font-family);white-space:nowrap;pointer-events:none;opacity:0;visibility:hidden}
.pt-end .pt-tip{left:auto;right:0;transform:none}
.pt-bar>:first-child .pt-tip,.pt-switch button:nth-of-type(1) .pt-tip{left:0;transform:none}
.pt-bar button:focus-visible .pt-tip{opacity:1;visibility:visible}
@media(hover:hover){.pt-switch button:hover:not(:disabled) .pt-hover{display:block}.pt-bar button:hover:not(:disabled){color:var(--dsw-alias-label-primary)}.pt-end button:hover:not(:disabled),.pt-bar>button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}.pt-bar button:hover .pt-tip{opacity:1;visibility:visible;transition:opacity .1s .3s,visibility 0s .3s}}
.pt-board{width:min(1400px,94vw);height:92vh;max-width:none;max-height:none;padding:0;border:0;border-radius:14px;overflow:hidden;background:#060606;font:13px/20px var(--dsw-font-family)}
.pt-row{display:flex;align-items:center;gap:8px;padding:16px 0;border-bottom:.5px solid var(--dsw-alias-border-l2);font:14px/22px var(--dsw-font-family);color:var(--dsw-alias-label-primary)}
.pt-row:last-child{border-bottom:0}
.pt-toggle{appearance:none;flex:none;position:relative;width:36px;height:20px;margin:0;border:0;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer}
.pt-toggle::before{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-switch-thumb);transition:transform .12s ease}
.pt-toggle:checked{background:var(--dsw-alias-brand-primary)}
.pt-toggle:checked::before{transform:translateX(16px);background:var(--dsw-alias-label-primary-foreground)}
.pt-toggle:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.pt-page{height:100%;overflow:auto;box-sizing:border-box;padding:28px clamp(24px,4vw,48px) 48px}
.pt-page>*{max-width:720px;margin-inline:auto}
.pt-page>h1{display:flex;align-items:center;gap:10px;margin-block:0 8px;font:600 20px/28px var(--dsw-font-family);color:var(--dsw-alias-label-primary)}
.pt-row>div:first-child{flex:1;min-width:0;padding-right:16px}
.pt-row small{display:block;font-size:12px;line-height:18px;color:var(--dsw-alias-label-tertiary)}
.pt-button-row{align-items:flex-start}
.pt-custom{display:flex;flex-direction:column;gap:8px;margin-top:8px}
.pt-custom input,.pt-custom textarea{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:transparent;color:inherit;font:inherit;resize:vertical}
.pt-custom>div{display:flex;align-items:center;gap:10px}
.pt-row a{color:inherit;text-decoration:underline}
.pt-select{display:inline-flex;flex:none;align-items:center;gap:12px;height:36px;padding:0 14px;border:0;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-module-platform);color:inherit;font:inherit;cursor:pointer}
.pt-select:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary)}
.pt-select:disabled{opacity:.5;cursor:default}
@media(hover:hover){.pt-select:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}
.pt-board::backdrop{background:rgba(0,0,0,.55)}
.pt-board iframe{display:block;width:100%;height:calc(100% - 40px);border:0}
.pt-board button{display:block;height:28px;margin:6px 8px 6px auto;padding:0 12px;border:0;border-radius:7px;background:rgba(255,255,255,.1);color:#fff;font:inherit;cursor:pointer}
.pt-board button:focus-visible{outline:2px solid #598ad9}
@media(max-width:600px){.pt-stats{grid-template-columns:1fr 1fr;row-gap:8px}.pt-stats>div:nth-child(odd){padding-left:0;border-left:0}}
@media(prefers-reduced-motion:reduce){.pt-thumb,.pt-thumb::before{animation:none!important;transition:none!important}}
@media(prefers-reduced-motion:reduce){.pt-spin{animation-duration:3s!important}}
.pt-voice{position:relative;display:inline-flex}
.pt-voice button{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.pt-voice button:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary)}
.pt-voice button:disabled{opacity:.5;cursor:default}
.pt-voice[data-pt-voice=recording] button{background:var(--dsw-alias-interactive-bg-hover);color:#d97757}
@media(hover:hover){.pt-voice button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}
.pt-voice-note{position:absolute;z-index:20;right:0;bottom:calc(100% + 10px);width:max-content;max-width:min(260px,70vw);padding:6px 10px;border-radius:8px;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);font:12px/18px var(--dsw-font-family)}
.pt-wave{flex:none;width:64px;height:16px;color:var(--dsw-alias-label-secondary)}
.pt-spin{animation:pt-spin .8s linear infinite}
@keyframes pt-spin{to{transform:rotate(360deg)}}
@keyframes pt-flow{to{transform:translateX(28.284px)}}

${CARD}{gap:0;padding-top:8px;background:transparent;box-shadow:none;isolation:isolate}
${CARD}::before{content:"";position:absolute;z-index:-1;inset:0 0 36px;border-radius:var(--dsw-radius-panel);background:var(--dsw-specific-input-major);box-shadow:var(--dsw-elevation-soft)}
${CARD} [data-composer-input]{min-height:36px;padding:2px 96px 10px 48px}
${CARD} [data-composer-input]+*{inset:2px 96px auto 48px}
${CARD} [data-slot="conversation.input.attachments"]:has(img,button)+*{margin-top:14px}
${ROW}{position:relative;box-sizing:border-box;flex-wrap:nowrap;gap:4px;height:36px;padding:6px calc(var(--pt-dock,56px) + 4px) 0 0}
${ROW}>:first-child{gap:4px}
${ROW} [data-slot="conversation.input.permission"]>*>button:first-child{margin-left:-8px;padding-left:8px}
${ROW}>:last-child{flex:0 1 auto;gap:4px}
${ROW}>:first-child>button:first-child,${ROW}>:last-child>button{position:absolute;bottom:calc(100% + 22px);transform:translateY(50%)}
${ROW}>:first-child>button:first-child{left:8px}
${ROW}>:last-child>button{right:6px}
${ROW}>:last-child>button:nth-last-child(2){right:46px}
${ROW} [data-pt-voice]{position:absolute;right:46px;bottom:calc(100% + 22px);transform:translateY(50%)}
${ROW}>:last-child:has(>button+button) [data-pt-voice]{right:86px}
${CARD}:has([data-pt-voice]):has(>:last-child>:last-child>button+button) [data-composer-input]{padding-right:136px}
${DOCK}{position:relative;z-index:1;align-self:center;justify-content:flex-end;box-sizing:border-box;width:100%;max-width:var(--dsh-composer-card-max-width);height:30px;min-height:30px!important;margin-top:-30px;padding:0;pointer-events:none}
${DOCK}>*{pointer-events:auto}
${DOCK} [data-composer-stat=activity],${DOCK} [data-composer-stat=usage]{display:none}
`

  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key])
  const formatMoney = (value, { currency, rate }, language) => {
    const amount = value * rate
    // Small amounts get more digits, so they do not show as 0. Yen and won normally have none.
    const digits = amount > 0 && amount < 0.01 ? { minimumFractionDigits: 4, maximumFractionDigits: 4 } : amount < 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}
    return new Intl.NumberFormat(language, { style: 'currency', currency, currencyDisplay: currency === 'USD' ? 'narrowSymbol' : 'symbol', ...digits }).format(amount)
  }
  const count = n => (n < 1000 ? String(n) : n < 1e6 ? `${(n / 1000).toFixed(1)}k` : `${(n / 1e6).toFixed(1)}M`)
  const elapsed = (ms) => {
    const s = Math.round(ms / 1000)
    return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`
  }
  // The language chosen in 2Cmd's settings, or 'auto' for DSH's own. Set when the texts load and when it changes.
  let chosen = 'auto'
  // DSH calls Simplified Chinese "zh"; its other language codes match ours.
  const packFor = (strings, appLanguage) => {
    const language = chosen === 'auto' ? appLanguage : chosen
    return [language,
    /^zh-(hant|tw|hk|mo)/i.test(language) ? 'zh-Hant' : language.startsWith('zh') ? 'zh-Hans' : language.split('-')[0],
  ].find(id => Object.hasOwn(strings, id)) ?? 'en'
  }

  async function request(url, options) {
    const response = await fetch(url, { credentials: 'same-origin', ...options })
    if (!response.ok) throw new Error(`2cmd: ${response.status}`)
    return response.json()
  }
  let strings
  const loadStrings = () => (strings ??= request('/api/2cmd.strings').then((all) => {
    chosen = all.chosen ?? 'auto'
    return all
  }, (error) => {
    strings = undefined
    throw error
  }))

  const Button = ({ tip, children, ...props }) => h('button', { type: 'button', ...props }, children, h('span', { className: 'pt-tip', role: 'tooltip' }, tip))
  const Stripes = ({ mode, live, ...props }) => h('span', { 'aria-hidden': true, className: 'pt-thumb', 'data-mode': mode, 'data-live': live, ...props })

  function Switch({ mode, live, t, onPick }) {
    const root = useRef(null)
    const [box, setBox] = useState(null)
    const [move, setMove] = useState(false)
    useLayoutEffect(() => {
      const measure = () => {
        const button = root.current?.querySelector('[aria-checked=true]')
        setBox(button ? { width: button.offsetWidth, transform: `translateX(${button.offsetLeft}px)` } : null)
      }
      measure()
      const observer = new ResizeObserver(measure)
      observer.observe(root.current)
      return () => observer.disconnect()
    }, [mode, t])
    // Slide only between modes, not when the thumb first appears.
    useEffect(() => setMove(box !== null), [box])
    const onKeyDown = (event) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
      if (!step) return
      event.preventDefault()
      const buttons = [...root.current.querySelectorAll('button')]
      const next = buttons[(buttons.indexOf(event.target.closest('button')) + step + buttons.length) % buttons.length]
      next.focus()
      next.click()
    }
    return h('div', { ref: root, className: 'pt-switch', role: 'radiogroup', 'aria-label': '2Cmd', onKeyDown },
      box && h(Stripes, { mode, live, style: box, className: `pt-thumb${move ? ' pt-move' : ''}` }),
      [['hindsight', t.tipHindsight], ['reuse', t.tipReuse], ['pushback', t.tipPushback], ['scout', t.tipScout], ['hifi', t.tipHifi]].map(([id, tip]) => h(Button, {
        key: id, tip, role: 'radio', 'aria-checked': mode === id, tabIndex: mode === id || (mode === 'off' && id === 'hindsight') ? 0 : -1, onClick: () => onPick(id),
      }, mode !== id && h(Stripes, { mode: id, live: true, className: 'pt-thumb pt-hover' }), h('span', null, t[id]))))
  }

  // On the Mac app, clicks near the top of the window drag it, even through a dialog. DSH makes an exception for
  // anything placed directly in the page body, so the board goes there. The sandbox keeps the board page away from DSH's own page, login and storage.
  function Board({ html, t, onClose }) {
    const dialog = useRef(null)
    useEffect(() => { dialog.current.showModal() }, [])
    return createPortal(h('dialog', { ref: dialog, className: 'pt-board', 'aria-label': t.board, onClose, onClick: event => event.target === dialog.current && dialog.current.close() },
      h('button', { type: 'button', onClick: () => dialog.current.close() }, t.close),
      h('iframe', { title: t.board, sandbox: 'allow-scripts allow-downloads', srcDoc: html })), document.body)
  }

  function Dock(props) {
    return useUi() ? h(Panel, props) : null
  }

  function Panel({ sessionId, session, input, inputActions, useProjection, useLanguage }) {
    const usage = useProjection('tokenUsage')
    const progress = useProjection('sessionStats')
    const { running } = session
    const language = useLanguage()
    const root = useRef(null)
    const latest = useRef(0)
    const [texts, setTexts] = useState()
    const [state, setState] = useState()
    const [note, setNote] = useState('')
    const [open, setOpen] = useState(true)
    const [board, setBoard] = useState()

    // Only the newest reply counts, so a slow one cannot undo a newer choice.
    const sync = useCallback(async (body) => {
      const id = ++latest.current
      const next = await request(`/api/2cmd.session${body ? '' : `?session=${encodeURIComponent(sessionId)}`}`, body && {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ session: sessionId, ...body }),
      })
      if (id === latest.current) setState(next)
    }, [sessionId])

    useEffect(() => { loadStrings().then(setTexts, console.warn) }, [])
    useEffect(() => { sync().catch(console.warn) }, [sync, usage, progress, running, input.phase])
    useEffect(() => {
      const update = () => { sync().catch(console.warn) }
      window.addEventListener('2cmd-settings', update)
      return () => window.removeEventListener('2cmd-settings', update)
    }, [sync])
    // The choice is applied just after a turn starts, before any stats change.
    const waiting = running && state?.pending != null
    useEffect(() => {
      if (!waiting) return undefined
      const timer = setInterval(() => { sync().catch(console.warn) }, 1000)
      return () => clearInterval(timer)
    }, [waiting, sync])
    useEffect(() => {
      if (!note) return undefined
      const timer = setTimeout(() => setNote(''), 3000)
      return () => clearTimeout(timer)
    }, [note])
    // Other plugins can add to DSH's bottom row, so its width is measured.
    const ready = Boolean(texts && state)
    useEffect(() => {
      const content = root.current?.closest('[data-conversation-content]')
      const dock = content?.querySelector('[data-composer-dock]')
      if (!dock) return undefined
      const measure = () => {
        const boxes = [...dock.querySelectorAll('button, [data-slot] > *')].map(e => e.getBoundingClientRect()).filter(box => box.width > 0)
        const width = boxes.length ? Math.max(...boxes.map(b => b.right)) - Math.min(...boxes.map(b => b.left)) : 0
        content.style.setProperty('--pt-dock', `${Math.ceil(width)}px`)
      }
      measure()
      const observer = new MutationObserver(measure)
      observer.observe(dock, { childList: true, subtree: true, characterData: true })
      return () => {
        observer.disconnect()
        content.style.removeProperty('--pt-dock')
      }
    }, [ready])

    if (!ready) return null
    const pack = packFor(texts, language)
    const t = texts[pack]
    const { stats } = state
    const cash = value => formatMoney(value, state.money, pack)
    const mode = state.pending ?? state.mode
    const live = state.pending === null
    const act = body => sync(body).catch((error) => {
      console.warn(error)
      setNote(t.saveFail)
    })
    const cells = [
      [t.cost, stats.cost ? `${stats.cost.partial ? '≥ ' : ''}${cash(stats.cost.total)}` : '–', stats.cost && !stats.cost.partial ? fill(t.costSub, { last: cash(stats.cost.last), avg: cash(stats.cost.avg) }) : ''],
      [t.tokens, stats.tokens ? count(stats.tokens) : '–', fill(t.turnsN, { n: stats.turns })],
      [t.cache, stats.cache ? `${stats.cache.last}%` : '–', stats.cache ? fill(t.cacheSub, { n: stats.cache.turns, v: stats.cache.avg }) : ''],
      [t.time, stats.ms ? elapsed(stats.ms) : '–', stats.ms ? fill(t.avgTurn, { t: elapsed(stats.ms / stats.turns) }) : ''],
    ]
    const showBoard = () => request(`/api/2cmd.board?session=${encodeURIComponent(sessionId)}&lang=${pack}`).then(({ html }) => setBoard(html), (error) => {
      console.warn(error)
      setNote(t.boardFail)
    })
    // A button never sends: a command goes before the draft, any other text at the cursor.
    const put = (text) => {
      const rest = input.draft.trim().replace(/^\/\S+(?:(?<=2cmd-review)\s+(?:fix|commit|push)(?=\s|$))?\s*/, '') // replaces a command already there, as commandDraft() does
      if (text.startsWith('/')) inputActions.setDraft(rest ? `${text} ${rest}` : `${text} `)
      else if (!inputActions.insertText(text, inputActions.captureInsertion())) setNote(t.voiceInsert)
    }
    const labels = { fix: t.reviewFix, commit: t.reviewCommit, push: t.reviewPush, copy: t.copy, review: t.review, audit: t.audit }
    const hints = { fix: t.tipFix, commit: t.tipCommit, push: t.tipPush, copy: t.tipCopy, review: t.tipReview, audit: t.tipAudit }
    const copy = () => navigator.clipboard
      .writeText(['## 2Cmd', '', '| | |', '|---|---|', ...[[t.model, stats.model || '–'], ...cells, [t.mode, state.mode], [t.session, sessionId]].map(([label, value, sub]) => `| ${label} | ${value}${sub ? ` · ${sub}` : ''} |`)].join('\n'))
      .then(() => setNote(t.copied), error => setNote(String(error.message ?? error)))

    return h('section', { ref: root, 'data-2cmd': '', 'aria-label': '2Cmd' },
      h('div', { className: 'pt-bar' },
        open && h(Button, { tip: mode === 'off' ? t.tipOn : t.tipOff, onClick: () => act({ mode: mode === 'off' ? state.resume : 'off' }) }, mode === 'off' ? t.turnOn : t.turnOff),
        open
          ? h(Switch, { mode, live, t, onPick: id => id !== mode && act({ mode: id }) })
          : h(Button, { className: 'pt-chip', tip: t.tipLevel, onClick: () => setOpen(true) }, mode !== 'off' && h(Stripes, { mode, live }), h('span', null, mode === 'off' ? t.modeOff : t[mode])),
        h('span', { className: 'pt-note', role: 'status', title: note || (live ? '' : t.pending) }, note || (live ? '' : t.pending)),
        !open && h('span', { className: 'pt-note' }, `${t.cost} ${cells[0][1]} · ${t.cache} ${cells[2][1]} · ${t.time} ${cells[3][1]}`),
        h('div', { className: 'pt-end' },
          // Collapsed, like Claude's panel: every button but Copy, which needs the details to make sense.
          state.buttons.map((button, i) => button.kind === 'none' || (!open && button.kind === 'copy') ? null : h(Button, {
            key: i,
            tip: button.kind === 'prompt' ? `${button.text.slice(0, 40)}${button.text.length > 40 ? '…' : ''}` : hints[button.kind],
            onClick: button.kind === 'copy' ? copy : () => put(button.text),
          }, button.kind === 'prompt' ? button.label : labels[button.kind])),
          h(Button, { tip: t.tipBoard, onClick: showBoard }, t.board),
          h(Button, { tip: open ? t.tipCollapse : t.tipExpand, 'aria-expanded': open, onClick: () => setOpen(!open) }, open ? t.collapse : t.expand))),
      open && h('div', { className: 'pt-stats' }, cells.map(([label, value, sub]) => h('div', { key: label }, h('span', null, label), h('strong', null, value), h('small', { title: sub }, sub || ' ')))),
      board && h(Board, { html: board, t, onClose: () => setBoard(undefined) }))
  }

  // ---- Voice input: DSH's own voice service recognizes the speech. This part is the microphone, waveform and sounds. ----

  // Shared by the microphone and the waveform, which DSH draws in two places.
  const recordings = new Map() // session id -> reads the loudness, 0 to 1
  const listeners = new Set()
  const setRecording = (id, level) => {
    if (level) recordings.set(id, level)
    else recordings.delete(id)
    for (const listener of [...listeners]) listener()
  }
  const watchRecordings = (listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  // Original two-note sounds, up to start and down to stop. Made here, so there are no audio files.
  async function chime(context, notes) {
    const now = context.currentTime
    notes.forEach((frequency, i) => {
      const at = now + i * 0.09
      const note = context.createOscillator()
      const volume = context.createGain()
      note.type = 'sine'
      note.frequency.value = frequency
      volume.gain.setValueAtTime(0.0001, at)
      volume.gain.exponentialRampToValueAtTime(0.12, at + 0.015)
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.16)
      note.connect(volume).connect(context.destination)
      note.start(at)
      note.stop(at + 0.17)
    })
    await new Promise(done => setTimeout(done, 270))
  }

  /** 16 kHz mono PCM16, the only format DSH accepts. */
  function wave(samples) {
    const view = new DataView(new ArrayBuffer(44 + samples.length * 2))
    const text = (at, value) => [...value].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
    text(0, 'RIFF')
    view.setUint32(4, 36 + samples.length * 2, true)
    text(8, 'WAVEfmt ')
    view.setUint32(16, 16, true)
    view.setUint16(20, 1, true)
    view.setUint16(22, 1, true)
    view.setUint32(24, 16000, true)
    view.setUint32(28, 32000, true)
    view.setUint16(32, 2, true)
    view.setUint16(34, 16, true)
    text(36, 'data')
    view.setUint32(40, samples.length * 2, true)
    samples.forEach((sample, i) => view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 32767, true))
    return new Uint8Array(view.buffer)
  }

  function base64(bytes) {
    let text = ''
    for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192))
    return btoa(text)
  }

  async function startCapture(signal, onLost) {
    if (!navigator.mediaDevices || typeof MediaRecorder === 'undefined') throw new Error('voiceNoMic')
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch((error) => {
      throw new Error(error.name === 'NotAllowedError' ? 'voiceMicDenied' : 'voiceNoMic')
    })
    let context
    let recorder
    const close = () => {
      if (recorder && recorder.state !== 'inactive') recorder.stop()
      for (const track of stream.getTracks()) track.stop()
      if (context && context.state !== 'closed') void context.close().catch(() => {})
    }
    try {
      signal.throwIfAborted()
      context = new AudioContext()
      await context.resume()
      const analyser = context.createAnalyser()
      analyser.fftSize = 512
      context.createMediaStreamSource(stream).connect(analyser)
      // Recording starts after the sound, so the sound is not recorded.
      await chime(context, [660, 880])
      signal.throwIfAborted()
      const chunks = []
      recorder = new MediaRecorder(stream)
      recorder.ondataavailable = event => chunks.push(event.data)
      recorder.start()
      for (const track of stream.getTracks()) track.onended = onLost
      const buffer = new Float32Array(analyser.fftSize)
      return {
        close,
        level() {
          analyser.getFloatTimeDomainData(buffer)
          const power = buffer.reduce((sum, x) => sum + x * x, 0) / buffer.length
          // -50 to -20 dB maps to 0 to 1.
          return power > 0 ? Math.max(0, Math.min(1, (10 * Math.log10(power) + 50) / 30)) : 0
        },
        async stop(maxSeconds) {
          try {
            await new Promise((done, fail) => {
              recorder.onstop = done
              recorder.onerror = () => fail(new Error('voiceFailed'))
              recorder.stop()
            })
            for (const track of stream.getTracks()) {
              track.onended = null
              track.stop()
            }
            void chime(context, [880, 660])
            const decoded = await context.decodeAudioData(await new Blob(chunks, { type: recorder.mimeType }).arrayBuffer())
            const offline = new OfflineAudioContext(1, Math.max(1, Math.floor(Math.min(decoded.duration, maxSeconds) * 16000)), 16000)
            const source = offline.createBufferSource()
            source.buffer = decoded
            source.connect(offline.destination)
            source.start()
            return wave((await offline.startRendering()).getChannelData(0))
          } finally {
            // Leaves time for the stop sound.
            setTimeout(close, 400)
          }
        },
      }
    } catch (error) {
      close()
      throw error
    }
  }

  const unwrap = (result) => {
    if (!result.ok) throw result.error
    return result.value
  }
  const READY = ['ready', 'standby', 'waking']
  // Errors from the helper app arrive inside DSH's own error message.
  const HELPER_ERRORS = { permission: 'voiceSpeechDenied', language: 'voiceLanguage', dictation: 'voiceDictation', timeout: 'voiceTimeout' }
  function voiceError(error) {
    if (String(error?.message).startsWith('voice')) return error.message
    const code = `${error?.message} ${JSON.stringify(error?.details ?? '')}`.match(/2cmd-voice:(\w+)/)?.[1]
    return HELPER_ERRORS[code] ?? 'voiceFailed'
  }

  function Microphone({ sessionId, inputActions, locked, useLanguage, speech, openVoice }) {
    const language = useLanguage()
    const [texts, setTexts] = useState()
    const [phase, setPhase] = useState('idle') // idle, connecting, recording, finishing
    const [notice, setNotice] = useState('')
    const [pending, setPending] = useState('') // recognized text that could not be put in the message box yet
    const current = useRef()
    const actions = useRef(inputActions)
    actions.current = inputActions

    const end = useCallback((run) => {
      if (current.current !== run) return false
      current.current = undefined
      clearTimeout(run.timer)
      run.abort.abort()
      run.capture?.close()
      setRecording(sessionId)
      setPhase('idle')
      return true
    }, [sessionId])
    const fail = useCallback((run, error) => {
      if (!end(run)) return
      console.warn(error)
      setNotice(voiceError(error))
    }, [end])

    useEffect(() => { loadStrings().then(setTexts, console.warn) }, [])
    useEffect(() => {
      const cancel = () => { if (current.current) end(current.current) }
      const onKey = (event) => {
        if (event.key !== 'Escape' || !current.current) return
        event.preventDefault()
        cancel()
      }
      const onHide = () => { if (document.hidden && !current.current?.finishing) cancel() }
      document.addEventListener('keydown', onKey)
      document.addEventListener('visibilitychange', onHide)
      return () => {
        document.removeEventListener('keydown', onKey)
        document.removeEventListener('visibilitychange', onHide)
        cancel()
      }
    }, [end])
    useEffect(() => {
      if (!notice || pending) return undefined
      const timer = setTimeout(() => setNotice(''), 5000)
      return () => clearTimeout(timer)
    }, [notice, pending])

    const insert = (text, span) => {
      // If the message changed while listening, the text goes where the cursor is now.
      const done = actions.current.insertText(text, span) || actions.current.insertText(text, actions.current.captureInsertion())
      setPending(done ? '' : text)
      setNotice(done ? '' : 'voiceInsert')
    }

    const finish = async (run) => {
      if (current.current !== run || run.finishing || !run.capture) return
      run.finishing = true
      clearTimeout(run.timer)
      setRecording(sessionId)
      setPhase('finishing')
      try {
        const audio = await run.capture.stop(run.catalog.maxDurationSeconds)
        if (current.current !== run) return
        if (audio.byteLength > run.catalog.maxAudioBytes) throw new Error('voiceTooLong')
        const { text } = unwrap(await speech.transcribe({ audioBase64: base64(audio), ...run.catalog.selection }, run.abort.signal))
        if (current.current !== run) return
        // Not end(): that would cut the stop sound short. capture.stop() closes the microphone.
        current.current = undefined
        setPhase('idle')
        if (text) insert(text, run.span)
        else setNotice('voiceEmpty')
      } catch (error) {
        fail(run, error)
      }
    }

    const start = async () => {
      const run = { abort: new AbortController(), span: actions.current.captureInsertion() }
      current.current = run
      setNotice('')
      setPhase('connecting')
      try {
        run.catalog = unwrap(await speech.catalog())
        if (current.current !== run) return
        const provider = run.catalog.providers.find(({ id }) => id === run.catalog.selection.providerId)
        if (!READY.includes(provider?.preparation.phase)) {
          end(run)
          setNotice(['checking', 'downloading', 'loading'].includes(provider?.preparation.phase) ? 'voicePreparing' : 'voiceSetup')
          if (!['checking', 'downloading', 'loading'].includes(provider?.preparation.phase)) openVoice()
          return
        }
        const capture = await startCapture(run.abort.signal, () => fail(run, new Error('voiceMicLost')))
        if (current.current !== run) {
          capture.close()
          return
        }
        run.capture = capture
        run.readyAt = performance.now()
        run.timer = setTimeout(() => { void finish(run) }, run.catalog.maxDurationSeconds * 1000)
        setRecording(sessionId, capture.level)
        setPhase('recording')
      } catch (error) {
        fail(run, error)
      }
    }

    if (!texts) return null
    const t = texts[packFor(texts, language)]
    const busy = phase === 'connecting' || phase === 'finishing'
    const label = t[{ idle: pending ? 'voiceInsert' : 'voiceStart', connecting: 'voiceConnecting', recording: 'voiceStop', finishing: 'voiceWorking' }[phase]]
    const onClick = () => {
      if (pending) insert(pending, actions.current.captureInsertion())
      else if (phase === 'idle') void start()
      // The second click of a double click must not stop the recording it just started.
      else if (phase === 'recording' && performance.now() - current.current?.readyAt > 300) void finish(current.current)
    }
    return h('span', { className: 'pt-voice', 'data-pt-voice': phase },
      notice && h('span', { className: 'pt-voice-note', role: 'status' }, t[notice]),
      h('button', { type: 'button', title: label, 'aria-label': label, 'aria-pressed': phase === 'recording', 'aria-busy': busy, disabled: locked && phase === 'idle', onMouseDown: event => event.preventDefault(), onClick },
        h('svg', { width: 18, height: 18, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': true, className: busy ? 'pt-spin' : undefined },
          busy
            ? [h('circle', { key: 'a', cx: 8, cy: 8, r: 5.5, opacity: 0.3 }), h('path', { key: 'b', d: 'M8 2.5A5.5 5.5 0 0 1 13.5 8' })]
            : [h('rect', { key: 'a', x: 5.5, y: 1.75, width: 5, height: 8.5, rx: 2.5 }), h('path', { key: 'b', d: 'M3.25 7.5a4.75 4.75 0 0 0 9.5 0M8 12.25v2.25' })])))
  }

  // Dots drift left. Each new one is as tall as the voice is loud, so silence is a dotted line.
  function Waveform({ sessionId, useLanguage }) {
    const language = useLanguage()
    const level = useSyncExternalStore(watchRecordings, () => recordings.get(sessionId))
    const canvas = useRef(null)
    const [texts, setTexts] = useState()
    useEffect(() => { loadStrings().then(setTexts, console.warn) }, [])
    useEffect(() => {
      const element = canvas.current
      if (!level || !element) return undefined
      const [width, height, step, dot] = [64, 16, 4, 2]
      const still = matchMedia('(prefers-reduced-motion:reduce)').matches
      const ratio = window.devicePixelRatio || 1
      element.width = width * ratio
      element.height = height * ratio
      const context = element.getContext('2d')
      const dots = Array(width / step + 1).fill(0)
      let [offset, smooth, last, frame] = [0, 0, performance.now(), 0]
      const draw = (now) => {
        const elapsed = Math.min(now - last, 100) / 1000
        last = now
        smooth += (level() - smooth) * Math.min(1, elapsed * 12)
        if (still) dots.fill(smooth)
        else offset += elapsed * 40
        while (offset >= step) {
          offset -= step
          dots.shift()
          dots.push(smooth)
        }
        context.setTransform(ratio, 0, 0, ratio, 0, 0)
        context.clearRect(0, 0, width, height)
        context.fillStyle = getComputedStyle(element).color
        dots.forEach((value, i) => {
          const size = dot + value * (height - dot)
          context.beginPath()
          context.roundRect(i * step - offset, (height - size) / 2, dot, size, dot / 2)
          context.fill()
        })
        frame = requestAnimationFrame(draw)
      }
      frame = requestAnimationFrame(draw)
      return () => cancelAnimationFrame(frame)
    }, [level, texts])
    if (!level || !texts) return null
    return h('canvas', { ref: canvas, className: 'pt-wave', role: 'status', 'aria-label': texts[packFor(texts, language)].voiceListening })
  }

  function VoiceSettings({ t, speechRef, openVoice }) {
    const speech = useSyncExternalStore(speechRef.subscribe, speechRef.get)
    const [catalog, setCatalog] = useState()
    const [open, setOpen] = useState(false)
    const [note, setNote] = useState('')
    useEffect(() => {
      let live = true
      setCatalog(undefined)
      speech?.catalog().then(unwrap).then(next => live && setCatalog(next)).catch(console.warn)
      return () => { live = false }
    }, [speech])
    const name = provider => (provider.id === '2cmd-macos' ? t.voiceSystem : `DSH · ${provider.name}`)
    const selected = catalog?.providers.find(({ id }) => id === catalog.selection.providerId)
    const choose = async (providerId) => {
      setOpen(false)
      setNote('')
      try {
        // Not every recognizer knows every language, so switching goes back to automatic.
        unwrap(await speech.configure({ providerId, language: 'auto' }))
        setCatalog(unwrap(await speech.catalog()))
      } catch (error) {
        console.warn(error)
        setNote(t.settingsFailed)
      }
    }
    return h('div', { className: 'pt-row' },
      h('div', null, t.voiceTitle, h('small', null, speech ? t.voiceNote : t.voiceOff), h('small', { role: 'status' }, note)),
      catalog
        ? h(Menu, {
            open, align: 'end', portal: true, selectedId: catalog.selection.providerId,
            items: catalog.providers.map(provider => ({ id: provider.id, label: name(provider) })),
            onClose: () => setOpen(false),
            onSelect: id => void choose(id),
            anchor: h('button', { type: 'button', className: 'pt-select', 'aria-haspopup': 'menu', 'aria-expanded': open, onClick: () => setOpen(!open) }, selected ? name(selected) : '–', h(IconChevronDownOutlineRegular)),
          })
        : !speech && h('button', { type: 'button', className: 'pt-select', onClick: openVoice }, t.voiceOpen))
  }

  // The three panel buttons before Board and Less. Copy runs here; the rest only fill the message box.
  const KINDS = ['fix', 'commit', 'push', 'copy', 'review', 'audit', 'prompt', 'none']
  function ButtonRow({ t, index, button, busy, save }) {
    const [open, setOpen] = useState(false)
    const [label, setLabel] = useState(button.label ?? '')
    const [text, setText] = useState(button.text ?? '')
    const [kind, setKind] = useState(button.kind)
    const [note, setNote] = useState('')
    useEffect(() => {
      setKind(button.kind)
      setLabel(button.label ?? '')
      setText(button.text ?? '')
    }, [button.kind, button.label, button.text])
    const names = { fix: t.btnFix, commit: t.btnCommit, push: t.btnPush, copy: t.btnCopy, review: t.btnReview, audit: t.btnAudit, prompt: t.btnCustom, none: t.btnNone }
    const hints = { fix: t.tipFix, commit: t.tipCommit, push: t.tipPush, copy: t.tipCopy, review: t.tipReview, audit: t.tipAudit, prompt: t.btnText, none: '' }
    const valid = label.trim() && [...label.trim()].length <= 8 && text.trim()
    const pick = (next) => {
      setOpen(false)
      setKind(next)
      setNote('')
      if (next !== 'prompt') void save(index, { kind: next })
    }
    return h('div', { className: 'pt-row pt-button-row' },
      h('div', null, fill(t.btnSlot, { n: index + 1 }), h('small', null, hints[kind]),
        kind === 'prompt' && h('div', { className: 'pt-custom' },
          h('input', { value: label, maxLength: 8, placeholder: t.btnName, 'aria-label': t.btnName, onChange: event => setLabel(event.target.value) }),
          h('textarea', { value: text, rows: 2, maxLength: 4000, placeholder: t.btnText, 'aria-label': t.btnText, onChange: event => setText(event.target.value) }),
          h('div', null,
            h('button', { type: 'button', className: 'pt-select', disabled: busy, onClick: () => (valid ? void save(index, { kind, label: label.trim(), text: text.trim() }) : setNote(t.btnInvalid)) }, t.btnSave),
            h('small', { role: 'status' }, note)))),
      h(Menu, {
        open, align: 'end', portal: true, selectedId: kind,
        items: KINDS.map(id => ({ id, label: names[id] })),
        onClose: () => setOpen(false),
        onSelect: pick,
        anchor: h('button', { type: 'button', className: 'pt-select', 'aria-label': `${fill(t.btnSlot, { n: index + 1 })}: ${names[kind]}`, 'aria-haspopup': 'menu', 'aria-expanded': open, disabled: busy, onClick: () => setOpen(!open) }, names[kind], h(IconChevronDownOutlineRegular)),
      }))
  }

  // The "2Cmd on" switch: off draws no panel, and DSH's composer layout comes back with it (the layout needs the panel).
  // Kept in this window's storage, as in codex/page.js.
  const UI_KEY = 'twocmd-ui'
  const uiListeners = new Set()
  const readUi = () => { try { return localStorage.getItem(UI_KEY) !== 'off' } catch { return true } }
  const subscribeUi = (listener) => { uiListeners.add(listener); return () => uiListeners.delete(listener) }
  const setUi = (on) => {
    try { localStorage.setItem(UI_KEY, on ? 'on' : 'off') } catch {}
    for (const listener of [...uiListeners]) listener()
  }
  const useUi = () => useSyncExternalStore(subscribeUi, readUi)
  const UI_TEXT = {
    en: ['2Cmd on', 'Off restores the original message box height.'],
    'zh-Hans': ['2Cmd 启动', '关闭后，恢复原来的输入框高度。'],
    'zh-Hant': ['2Cmd 啟動', '關閉後，恢復原本的輸入框高度。'],
    ja: ['2Cmd を有効にする', 'オフにすると、元の入力欄の高さに戻ります。'],
    ko: ['2Cmd 켜기', '끄면 원래 입력창 높이로 돌아갑니다.'],
    es: ['2Cmd activado', 'Desactivado, el cuadro de mensaje vuelve a su altura original.'],
    fr: ['2Cmd activé', 'Désactivé, la zone de message reprend sa hauteur d’origine.'],
    de: ['2Cmd an', 'Aus stellt die ursprüngliche Höhe des Eingabefelds wieder her.'],
    pt: ['2Cmd ligado', 'Desligado, a caixa de mensagem volta à altura original.'],
    ru: ['2Cmd включён', 'Выключено: поле ввода возвращается к исходной высоте.'],
    vi: ['Bật 2Cmd', 'Tắt sẽ trả ô nhập tin nhắn về chiều cao ban đầu.'],
  }

  // Check for updates, only when asked (dsh/index.js reads 2cmd.dev). A newer version, or no answer, leads to 2Cmd's
  // site, opened the way DSH opens a link in a message; the install command there is run again.
  function UpdateRow({ t, pack }) {
    const [state, setState] = useState() // undefined, 'checking', or the answer
    const check = () => {
      setState('checking')
      request(`/api/2cmd.update?lang=${encodeURIComponent(pack)}`).then(setState, () => setState({}))
    }
    const done = state && state !== 'checking'
    const latest = done && state.latest && !state.newer
    const say = text => fill(text, { v: state.latest, c: state.current })
    const note = state === 'checking' ? t.siteChecking : !done ? t.siteNote : latest ? say(t.siteLatest) : state.latest ? say(t.siteNewer) : t.siteFailed
    const open = done && !latest
    return h('div', { className: 'pt-row' },
      h('div', null, t.siteTitle, h('small', { role: 'status' }, note)),
      h('button', { type: 'button', className: 'pt-select', disabled: state === 'checking',
        onClick: open ? () => window.open(state.url ?? 'https://2cmd.dev/', '_blank', 'noopener,noreferrer') : check }, open ? t.siteOpen : t.siteCheck))
  }

  function Settings({ useLanguage, speechRef, openVoice }) {
    const language = useLanguage()
    const [texts, setTexts] = useState()
    const [data, setData] = useState()
    const [open, setOpen] = useState(false)
    const [langOpen, setLangOpen] = useState(false)
    const [busy, setBusy] = useState(false)
    const [note, setNote] = useState('')
    const ui = useUi()
    useEffect(() => {
      loadStrings().then(setTexts, console.warn)
      request('/api/2cmd.settings').then(setData, console.warn)
    }, [])
    if (!texts || !data) return null
    const pack = packFor(texts, language)
    const t = texts[pack]
    const names = new Intl.DisplayNames([pack], { type: 'currency' })
    const label = code => `${names.of(code)} (${code})`
    const date = ms => new Intl.DateTimeFormat(pack, { dateStyle: 'medium' }).format(ms)
    // Each language in its own words, so a person who cannot read the current one still finds theirs.
    const languageLabel = id => (id === 'auto' ? t.languageAuto : new Intl.DisplayNames([id], { type: 'language' }).of(id))
    const save = async (body) => {
      setBusy(true)
      setNote('')
      try {
        const next = await request('/api/2cmd.settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
        setData(next)
        chosen = next.language ?? 'auto' // every 2Cmd text redraws in it, through the event below
        if (body.refresh) setNote(next.failed ? t.updateFailed : t.updateDone)
        if (body.buttons) setNote(t.btnApplied)
        window.dispatchEvent(new Event('2cmd-settings'))
      } catch (error) {
        console.warn(error)
        setNote(t.settingsFailed)
      }
      setBusy(false)
    }
    const [uiTitle, uiNote] = UI_TEXT[pack] ?? UI_TEXT.en
    return h('div', null,
      // The whole row is the switch's label, so a click anywhere on it turns 2Cmd on or off.
      h('label', { className: 'pt-row pt-toggle-row' },
        h('div', null, uiTitle, h('small', null, uiNote)),
        h('input', { type: 'checkbox', role: 'switch', className: 'pt-toggle', checked: ui, onChange: event => setUi(event.target.checked) })),
      h(UpdateRow, { t, pack }),
      h('div', { className: 'pt-row' },
        h('div', null, t.language, h('small', null, t.languageNote)),
        h(Menu, {
          open: langOpen, align: 'end', portal: true, selectedId: data.language,
          items: data.languages.map(id => ({ id, label: languageLabel(id) })),
          onClose: () => setLangOpen(false),
          onSelect: (language) => {
            setLangOpen(false)
            void save({ language })
          },
          anchor: h('button', { type: 'button', className: 'pt-select', 'aria-label': `${t.language}: ${languageLabel(data.language)}`, 'aria-haspopup': 'menu', 'aria-expanded': langOpen, disabled: busy, onClick: () => setLangOpen(!langOpen) }, languageLabel(data.language), h(IconChevronDownOutlineRegular)),
        })),
      h('div', { className: 'pt-row' },
        h('div', null, t.currency,
          h('small', null, data.shown !== data.currency ? t.noRate : data.currency === 'USD' ? t.currencyNote : fill(t.rateDate, { d: date(data.ratesUpdated) })),
          // The free rates require this link.
          data.currency !== 'USD' && h('small', null, h('a', { href: 'https://www.exchangerate-api.com', target: '_blank', rel: 'noreferrer' }, 'Rates By Exchange Rate API'))),
        h(Menu, {
          open, align: 'end', portal: true, selectedId: data.currency,
          items: data.currencies.map(id => ({ id, label: label(id) })),
          onClose: () => setOpen(false),
          onSelect: (currency) => {
            setOpen(false)
            void save({ currency })
          },
          anchor: h('button', { type: 'button', className: 'pt-select', 'aria-label': `${t.currency}: ${label(data.currency)}`, 'aria-haspopup': 'menu', 'aria-expanded': open, disabled: busy, onClick: () => setOpen(!open) }, label(data.currency), h(IconChevronDownOutlineRegular)),
        })),
      h('div', { className: 'pt-row' },
        h('div', null, t.priceTitle, h('small', null, fill(t.priceNote, { n: data.models, d: date(data.pricesUpdated) })), h('small', { role: 'status' }, note === t.btnApplied ? '' : note)),
        h('button', { type: 'button', className: 'pt-select', disabled: busy, onClick: () => void save({ refresh: true }) }, busy ? t.updating : t.updateNow)),
      h(VoiceSettings, { t, speechRef, openVoice }),
      h('div', { className: 'pt-row' }, h('div', null, t.btnTitle, h('small', null, t.btnNote), h('small', { role: 'status' }, data.buttons && note === t.btnApplied ? note : ''))),
      data.buttons.map((button, index) => h(ButtonRow, {
        key: index, t, index, button, busy,
        save: (i, next) => save({ buttons: data.buttons.map((old, j) => (j === i ? next : old)) }),
      })))
  }

  const PANEL = '2cmd'
  // The 2Cmd icon, same artwork as assets/icon.svg and hooks/band/logo.ts: change them together. The sidebar wants the
  // svg itself as the row's icon, not a wrapper.
  const LOGO_PATHS = '<defs><linearGradient id="pt-arrow" gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="120" y2="120"><stop offset="0" stop-color="#FFB020"/><stop offset=".5" stop-color="#FF4F5E"/><stop offset="1" stop-color="#9B3DF0"/></linearGradient></defs><rect x="1" y="1" width="138" height="138" rx="31" fill="#15161A" stroke="#fff" stroke-opacity=".14" stroke-width="2"/><g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="18" transform="translate(70 70) scale(.82) translate(-70 -70)"><path stroke="#fff" d="M26 52a21 21 0 0 1 42 0c0 11-6 19-14 26L26 104h40"/><path stroke="url(#pt-arrow)" d="M90 46l24 24-24 24"/></g>'
  const Logo = ({ size }) => h('svg', { viewBox: '0 0 140 140', width: size, height: size, 'aria-hidden': true, dangerouslySetInnerHTML: { __html: LOGO_PATHS } })

  function apply(ctx) {
    ctx.effect(() => {
      const style = document.createElement('style')
      style.textContent = CSS
      document.head.append(style)
      return () => style.remove()
    }, '2cmd: styles')
    const subscribe = listener => ctx.locale.subscribe(listener)
    const useLanguage = () => useSyncExternalStore(subscribe, () => ctx.locale.getLocale().active)
    const openVoice = () => ctx.get('pluginNavigation')?.openBundle('@deepseek-ai/dsh-experimental-voice-input-bundle')
    const speechListeners = new Set()
    let speechNow
    const speechRef = {
      get: () => speechNow,
      set: (next) => {
        speechNow = next
        for (const listener of [...speechListeners]) listener()
      },
      subscribe: (listener) => {
        speechListeners.add(listener)
        return () => speechListeners.delete(listener)
      },
    }
    ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({ name: 'conversation.input.dock', id: '2cmd', order: 100 }, props => h(Dock, { ...props, useLanguage })))
    // A page of its own, opened from the sidebar row under Automations (order 10; Plugins is 0), like DSH's own panels.
    ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL }, () => h('div', { className: 'pt-page' },
      h('h1', null, h(Logo, { size: 24 }), '2Cmd'),
      h(Settings, { useLanguage, speechRef, openVoice }))))
    ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 20, label: () => '2Cmd' }, Logo))

    // Only while DSH's voice plugin is on. The lower priority number shows this microphone instead of DSH's; its setup page stays.
    ctx.inject(['remote', 'remote.speech'], (scope) => {
      const { speech } = scope.remote
      scope.effect(() => {
        speechRef.set(speech)
        return () => speechRef.set(undefined)
      }, '2cmd: voice')
      scope.slots.inject('conversation.input.activity', () => scope.slots.register({ name: 'conversation.input.activity', priority: -1 }, props => h(Microphone, { ...props, useLanguage, speech, openVoice })))
      scope.slots.inject('conversation.input.right', () => scope.slots.register({ name: 'conversation.input.right', id: '2cmd-wave', order: 100 }, props => h(Waveform, { ...props, useLanguage })))
    })
  }

  return { apply, inject: ['slots', 'locale'] }
} })
