(config) => {
  // Runs apart from the app's own scripts (Codex or ZCode). It finds the app's parts by their data-* attributes, and changes nothing it does not recognise.
  if (window !== window.top || location.protocol !== config.protocol || globalThis.twoCmdReply) return

  const MODES = ['hindsight', 'reuse', 'pushback', 'scout', 'hifi']
  const KINDS = ['fix', 'commit', 'push', 'copy', 'review', 'audit', 'prompt', 'none']
  // An app can give 2Cmd's own icon (assets/icon.svg) instead of the one-colour line mark.
  const ICON = config.logo ? config.logo.trim().replace(/ width="\d+" height="\d+"/, ' width="20" height="20" aria-hidden="true"') : '<svg viewBox="17 15 106 106" width="20" height="20" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M26 52a21 21 0 0 1 42 0c0 11-6 19-14 26L26 104h40"/><path d="M90 46l24 24-24 24"/></svg>'

  let next = 0
  const waiting = new Map()
  globalThis.twoCmdReply = (n, { result, error }) => {
    const request = waiting.get(n)
    waiting.delete(n)
    if (error) request?.reject(new Error('2cmd'))
    else request?.resolve(result)
  }
  const ask = (op, more) => new Promise((resolve, reject) => {
    const n = ++next
    waiting.set(n, { resolve, reject })
    setTimeout(() => { if (waiting.delete(n)) reject(new Error('2cmd')) }, 45000)
    globalThis.twoCmdCall(JSON.stringify({ n, request: { op, language: (host.pageLanguage && document.documentElement.lang) || navigator.language, ...more } }))
  })

  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag)
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined || value === false) continue
      if (key.startsWith('on')) node.addEventListener(key.slice(2), value)
      else if (key in node && !key.includes('-')) node[key] = value
      else node.setAttribute(key, value)
    }
    node.append(...children.filter(child => child !== undefined && child !== false && child !== ''))
    return node
  }
  const fill = (text, values) => text.replace(/\{(\w+)\}/g, (whole, key) => values[key] ?? whole)
  const button = (label, tip, onclick, more) => el('button', { type: 'button', 'data-tip': tip, 'aria-description': tip, onclick, ...more }, label)
  const visible = node => node.getClientRects().length > 0
  let t
  let pack

  // ---- One-line message box ----

  const unfit = new WeakSet() // boxes the layout did not fit; tried again when the window changes size
  // The row under the box also uses the empty strip the app keeps at the bottom of the window, if nothing would cut it off there.
  const spare = (root) => {
    let end = innerHeight
    for (let node = root; node && node !== document.body; node = node.parentElement) {
      const { overflowY, contain } = getComputedStyle(node)
      if (visible(node) && (overflowY !== 'visible' || /paint|strict|content/.test(contain))) end = Math.min(end, node.getBoundingClientRect().bottom)
    }
    const gap = end - root.getBoundingClientRect().bottom
    return gap <= 24 ? Math.max(0, Math.round(gap) - 4) : 0 // more than that is not just an empty strip
  }
  // The controls moved under the box must stay inside it and the window, side by side.
  const below = (box, nodes) => {
    const b = box.getBoundingClientRect()
    const rects = nodes.filter(node => node && visible(node)).map(node => node.getBoundingClientRect())
    return rects.every(x => x.width > 0 && x.top >= b.bottom - 1 && x.bottom <= innerHeight + 1 && x.left >= b.left - 1 && x.right <= b.right + 1)
      && (rects.length < 2 || rects[0].right <= rects[1].left)
  }
  const inRow = (box, { left, input, right }) => {
    const [b, l, i, r] = [box, left, input, right].map(node => node.getBoundingClientRect())
    return l.left >= b.left - 1 && l.right <= i.left + 1 && i.right <= r.left + 1 && r.right <= b.right + 1 && i.width >= 60
      && Math.abs(l.bottom - r.bottom) < 6 && Math.max(i.bottom, r.bottom) <= b.bottom + 1
  }

  // Each app's parts, found by the attributes it puts on them. Anything else is left alone.
  const HOSTS = {
    codex: {
      flag: 'on',
      watch: ['data-composer-layout', 'data-above-composer-conversation-id'],
      boxes: () => [...document.querySelectorAll('[data-composer-surface-variant][data-composer-layout]')].flatMap((box) => {
        const root = box.closest('[data-composer-placement]')
        return root && box.querySelector('[data-codex-composer]') ? [{ box, root }] : []
      }),
      // Absent on the new-conversation page, where there is nothing to switch yet.
      id: root => root.querySelector('[data-above-composer-conversation-id]')?.getAttribute('data-above-composer-conversation-id'),
      parts: (box) => {
        const grid = box.querySelector('[data-composer-footer-responsive]')
        const part = name => grid?.querySelector(`:scope > [${name}]`)
        const parts = { left: part('data-composer-leading-controls'), input: part('data-composer-layout'), right: part('data-composer-trailing-controls') }
        return box.getAttribute('data-composer-layout') === 'multiline' && grid?.children.length === 3 && parts.left && parts.input && parts.right ? parts : undefined
      },
      moved: box => ['permissions', 'reasoning'].map(name => box.querySelector(`[data-composer-navigation-target=${name}]`)),
      spare: true,
      editor: root => [...root.querySelectorAll('[data-codex-composer][contenteditable=true]')].find(visible),
      command: '$',
      // A row under "Your Dot" at the top of Home's list, drawn like it; else an icon at the end of the left rail.
      menu: () => {
        const dot = document.querySelector('button[data-sidebar-destination^="builtin:orbit:"]')?.closest('[role=listitem]')
        if (dot?.parentElement) return { list: dot.parentElement, like: dot }
        const list = document.querySelector('nav[data-app-navigation-rail]')?.firstElementChild
        return list && { list, like: [...list.children].filter(node => node.tagName === 'BUTTON' && !node.hasAttribute('data-twocmd-menu')).at(-1) }
      },
      rail: '[data-app-navigation-rail]',
    },
    zcode: {
      flag: 'zcode',
      watch: ['data-session-id', 'data-composer-layout'],
      boxes: () => [...document.querySelectorAll('[data-testid=v4-composer]')].flatMap((root) => {
        const box = root.querySelector('form [data-composer-layout]')
        return box ? [{ box, root }] : []
      }),
      // Only in a conversation that has started; the new-task page gets the one-line box alone.
      id: (root) => {
        const pane = root.closest('[data-session-pane-root]')
        return pane && !pane.querySelector('[data-testid=chat-empty]') ? pane.getAttribute('data-session-id') || undefined : undefined
      },
      parts: (box) => {
        const toolbar = box.querySelector(':scope > [data-composer-leading-actions], :scope > * > [data-composer-leading-actions]')?.parentElement
        const parts = { left: toolbar?.querySelector(':scope > [data-composer-leading-actions]'), input: box.querySelector(':scope > * > .relative'), right: toolbar?.querySelector(':scope > [data-composer-trailing-actions]') }
        return box.getAttribute('data-composer-layout') === 'stacked' && parts.left && parts.input && parts.right && parts.input.querySelector('[contenteditable=true]') ? parts : undefined
      },
      moved: box => [box.querySelector('[data-testid=chat-mode-select-trigger]'), box.querySelector('[data-testid=chat-model-select-trigger]')],
      spare: true,
      chatOnly: true, // the new-task page keeps ZCode's own box
      editor: root => [...root.querySelectorAll('[data-testid=v4-composer-input] [contenteditable=true], [contenteditable=true][data-testid=v4-composer-input]')].find(visible),
      command: '/',
      menu: () => {
        const store = document.querySelector('[data-testid=plugin-store-sidebar-open]')
        return store?.parentElement && { list: store.parentElement, like: store }
      },
      rail: '[data-testid=sidebar]',
      label: '2Cmd', // its menu items show the icon and a name
    },
    orca: {
      flag: 'orca',
      chatOnly: true, // bot group chats keep Orca's own box
      watch: ['data-native-chat-composer-scope'],
      // Orca's own chat. The panel goes right above the box, in the same column.
      boxes: () => [...document.querySelectorAll('[data-native-chat-composer-scope] .native-chat-composer-card')].flatMap(box => (box.parentElement ? [{ box, root: box.parentElement }] : [])),
      id: root => /^agent-session:(.+)$/.exec(root.closest('[data-native-chat-composer-scope]')?.getAttribute('data-native-chat-composer-scope') ?? '')?.[1],
      parts: (box) => {
        const parts = { left: box.querySelector('[data-composer-control=attach]')?.parentElement, input: box.querySelector('[data-native-chat-prompt-editor]')?.parentElement, right: box.querySelector('[data-composer-control=model]')?.parentElement }
        return parts.left && parts.input && parts.right ? parts : undefined
      },
      moved: () => [],
      editor: root => [...root.querySelectorAll('[data-native-chat-prompt-editor][contenteditable=true]')].find(visible),
      command: '/',
      menu: () => undefined, // its entry is the 2Cmd page (orca-enhanced/page.js)
      rail: '[data-native-chat-root]',
    },
    t3: {
      flag: 't3',
      pageLanguage: true, // T3 Code has its own language setting, which can differ from the system's
      watch: ['data-chat-composer-surface'],
      // T3 Code's chat box: the text above, a row of buttons below. The panel goes in the box's stack, above it.
      boxes: () => [...document.querySelectorAll('[data-chat-composer-form] [data-chat-composer-surface]')].flatMap((box) => {
        const root = box.closest('[data-chat-composer-stack]')
        return root ? [{ box, root }] : []
      }),
      // The thread in the address (#/<environment>/<thread>); a new thread's draft has none yet.
      id: () => {
        const [, place, thread] = location.hash.split('/')
        return place && place !== 'draft' && thread ? decodeURIComponent(thread.split('?')[0]) : undefined
      },
      parts: (box) => {
        const footer = box.querySelector(':scope > [data-chat-composer-footer]')
        const parts = { left: footer?.firstElementChild, input: box.querySelector(':scope > [data-chat-composer-body]'), right: footer?.querySelector(':scope > [data-chat-composer-actions=right]') }
        return parts.left && parts.left !== parts.right && parts.input?.querySelector('[data-testid=composer-editor]') && parts.right ? parts : undefined
      },
      moved: () => [],
      editor: root => [...root.querySelectorAll('[data-testid=composer-editor][contenteditable=true]')].find(visible),
      command: '/$', // Claude's commands, and Codex's skills
      menu: () => {
        const usage = document.querySelector('[data-sidebar=menu-button][data-size=icon] svg.lucide-chart-no-axes-column')?.closest('[data-sidebar=menu-item]')
        return usage?.parentElement && { list: usage.parentElement, like: usage }
      },
      rail: '[data-app-sidebar]',
    },
  }
  const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
  // WorkBuddy and Antigravity: their 2Cmd row comes from workbuddy/sidebar.js and antigravity/sidebar.js. In a chat, + and
  // Send sit on the line of the text (workbuddy/layout.css, antigravity/layout.css); the rest of the row stays below.
  HOSTS.workbuddy = {
    flag: 'workbuddy',
    pageBoard: true, // its 2Cmd page also opens the board
    chatOnly: true, // the new-task page keeps WorkBuddy's own box
    watch: ['data-conversation-input-id'],
    boxes: () => [...document.querySelectorAll('.conversation-input[data-conversation-input-id] .cr-input-container')].flatMap(box => [{ box, root: box.closest('.conversation-input') }]),
    // Its conversation id, which is also the session id its hooks get; only once a message has been sent.
    id: (root) => {
      const id = root.dataset.conversationInputId
      return UUID.test(id) && root.closest('.conversation-shell__main')?.querySelector('[data-user-message-id]') ? id : undefined
    },
    parts: (box) => {
      const parts = { left: box.querySelector(':scope > .cr-input-toolbar > .cr-input-toolbar__left > .cr-add-menu'), input: box.querySelector(':scope > .cr-input-editor-host > div'), right: box.querySelector(':scope > .cr-input-toolbar > .cr-input-toolbar__right > .cr-input-toolbar__send') }
      return parts.left && parts.right && parts.input?.querySelector('[data-slate-editor][contenteditable=true]') && !box.matches('.cr-input-container--voice-recording') ? parts : undefined
    },
    moved: () => [],
    editor: root => [...root.querySelectorAll('.cr-input-editor-host [data-slate-editor][contenteditable=true]')].find(visible),
    command: '/',
    menu: () => undefined,
    rail: '[data-view-id=sidebar]',
  }
  HOSTS.antigravity = {
    flag: 'antigravity',
    pageBoard: true,
    chatOnly: true,
    watch: ['data-cascade-id'],
    boxes: () => [...document.querySelectorAll('[data-testid=agent-input-box] > .surface-composer')].map(box => ({ box, root: box.parentElement })),
    // The open conversation (its cascade id is the conversation id its hooks get), once it has a message of the person's.
    id: () => {
      const view = [...document.querySelectorAll('[data-testid=conversation-view][data-cascade-id]')].find(visible)
      const id = view?.dataset.cascadeId
      return UUID.test(id ?? '') && view.querySelector('[data-testid=user-message]') ? id : undefined
    },
    parts: (box) => {
      const card = box.querySelector(':scope > .surface-composer-card')
      const footer = card?.querySelector(':scope > .agy-composer-footer')
      const parts = { left: footer?.querySelector(':scope > :first-child > button:first-child'), input: card?.querySelector(':scope > * [contenteditable][role=combobox]'), right: footer?.querySelector(':scope > :last-child > div:last-child') }
      return parts.left && parts.input && parts.right ? parts : undefined
    },
    moved: () => [],
    editor: root => [...root.querySelectorAll('.surface-composer-card [contenteditable][role=combobox]')].find(visible),
    command: '/',
    menu: () => undefined,
    rail: '[data-testid=sidebar-navigation-items]',
  }
  const host = HOSTS[config.host ?? 'codex']

  const arrange = (box, root) => {
    const parts = unfit.has(box) || (host.chatOnly && !host.id(root)) ? undefined : host.parts(box)
    if (!parts) return box.removeAttribute('data-twocmd')
    // Reading sizes applies each step at once, before anything is painted, so a bad layout never shows.
    box.setAttribute('data-twocmd', host.flag)
    if (host.spare) {
      box.style.setProperty('--twocmd-spare', '0px') // measured without the last result, so it cannot jump back and forth
      box.style.setProperty('--twocmd-spare', `${spare(root)}px`)
    }
    if (inRow(box, parts) && below(box, host.moved(box))) return undefined
    unfit.add(box)
    return box.removeAttribute('data-twocmd')
  }

  // ---- Panel ----

  const panels = new Map() // the area around one message box -> its panel

  // The switch at the top of 2Cmd's settings: off puts back the app's own message box, and only 2Cmd's settings stay.
  // Kept in the app's own storage for this page.
  const UI_KEY = 'twocmd-ui'
  let uiOn = true
  try { uiOn = localStorage.getItem(UI_KEY) !== 'off' } catch {}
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
  function setUi(on) {
    uiOn = on
    try { localStorage.setItem(UI_KEY, on ? 'on' : 'off') } catch {}
    later()
  }

  // Puts text in the message box without sending it. The draft is only looked at here and never leaves the page.
  function put(root, text, commands) {
    const editor = host.editor(root)
    if (!editor) return false
    editor.focus()
    if (!host.command.includes(text[0])) return document.execCommand('insertText', false, text)
    const first = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT).nextNode()
    // Another command is replaced, not stacked; the longest match wins, so "review fix" is not read as "review".
    const old = first && [...commands].sort((a, b) => b.length - a.length).find(command => first.data.startsWith(command) && !/^\S/.test(first.data.slice(command.length)))
    if (old === text) return true
    const range = document.createRange()
    if (old) {
      range.setStart(first, 0)
      range.setEnd(first, old.length)
    } else {
      range.selectNodeContents(editor)
      range.collapse(true)
    }
    const selection = getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    return document.execCommand('insertText', false, old ? text : `${text} `)
  }

  function createPanel(root, id) {
    const node = el('section', { className: 'twocmd twocmd-panel', 'aria-label': '2Cmd' })
    let state
    let open = true
    let note = ''
    let latest = 0
    let noteTimer
    const say = (text) => {
      note = text
      clearTimeout(noteTimer)
      noteTimer = setTimeout(() => { note = ''; draw() }, 3000)
      draw()
    }
    // Only the newest reply counts, so a slow one cannot undo a newer choice.
    const sync = async (op = 'state', more = {}) => {
      const n = ++latest
      const reply = await ask(op, { id, ...more })
      if (n !== latest || JSON.stringify(reply) === JSON.stringify(state)) return
      state = reply
      draw()
    }
    const pick = mode => sync('mode', { mode }).catch(() => say(t.saveFail))
    const toggle = () => { open = !open; draw() }

    function draw() {
      if (!state) return
      const focused = node.contains(document.activeElement) ? document.activeElement.dataset.key : undefined
      const mode = state.pending ?? state.mode
      const live = !state.pending
      const status = note || (state.mode ? (live ? '' : t.pending) : t.waiting)
      const labels = { fix: t.reviewFix, commit: t.reviewCommit, push: t.reviewPush, copy: t.copy, review: t.review, audit: t.audit }
      const tips = { fix: t.tipFix, commit: t.tipCommit, push: t.tipPush, copy: t.tipCopy, review: t.tipReview, audit: t.tipAudit }
      const modeTips = { hindsight: t.tipHindsight, reuse: t.tipReuse, pushback: t.tipPushback, scout: t.tipScout, hifi: t.tipHifi }
      const commands = state.buttons.map(item => item.text).filter(text => host.command.includes(text?.[0]))
      const use = item => (item.kind === 'copy'
        ? ask('copy', { id }).then(() => say(t.copied), () => say(t.settingsFailed))
        : put(root, item.text, commands) || say(t.voiceInsert))
      const bar = el('div', { className: 'twocmd-bar' },
        open && (mode === 'off'
          ? button(t.turnOn, t.tipOn, () => pick(state.resume), { 'data-key': 'power' })
          : button(t.turnOff, t.tipOff, () => pick('off'), { 'data-key': 'power' })),
        open
          ? el('div', { className: 'twocmd-modes', role: 'group', 'aria-label': t.mode }, ...MODES.map(m => button(t[m], modeTips[m], () => m !== mode && pick(m),
            { className: 'twocmd-mode', 'data-key': m, 'data-mode': m, 'data-live': String(live), 'aria-pressed': String(m === mode) })))
          : button(mode === 'off' || !mode ? t.modeOff : t[mode], t.tipLevel, toggle, { className: 'twocmd-mode', 'data-key': 'chip', 'data-mode': mode, 'data-live': String(live), 'aria-pressed': String(Boolean(mode) && mode !== 'off') }),
        el('small', { className: 'twocmd-note', role: 'status', title: status }, status || (open ? '' : [0, 2, 3].map(i => state.cells[i].slice(0, 2).join(' ')).join(' · '))),
        el('div', { className: 'twocmd-end' },
          // Collapsed, like Claude's panel: every button but Copy.
          ...state.buttons.flatMap((item, i) => (item.kind === 'none' || (!open && item.kind === 'copy') ? [] : [button(item.kind === 'prompt' ? item.label : labels[item.kind], item.kind === 'prompt' ? item.text.slice(0, 80) : tips[item.kind], () => use(item), { 'data-key': `b${i}` })])),
          button(t.board, t.tipBoard, () => ask('board').catch(() => say(t.boardFail)), { 'data-key': 'board' }),
          button(open ? t.collapse : t.expand, open ? t.tipCollapse : t.tipExpand, toggle, { 'data-key': 'toggle', 'aria-expanded': String(open) })))
      node.replaceChildren(bar, ...(open ? [el('div', { className: 'twocmd-stats' }, ...state.cells.map(([label, value, sub]) => el('div', {}, el('small', {}, label), el('strong', {}, value), el('small', { title: sub }, sub || ' '))))] : []))
      if (focused) node.querySelector(`[data-key="${focused}"]`)?.focus()
    }
    sync().catch(() => {})
    return { id, node, sync }
  }

  function place(root, box) {
    const id = host.id(root)
    let panel = panels.get(root)
    if (panel && panel.id !== id) {
      panel.node.remove()
      panels.delete(root)
      panel = undefined
    }
    if (!id) return
    if (!panel) panels.set(root, panel = createPanel(root, id))
    let anchor = box
    while (anchor.parentElement && anchor.parentElement !== root) anchor = anchor.parentElement
    if (anchor.previousElementSibling !== panel.node) anchor.before(panel.node)
  }

  // ---- Settings, opened from Codex's left menu ----

  // Codex's own background, as a solid colour, whatever way it is written.
  function colours() {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    for (let node = document.querySelector(host.rail) ?? document.body; node; node = node.parentElement) {
      canvas.clearRect(0, 0, 1, 1)
      canvas.fillStyle = getComputedStyle(node).backgroundColor
      canvas.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data
      if (a > 250) return r * 0.3 + g * 0.6 + b * 0.1 < 128 ? { colorScheme: 'dark', background: `rgb(${r},${g},${b})`, color: '#f2f2f2' } : { colorScheme: 'light', background: `rgb(${r},${g},${b})`, color: '#1a1a1a' }
    }
    return { background: 'Canvas', color: 'CanvasText' }
  }

  function openSettings() {
    if (document.querySelector('.twocmd-settings')) return
    const dialog = el('dialog', { className: 'twocmd twocmd-settings', 'aria-label': '2Cmd', onclose: () => dialog.remove(), onclick: event => event.target === dialog && dialog.close() })
    Object.assign(dialog.style, colours())
    const body = el('div')
    dialog.append(el('h2', {}, '2Cmd', button(t.close, t.close, () => dialog.close())), body)
    document.body.append(dialog)
    dialog.showModal()
    showSettings(body)
  }

  /** Draws the settings into `view`: the dialog's, or a page of the app's own (Orca). */
  async function showSettings(view) {

    const currencyName = code => `${new Intl.DisplayNames([pack], { type: 'currency' }).of(code)} (${code})`
    const date = ms => new Intl.DateTimeFormat(pack, { dateStyle: 'medium' }).format(ms)
    // Each language in its own words, so a person who cannot read the current one still finds theirs.
    const languageName = code => new Intl.DisplayNames([code], { type: 'language' }).of(code)
    const row = (title, notes, ...controls) => el('div', { className: 'twocmd-row' }, el('div', {}, title, ...notes.filter(Boolean).map(text => el('small', {}, text))), ...controls)
    const choice = (label, value, options, onchange) => {
      const select = el('select', { 'aria-label': label, onchange: () => onchange(select.value) }, ...options.map(([id, name]) => el('option', { value: id, selected: id === value }, name)))
      return select
    }
    const status = el('small', { role: 'status' })

    async function change(body) {
      for (const control of view.querySelectorAll('button,select,input,textarea')) control.disabled = true
      status.textContent = body.refresh ? t.updating : ''
      let text
      try {
        const data = await ask('change', { change: body })
        if (body.language) { await relang(); return showSettings(view) } // every word on the page changes
        text = body.refresh ? (data.failed ? t.updateFailed : t.updateDone) : body.buttons ? t.btnApplied : ''
        draw(data)
        for (const panel of panels.values()) panel.sync().catch(() => {})
      } catch {
        text = t.settingsFailed
        for (const control of view.querySelectorAll('button,select,input,textarea')) control.disabled = false
      }
      status.textContent = text
    }

    // The three panel buttons side by side. Choosing a kind fills in its name and text; editing either makes it a
    // custom button. Nothing is saved until Save.
    function buttonColumns(data) {
      const names = { fix: t.btnFix, commit: t.btnCommit, push: t.btnPush, copy: t.btnCopy, review: t.btnReview, audit: t.btnAudit, prompt: t.btnCustom, none: t.btnNone }
      const shown = { fix: t.reviewFix, commit: t.reviewCommit, push: t.reviewPush, copy: t.copy, review: t.review, audit: t.audit } // the panel's own labels
      const columns = data.buttons.map((item, index) => {
        const label = fill(t.btnSlot, { n: index + 1 })
        const kind = choice(label, item.kind, KINDS.map(id => [id, names[id]]), () => fillIn())
        const name = el('input', { value: item.kind === 'prompt' ? item.label : shown[item.kind] ?? '', maxLength: 8, placeholder: t.btnName, 'aria-label': `${label} · ${t.btnName}`, oninput: () => edited() })
        const text = el('textarea', { value: item.kind === 'prompt' ? item.text : data.texts?.[item.kind] ?? '', maxLength: 4000, rows: 3, placeholder: t.btnText, 'aria-label': `${label} · ${t.btnText}`, oninput: () => edited() })
        // Copy puts no text in the box and a hidden button has nothing at all, so their fields stay empty.
        const lock = () => { name.disabled = kind.value === 'none'; text.disabled = kind.value === 'none' || kind.value === 'copy' }
        function fillIn() {
          if (kind.value !== 'prompt') {
            name.value = shown[kind.value] ?? ''
            text.value = data.texts?.[kind.value] ?? ''
          }
          lock()
        }
        function edited() {
          if (kind.value !== 'prompt' && (name.value !== (shown[kind.value] ?? '') || text.value !== (data.texts?.[kind.value] ?? ''))) {
            kind.value = 'prompt'
            lock()
          }
        }
        lock()
        const value = () => (kind.value === 'prompt' ? { kind: 'prompt', label: name.value.trim(), text: text.value.trim() } : { kind: kind.value })
        return { node: el('div', { className: 'twocmd-column' }, el('strong', {}, label), kind, name, text), value }
      })
      const save = button(t.btnSave, t.btnSave, () => {
        const buttons = columns.map(column => column.value())
        if (buttons.some(item => item.kind === 'prompt' && (!item.label || !item.text))) status.textContent = t.btnInvalid
        else change({ buttons })
      }, { className: 'twocmd-save' })
      return [el('div', { className: 'twocmd-columns' }, ...columns.map(column => column.node)), el('div', { className: 'twocmd-actions' }, status, save)]
    }

    // Check for updates, only when asked. A newer version, or no answer, leads to 2Cmd's site, opened by the launcher
    // in the person's browser, where the install command is copied and run again.
    function updateRow() {
      const note = el('small', {}, t.siteNote)
      const open = () => ask('site').catch(() => {})
      const action = button(t.siteCheck, t.siteCheck, async () => {
        action.disabled = true
        note.textContent = t.siteChecking
        const answer = await ask('update').catch(() => ({}))
        action.disabled = false
        const say = text => fill(text, { v: answer.latest, c: answer.current })
        if (answer.latest && !answer.newer) { note.textContent = say(t.siteLatest); return }
        note.textContent = answer.latest ? say(t.siteNewer) : t.siteFailed
        action.textContent = action.dataset.tip = t.siteOpen
        action.setAttribute('aria-description', t.siteOpen)
        action.onclick = open
      })
      return el('div', { className: 'twocmd-row' }, el('div', {}, t.siteTitle, note), action)
    }

    function draw(data) {
      const [uiTitle, uiNote] = UI_TEXT[pack] ?? UI_TEXT.en
      const ui = el('input', { type: 'checkbox', role: 'switch', checked: uiOn, 'aria-label': uiTitle, onchange: () => setUi(ui.checked) })
      // Their page also opens the board, as the panel's Board button does: a new task has no panel yet.
      const board = host.pageBoard && row(t.localBoard, [t.tipBoard], button(t.board, t.tipBoard, () => ask('board').catch(() => { status.textContent = t.boardFail })))
      view.replaceChildren(...[
        // The whole row is the switch's label, so a click anywhere on it turns 2Cmd on or off.
        el('label', { className: 'twocmd-row twocmd-switch-row' }, el('div', {}, uiTitle, el('small', {}, uiNote)), ui),
        updateRow(),
        board,
        row(t.language, [t.languageNote], choice(t.language, data.language, data.languages.map(id => [id, id === 'auto' ? t.languageAuto : languageName(id)]), language => change({ language }))),
        row(t.currency, [data.shown !== data.currency ? t.noRate : data.currency === 'USD' ? t.currencyNote : fill(t.rateDate, { d: date(data.ratesUpdated) }),
          data.currency !== 'USD' && 'Rates By Exchange Rate API: https://www.exchangerate-api.com'], // the free rates require this
        choice(t.currency, data.currency, data.currencies.map(id => [id, currencyName(id)]), currency => change({ currency }))),
        row(t.priceTitle, [fill(t.priceNote, { n: data.models, d: date(data.pricesUpdated) })], button(t.updateNow, t.updateNow, () => change({ refresh: true }))),
        row(t.btnTitle, [t.btnNote]),
        ...buttonColumns(data)].filter(Boolean))
    }
    try {
      draw(await ask('settings'))
    } catch {
      view.replaceChildren(el('p', {}, t.settingsFailed))
    }
  }

  function addMenuButton() {
    const { list, like } = host.menu() ?? {}
    if (!like) return
    let made = document.querySelector('[data-twocmd-menu]')
    // A better place showed up (Codex's Home list after the rail): one 2Cmd entry, in the new place.
    if (made && !list.contains(made)) {
      (made.parentElement?.childElementCount === 1 ? made.parentElement : made).remove()
      made = null
    }
    if (made) {
      // The app may redraw its list around it: keep it right after its model.
      let node = made
      while (node.parentElement !== list) node = node.parentElement
      if (like.nextElementSibling !== node) like.after(node)
      return
    }
    // Same classes and look as the button before it; in a list, inside an item like its item.
    const model = like.tagName === 'BUTTON' ? like : like.querySelector('button')
    if (!model) return
    const copy = (from, to, names) => { for (const name of names) if (from.hasAttribute(name)) to.setAttribute(name, from.getAttribute(name)) }
    const item = el('button', { type: 'button', className: model.className, title: '2Cmd', 'aria-label': '2Cmd', 'data-twocmd-menu': '', onclick: () => (globalThis.twoCmdPage ?? openSettings)() }) // an app's own 2Cmd page (T3 Code), else the dialog
    copy(model, item, ['data-slot', 'data-color', 'data-variant', 'data-uniform', 'data-size', 'data-icon-size', 'data-sidebar'])
    const svg = model.querySelector(':scope > svg')
    const slot = model.querySelector('.icon-leading-slot') // Codex's list rows: an icon slot, then the name
    if (slot) {
      const icon = el('span', { className: slot.className })
      icon.innerHTML = ICON.replace('aria-hidden', 'class="icon-leading" aria-hidden')
      item.append(el('div', { className: slot.parentElement.className }, icon, el('span', { className: slot.nextElementSibling?.className ?? '' }, '2Cmd')))
    } else if (host.label || svg) {
      item.innerHTML = ICON.replace('aria-hidden', `class="${(svg ?? model.querySelector('svg'))?.getAttribute('class') ?? ''}" aria-hidden`)
      if (host.label) item.append(host.label)
    } else {
      const inner = el('span', { className: model.firstElementChild?.className ?? '' })
      inner.innerHTML = ICON
      item.append(inner)
    }
    if (model === like) return like.after(item)
    const wrap = el(like.tagName.toLowerCase(), { className: like.className })
    copy(like, wrap, ['data-sidebar', 'data-slot', 'role'])
    wrap.append(item)
    like.after(wrap)
  }

  // ---- Keeps up with Codex redrawing its page ----

  function scan() {
    for (const [root, panel] of panels) if (!root.isConnected) {
      panel.node.remove()
      panels.delete(root)
    }
    addMenuButton()
    if (!uiOn) {
      for (const [root, panel] of panels) { panel.node.remove(); panels.delete(root) }
      for (const box of document.querySelectorAll('[data-twocmd]')) box.removeAttribute('data-twocmd')
      return
    }
    for (const { box, root } of host.boxes()) {
      if (!visible(box)) continue
      place(root, box)
      arrange(box, root)
    }
  }
  let queued = false
  const later = () => {
    if (queued) return
    queued = true
    setTimeout(() => {
      queued = false
      try { scan() } catch { for (const box of document.querySelectorAll('[data-twocmd]')) box.removeAttribute('data-twocmd') }
    }, 100)
  }

  // Take the texts again and draw the panels anew: T3 Code sets its own language after it starts, and the settings
  // can choose another one.
  async function relang() {
    ({ t, pack } = await ask('start'))
    Object.assign(globalThis.twoCmd, { t, pack })
    for (const [root, panel] of panels) { panel.node.remove(); panels.delete(root) }
    later()
  }

  async function start() {
    const lang = document.documentElement.lang
    ;({ t, pack } = await ask('start'))
    globalThis.twoCmd = { ask, t, pack, showSettings, sync: () => { for (const panel of panels.values()) panel.sync().catch(() => {}) } } // for an app's own 2Cmd page
    document.head.append(el('style', {}, config.css))
    if (host.pageLanguage) {
      new MutationObserver(relang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
      if (document.documentElement.lang !== lang) relang()
    }
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: host.watch })
    addEventListener('resize', () => {
      for (const { box } of host.boxes()) unfit.delete(box)
      later()
    })
    setInterval(() => {
      if (document.visibilityState === 'visible') for (const panel of panels.values()) if (visible(panel.node) || !panel.node.firstChild) panel.sync().catch(() => {})
    }, 2000)
    later()
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => { start().catch(() => {}) }, { once: true })
  else start().catch(() => {})
}
