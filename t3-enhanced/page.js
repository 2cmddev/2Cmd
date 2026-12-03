(config) => {
  // The 2Cmd page in T3 Code's settings: a row in its section list, and in place of a section the tools and 2Cmd's
  // settings. It finds T3 Code's parts by their data-* attributes, and puts back everything it changed when it leaves.
  if (window !== window.top || location.protocol !== 't3code:' || globalThis.twoCmdT3) return
  globalThis.twoCmdT3 = true

  const LOGO = config.logo.replace(/ width="\d+" height="\d+"/, ' width="16" height="16" class="size-4 shrink-0" aria-hidden="true"')
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  const el = (tagName, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tagName), props)
    node.append(...children.filter(Boolean))
    return node
  }
  // codex/page.js runs first in the same world and answers through the launcher.
  const ask = (op, more) => (globalThis.twoCmd ? globalThis.twoCmd.ask(op, more) : Promise.reject(new Error('2cmd')))

  // ---- T3 Code's parts ----
  const region = () => document.querySelector('[data-workspace-area=settings]')
  const sections = () => [...document.querySelectorAll('button[data-settings-section]')]
  // T3 Code's own classes for its settings page, so the 2Cmd page looks like its other sections.
  const CLS = {
    scroll: 'topbar-scroll-fade scrollbar-gutter-both flex-1 overflow-y-auto',
    inner: 'mx-auto flex w-full flex-col px-5 pt-6 pb-12 sm:px-6 max-w-4xl gap-8',
    head: 'flex min-h-7 flex-wrap items-start justify-between gap-x-4 gap-y-1 px-3 sm:px-4',
    h2: 'flex min-h-7 items-center gap-2 text-base font-semibold text-foreground',
    card: 'relative overflow-visible text-foreground rounded-xl border border-border/60 bg-card/40 shadow-xs/5 *:not-first:border-t *:not-first:border-border/50',
    note: 'max-w-2xl text-pretty text-xs leading-normal text-muted-foreground px-3 sm:px-4',
  }

  let shown = null // { body, crumb, text, reset, dimmed } while the 2Cmd page is in place of a section
  const t = { tools: 'Tools', settings: 'Settings', install: 'Install plugin', hasIt: 'Installed', notFound: 'Not on this computer', installTip: '', sub: '', started: '', failed: '' }

  function tool(item, note) {
    let end
    if (item.installed) end = el('span', { className: 'twocmd-state ok', textContent: t.hasIt })
    else if (!item.found) end = el('span', { className: 'twocmd-state', textContent: t.notFound })
    else {
      end = el('button', { type: 'button', className: 'twocmd-install', textContent: t.install, title: t.installTip })
      end.onclick = async () => {
        end.disabled = true
        const answer = await ask('install', { tool: item.id }).catch(() => undefined)
        note.textContent = answer?.ok ? t.started : t.failed
        end.disabled = false
      }
    }
    const icon = el('span', { className: 'twocmd-icon' }) // the app's own mark, no tile
    if (item.icon?.startsWith('<svg')) icon.innerHTML = item.icon // from the launcher's own files
    else if (item.icon) icon.append(el('img', { src: item.icon, alt: '' }))
    return el('div', { className: `twocmd-tool${item.found || item.installed ? '' : ' absent'}` }, icon, el('span', { className: 'twocmd-name', textContent: item.name }), end)
  }

  async function show() {
    const area = region()
    const body = area?.querySelector(':scope > header + div')
    if (!body || shown) return
    const crumb = [...area.querySelectorAll('header nav li[aria-current=page]')].at(-1)
    const text = crumb && [...crumb.childNodes].find(node => node.nodeType === Node.TEXT_NODE)
    const reset = area.querySelector('header .ms-auto > button:not(:last-child)') // "Restore defaults" is about T3 Code's own settings
    const dimmed = sections().filter(button => button.dataset.active === 'true')
    shown = { body, text, old: text?.data, reset, dimmed }

    const list = el('div', { className: CLS.card })
    const note = el('p', { className: CLS.note, role: 'status' })
    const settings = el('div', { className: 'twocmd twocmd-settings' })
    const intro = el('p', { className: CLS.note })
    const section = (title, ...children) => el('section', { className: 'space-y-2.5' }, el('div', { className: CLS.head }, el('h2', { className: CLS.h2, textContent: title })), ...children)
    const page = el('div', { className: `${CLS.scroll} twocmd-t3page` },
      el('div', { className: CLS.inner }, section('', intro, list, note), section('', el('div', { className: CLS.card }, settings))))
    shown.page = page
    body.style.display = 'none'
    body.after(page)
    if (reset) reset.style.visibility = 'hidden'
    for (const button of dimmed) button.dataset.active = 'false'
    place()

    // The texts and tools come from the launcher; the settings are codex/page.js's own.
    try {
      const { tools, t: texts } = await ask('tools')
      Object.assign(t, texts)
      if (shown?.page !== page) return
      page.querySelectorAll('h2')[0].textContent = t.tools
      page.querySelectorAll('h2')[1].textContent = t.settings
      intro.textContent = t.sub
      list.replaceChildren(...tools.map(item => tool(item, note)))
    } catch {}
    if (shown?.page === page && globalThis.twoCmd) globalThis.twoCmd.showSettings(settings)
  }

  function hide() {
    if (!shown) return
    const { body, page, text, old, reset, dimmed } = shown
    shown = null
    page.remove()
    body.style.display = ''
    if (text) text.data = old
    if (reset) reset.style.visibility = ''
    for (const button of dimmed) if (button.isConnected && button.dataset.active === 'false') button.dataset.active = 'true'
    place()
  }

  // Opens T3 Code's settings, then the 2Cmd page: for the 2Cmd button by the Usage icon.
  globalThis.twoCmdPage = async () => {
    if (!region()) {
      document.querySelector('[data-app-sidebar] svg.lucide-settings')?.closest('button')?.click()
      for (let i = 0; i < 20 && !region(); i++) await wait(100)
    }
    show()
  }

  // Any section of T3 Code's own leaves the 2Cmd page, before T3 Code shows that section.
  document.addEventListener('click', (event) => { if (shown && event.target.closest?.('button[data-settings-section]')) hide() }, true)

  // ---- The row under T3 Code's last agent section, styled like its own rows ----
  function place() {
    if (shown && !shown.page.isConnected) { shown.body.style.display = ''; shown = null } // the settings closed
    const all = sections()
    const model = all.find(button => button.dataset.settingsSection === '/settings/scheduled-tasks') ?? all.at(-1)
    const item = model?.closest('li')
    if (!item) return
    let row = document.getElementById('twocmd-settings-row')
    if (!row) {
      row = el('li', { id: 'twocmd-settings-row', className: item.className })
      for (const name of ['data-sidebar', 'data-slot']) if (item.hasAttribute(name)) row.setAttribute(name, item.getAttribute(name))
      const button = el('button', { type: 'button', className: model.className, onclick: show })
      for (const name of ['data-sidebar', 'data-size', 'data-slot']) if (model.hasAttribute(name)) button.setAttribute(name, model.getAttribute(name))
      button.innerHTML = `${LOGO}<span>2Cmd</span>`
      row.append(button)
    }
    if (item.nextElementSibling !== row) item.after(row)
    const button = row.firstElementChild
    const active = shown ? 'true' : 'false'
    if (button.dataset.active !== active) button.dataset.active = active
    if (shown) {
      if (shown.text && shown.text.data !== '2Cmd') shown.text.data = '2Cmd'
      for (const other of all) if (other.dataset.active === 'true') { other.dataset.active = 'false'; if (!shown.dimmed.includes(other)) shown.dimmed.push(other) }
    }
  }

  let queued = false
  new MutationObserver(() => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => { queued = false; place() })
  }).observe(document.documentElement, { childList: true, subtree: true })
  place()
}
