(config) => {
  // The 2Cmd page in Codex and ZCode: the 2Cmd row in the sidebar (codex/page.js) opens 2Cmd's settings over the main
  // area, like the app's own pages. These apps run only their own agent, so there is no tools section as in the shell
  // apps (T3 Code, Orca). It finds the app's parts by their data-* attributes, and changes none of the app's own nodes.
  if (window !== window.top || globalThis.twoCmdAppPage) return
  const APPS = {
    codex: {
      // The open page's main area (Codex keeps other pages in the document, hidden).
      main: () => document.querySelector('[data-app-shell-active-page=true] main[data-app-shell-main-surface]'),
      on: 'twocmd-row-on',
      colors: { bg: 'var(--color-token-main-surface-primary)', fg: 'var(--color-text-primary)', sub: 'var(--color-text-secondary)' },
    },
    zcode: {
      // Its rounded frame when one shows, else the column beside the sidebar.
      main: () => document.querySelector('section[data-workspace-conversation-frame]') || document.querySelector('[data-workspace-sidebar-panel]')?.parentElement.querySelector(':scope > [data-panel]:not([data-workspace-sidebar-panel])'),
      on: 'bg-selected', // ZCode's own class for the open page's row
      colors: { bg: 'var(--color-background)', fg: 'var(--color-foreground)', sub: 'var(--color-foreground-subtle)', edge: '.5px solid var(--color-border)', radius: 'var(--radius-xl)' },
    },
    // Their 2Cmd row comes from antigravity/sidebar.js and workbuddy/sidebar.js; colours are read from the main area.
    // active: the app's own selected row, drawn like the rows around it while the 2Cmd page is open.
    antigravity: { main: () => document.querySelector('[data-sheet-inset]'), on: 'bg-sidebar-secondary', active: '[data-testid="sidebar-navigation-items"] .bg-sidebar-secondary:not([data-twocmd-menu])', like: '[data-testid="automations-button"]' },
    workbuddy: { main: () => document.querySelector('[data-view-id="main-content"]'), on: 'active', active: '[data-view-id="sidebar"] .conversation-list-tab-button.active:not([data-twocmd-menu])' },
  }
  const app = APPS[config.host]
  if (!app) return
  globalThis.twoCmdAppPage = true

  const LOGO = config.logo.trim().replace(/ width="\d+" height="\d+"/, ' width="20" height="20" aria-hidden="true"')
  const el = (tagName, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tagName), props)
    node.append(...children.filter(Boolean))
    return node
  }
  const row = () => document.querySelector('[data-twocmd-menu]')

  const settings = el('div', { className: 'twocmd twocmd-settings' })
  const page = el('div', { id: 'twocmd-apppage', hidden: true },
    el('div', { className: 'twocmd-ascroll' }, el('div', { className: 'twocmd-ainner' }, el('h1', { innerHTML: `${LOGO}<span>2Cmd</span>` }), settings)))
  // Without named colours: the first solid background behind the main area, and its text colour, read again on each
  // opening so a theme change is followed.
  const paint = () => {
    const main = app.main()
    let bg = 'Canvas'
    for (let node = main; node; node = node.parentElement) {
      const colour = getComputedStyle(node).backgroundColor
      if (!/^rgba\(.*,\s*0\)$|^transparent$/.test(colour)) { bg = colour; break }
    }
    const fg = main ? getComputedStyle(main).color : 'CanvasText'
    return { bg, fg, sub: `color-mix(in srgb, ${fg} 60%, transparent)` }
  }
  const colour = () => { for (const [name, value] of Object.entries(app.colors ?? paint())) page.style.setProperty(`--twocmd-${name}`, value) }

  const fit = () => {
    const box = app.main()?.getBoundingClientRect()
    if (box?.width) Object.assign(page.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` })
  }
  // The app's selected row takes the look of an unselected one beside it, and gets its own back when the page closes.
  const LOOK = ['background-color', 'font-weight', 'color', 'box-shadow']
  let dimmed = []
  const dim = () => {
    const rows = page.hidden || !app.active ? [] : [...document.querySelectorAll(app.active)]
    for (const node of dimmed) if (!rows.includes(node)) for (const name of LOOK) node.style.removeProperty(name)
    for (const node of rows) {
      const like = (app.like && document.querySelector(app.like)) || [...node.parentElement.children].find(other => other !== node && other.tagName === node.tagName && !other.matches(app.active) && !other.hasAttribute('data-twocmd-menu'))
      if (!like) continue
      const look = getComputedStyle(like)
      for (const name of LOOK) if (node.style.getPropertyValue(name) !== look.getPropertyValue(name)) node.style.setProperty(name, look.getPropertyValue(name), 'important')
    }
    dimmed = rows
  }
  const mark = () => {
    dim()
    const button = row()
    if (!button) return
    if (button.classList.contains(app.on) === page.hidden) button.classList.toggle(app.on, !page.hidden)
    if (button.getAttribute('aria-pressed') !== String(!page.hidden)) button.setAttribute('aria-pressed', String(!page.hidden))
  }
  function show() {
    if (!page.isConnected) document.body.append(page)
    page.hidden = false
    document.documentElement.dataset.twocmdPage = ''
    colour()
    fit()
    mark()
    if (globalThis.twoCmd) globalThis.twoCmd.showSettings(settings) // codex/page.js's own settings
  }
  function hide() {
    if (page.hidden) return
    page.hidden = true
    delete document.documentElement.dataset.twocmdPage
    mark()
  }

  // For the 2Cmd row: the page instead of the settings window.
  globalThis.twoCmdPage = show
  // Anything in the sidebar left of the page, or Escape, leaves it, as leaving the app's own pages does.
  document.addEventListener('click', (event) => {
    if (page.hidden || event.target.closest?.('[data-twocmd-menu], #twocmd-apppage')) return
    const left = app.main()?.getBoundingClientRect().left
    if (left !== undefined && event.clientX < left) hide()
  }, true)
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !page.hidden && !event.target.closest?.('select')) hide() }, true)
  addEventListener('resize', fit)
  let queued = false
  new MutationObserver(() => {
    if (queued || page.hidden) return
    queued = true
    requestAnimationFrame(() => { queued = false; fit(); mark() })
  }).observe(document.body, { childList: true, subtree: true })
}
