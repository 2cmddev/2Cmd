(config) => {
  // Runs apart from Orca's own scripts. It finds Orca's parts by their data-* attributes and icons, and changes nothing it does not recognise.
  if (window !== window.top || globalThis.twoCmdOrca) return
  globalThis.twoCmdOrca = true

  const ROW = 'twocmd-nav'
  const PAGE = 'twocmd-page'
  const LOGO = '<svg viewBox="17 15 106 106" width="16" height="16" fill="none" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="size-4 shrink-0"><path stroke="currentColor" d="M26 52a21 21 0 0 1 42 0c0 11-6 19-14 26L26 104h40"/><path stroke="#FF4F5E" d="M90 46l24 24-24 24"/></svg>'
  const ACTIVE = ['bg-worktree-sidebar-accent', 'text-worktree-sidebar-accent-foreground'] // Orca's own classes for the open page's row
  const tag = (document.documentElement.lang || navigator.language || 'en').toLowerCase()
  const lang = /^zh-(tw|hk|mo|hant)/.test(tag) ? 'zh-Hant' : tag.startsWith('zh') ? 'zh-Hans' : tag.split('-')[0]
  const t = config.strings[lang] || config.strings.en
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  const el = (tagName, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tagName), props)
    node.append(...children.filter(Boolean))
    return node
  }

  // codex/page.js runs first in the same world and answers through the launcher.
  const ask = (op, more) => (globalThis.twoCmd ? globalThis.twoCmd.ask(op, more) : Promise.reject(new Error('2cmd')))

  // ---- Orca's parts ----
  const nav = () => document.querySelector('[data-contextual-tour-target="sidebar-navigation"]')
  // The left column: the sidebar, which the page sits beside.
  const column = () => nav()?.closest('.shrink-0.flex-col') || null
  const panelTab = () => document.querySelector('[data-activity-plugin-key$=".2cmd"]')
  const WORKSPACE = '[role="option"][data-worktree-row-key]'
  let lastWorkspace = null
  const workspace = () => document.querySelector(`${WORKSPACE}[data-worktree-row-key="${CSS.escape(lastWorkspace ?? '')}"]`) || document.querySelector(WORKSPACE)

  // Back to the last workspace, unfolding Projects if needed. The right sidebar, and Orca's highlight on a page row, follow it.
  async function showWorkspace() {
    if (!workspace()) {
      document.querySelector('[data-sidebar-section-fold="projects"][aria-expanded="false"]')?.click()
      for (let i = 0; i < 10 && !workspace(); i++) await wait(100)
    }
    const card = workspace()
    ;(card?.querySelector('[data-worktree-card-surface]') || card)?.click()
    return !!card
  }
  async function openPanel() {
    hidePage()
    if (!panelTab()) {
      await showWorkspace()
      for (let i = 0; i < 30 && !panelTab(); i++) await wait(100)
    }
    panelTab()?.click()
  }

  // ---- The 2Cmd page: over the middle and the right, like Orca's Tasks and Automations ----
  const style = el('style', { textContent: `
#${PAGE} { position: fixed; z-index: 30; display: flex; flex-direction: column; background: var(--background); color: var(--foreground); font-family: var(--font-sans); border-left: 1px solid var(--border); overflow: auto; }
#${PAGE}[hidden] { display: none; }
#${PAGE} header { display: flex; align-items: center; gap: 8px; height: 52px; padding: 0 20px; border-bottom: 1px solid var(--border); -webkit-app-region: drag; flex: none; }
#${PAGE} header b { font-size: 15px; }
#${PAGE} header button { -webkit-app-region: no-drag; }
#${PAGE} nav { display: flex; gap: 16px; padding: 0 20px; border-bottom: 1px solid var(--border); flex: none; }
#${PAGE} nav button { -webkit-app-region: no-drag; font: inherit; font-size: 13px; padding: 10px 0 8px; border: 0; border-bottom: 2px solid transparent; background: none; color: var(--muted-foreground); cursor: pointer; }
#${PAGE} nav button[aria-selected=true] { color: var(--foreground); border-bottom-color: var(--foreground); font-weight: 500; }
#${PAGE} main { width: min(880px, 100%); margin: 0 auto; padding: 20px 20px 40px; box-sizing: border-box; }
#${PAGE} main[hidden] { display: none; }
#${PAGE} main.wide { width: 100%; flex: 1; padding: 0; display: flex; }
#${PAGE} iframe { flex: 1; border: 0; width: 100%; }
#${PAGE} .twocmd-settings { width: auto; max-height: none; margin: 0; padding: 0; border: 0; border-radius: 0; overflow: visible; }
#${PAGE} p.sub { margin: 0 0 16px; color: var(--muted-foreground); font-size: 12.5px; line-height: 1.5; }
#${PAGE} .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 10px; }
#${PAGE} .card { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--card); }
#${PAGE} .card.absent { opacity: .55; }
#${PAGE} .icon { width: 28px; height: 28px; border-radius: 7px; background: #1f1d1b; display: grid; place-items: center; flex: none; }
#${PAGE} .icon img { width: 18px; height: 18px; }
#${PAGE} .name { flex: 1; min-width: 0; font-size: 13px; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#${PAGE} .state { font-size: 12px; color: var(--muted-foreground); white-space: nowrap; }
#${PAGE} .state.ok { color: var(--foreground); }
#${PAGE} button.primary, #${PAGE} button.plain { font: inherit; font-size: 12px; border-radius: 7px; padding: 5px 10px; cursor: pointer; white-space: nowrap; }
#${PAGE} button.primary { background: var(--primary); color: var(--primary-foreground); border: 1px solid var(--primary); }
#${PAGE} button.plain { background: transparent; color: var(--foreground); border: 1px solid var(--border); }
#${PAGE} button.plain:hover { background: var(--accent); }
#${PAGE} .note { margin: 14px 0 0; min-height: 1.4em; font-size: 12.5px; color: var(--muted-foreground); }
` })
  const note = el('p', { className: 'note', role: 'status' })
  const grid = el('div', { className: 'grid' })
  const board = el('iframe', { title: '2Cmd', sandbox: 'allow-scripts' })
  const settings = el('div', { className: 'twocmd twocmd-settings' })
  const views = {
    tools: el('main', {}, el('p', { className: 'sub', textContent: t.pageSub }), grid, note),
    board: el('main', { className: 'wide' }, board),
    settings: el('main', {}, settings),
  }
  const tabs = el('nav', { role: 'tablist' })
  let view = 'tools'
  async function show(name) {
    view = name
    for (const tab of tabs.children) tab.setAttribute('aria-selected', String(tab.dataset.view === name))
    for (const [key, node] of Object.entries(views)) node.hidden = key !== name
    if (name === 'tools') drawTools()
    if (name === 'board') {
      // Starts in Orca's theme; the board's own button still switches it, for this visit (it may not keep it here).
      const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
      board.srcdoc = ((await ask('board', { inline: true }).catch(() => null))?.html ?? '').replace("var saved = 'dark'", `var saved = '${theme}'`)
    }
    if (name === 'settings' && globalThis.twoCmd) globalThis.twoCmd.showSettings(settings)
  }
  const page = el('div', { id: PAGE, hidden: true },
    el('header', {}, el('span', { innerHTML: LOGO }), el('b', { textContent: config.title }), el('span', { style: 'flex:1' }),
      el('button', { type: 'button', className: 'plain', textContent: t.openPanel, onclick: openPanel })),
    tabs, ...Object.values(views))

  async function drawTools() {
    let tools = []
    try { tools = await ask('tools') } catch {}
    grid.replaceChildren(...tools.map((tool) => {
      let end
      if (tool.installed) end = el('span', { className: 'state ok', textContent: `✓ ${t.hasIt}` })
      else if (!tool.found) end = el('span', { className: 'state', textContent: t.notFound })
      else end = el('button', { type: 'button', className: 'primary', textContent: t.install, title: t.installTip, onclick: () => install(tool) })
      const icon = el('span', { className: 'icon' }, tool.icon && el('img', { src: tool.icon, alt: '' }))
      return el('div', { className: tool.found || tool.installed ? 'card' : 'card absent' }, icon, el('span', { className: 'name', textContent: tool.name }), end)
    }))
  }
  async function install(tool) {
    // The CLI opens the terminal in the active workspace, so one has to be showing.
    if (!panelTab() && !(await showWorkspace())) { note.textContent = t.noWorkspace; return }
    let answer
    try { answer = await ask('install', { id: tool.id }) } catch {}
    if (answer?.ok) { hidePage(); return }
    note.textContent = t.noWorkspace
  }

  const fit = () => {
    const side = column()?.getBoundingClientRect()
    if (!side) return
    Object.assign(page.style, { left: `${side.right}px`, top: `${side.top}px`, height: `${side.height}px`, right: '0px' })
  }
  function showPage() {
    note.textContent = ''
    // The tab names come from codex/page.js, once it has started.
    const names = { tools: t.tools, board: globalThis.twoCmd?.t.board, settings: t.settings }
    tabs.replaceChildren(...Object.entries(names).map(([key, name]) => {
      const tab = el('button', { type: 'button', textContent: name ?? key, onclick: () => show(key) })
      tab.setAttribute('role', 'tab')
      tab.dataset.view = key
      return tab
    }))
    page.hidden = false
    fit()
    place()
    show(view)
  }
  function hidePage() {
    if (page.hidden) return
    page.hidden = true
    place()
  }
  // Any other choice in the sidebar, or Escape, leaves the page, as leaving Orca's own pages does.
  document.addEventListener('click', (event) => {
    if (page.hidden || !column()?.contains(event.target) || event.target.closest(`#${ROW}`)) return
    hidePage()
  }, true)
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !page.hidden) hidePage() }, true)
  addEventListener('resize', fit)

  // ---- The row under Automations, styled like Orca's own rows ----
  async function onRow() {
    // From another page, go to a workspace first so Orca drops that page's highlight.
    if (!panelTab()) await showWorkspace()
    showPage()
  }
  function place() {
    const list = nav()
    if (!list) return
    if (!style.isConnected) document.head.append(style)
    if (!page.isConnected) document.body.append(page)
    const current = document.querySelector(`${WORKSPACE}[aria-current="page"]`)
    if (current) lastWorkspace = current.dataset.worktreeRowKey
    const automations = list.querySelector('svg.lucide-calendar-clock')?.closest('button')
    const model = automations || [...list.querySelectorAll('button')].at(-1)
    let row = document.getElementById(ROW)
    if (!row) {
      row = el('button', { id: ROW, type: 'button', innerHTML: `${LOGO}<span class="flex-1">${config.title}</span>`, onclick: onRow })
      row.setAttribute('aria-label', config.title)
    }
    if (model) {
      const base = model.className.split(/\s+/).filter(c => !ACTIVE.includes(c) && !c.startsWith('text-worktree-sidebar-foreground') && !c.startsWith('hover:'))
      const state = page.hidden ? ['text-worktree-sidebar-foreground/60', 'hover:bg-worktree-sidebar-foreground/8'] : ACTIVE
      const name = [...base, ...state].join(' ')
      if (row.className !== name) row.className = name
    }
    if (page.hidden) row.removeAttribute('aria-current')
    else row.setAttribute('aria-current', 'page')
    const after = automations && (automations.parentElement === list ? automations : automations.closest('[data-contextual-tour-target="sidebar-navigation"] > *'))
    if (after) { if (after.nextElementSibling !== row) after.after(row) } else if (row.parentElement !== list) list.append(row)
    if (!page.hidden) fit()
  }

  let queued = false
  new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; place() })
  }).observe(document.documentElement, { childList: true, subtree: true })
  place()
}
