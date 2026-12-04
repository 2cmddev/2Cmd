(logo) => {
  // The 2Cmd row in Antigravity's left list, right under Customizations (Windows) or Plugins (macOS). It opens the 2Cmd
  // page (codex/app-page.js), which marks the row while open. The plugin's own 2Cmd entry is hidden, so there is one.
  if (window !== window.top || globalThis.twoCmdAntigravitySidebar) return
  globalThis.twoCmdAntigravitySidebar = true

  const workspace = '/view/mcp-app%2F2cmd_panel%2Fworkspace'
  let entry, concealed, display, priority, frame

  function conceal(element) {
    if (element === concealed) return
    if (concealed) concealed.style.setProperty('display', display, priority)
    concealed = element
    if (element) {
      display = element.style.getPropertyValue('display')
      priority = element.style.getPropertyPriority('display')
      element.style.setProperty('display', 'none', 'important')
    }
  }

  // Drawn like the row it follows, without that row's selected background, with 2Cmd's icon and name.
  function make(model) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = model.className.split(/\s+/).filter(name => !/^(bg-sidebar-secondary|bg-background|bg-transparent|shadow-sm|ring-1|ring-inset|ring-border)$/.test(name)).join(' ')
    button.innerHTML = model.innerHTML
    button.querySelector('kbd')?.remove()
    const icon = Object.assign(document.createElement('img'), { src: logo, alt: '', width: 16, height: 16 })
    const svg = button.querySelector('svg')
    const name = button.querySelector('.truncate')
    if (svg && name) {
      svg.replaceWith(icon)
      name.textContent = '2Cmd'
    } else button.replaceChildren(icon, '2Cmd') // not the usual icon and name: just 2Cmd's
    button.dataset.twocmdAntigravityNav = ''
    button.dataset.twocmdMenu = ''
    button.addEventListener('click', () => globalThis.twoCmdPage?.())
    return button
  }

  function sync() {
    const navigation = document.querySelector('[data-testid="sidebar-navigation-items"]')
    const link = navigation?.querySelector('a[href="/customizations"]')
    let anchor = link
    while (anchor && anchor.parentElement !== navigation) anchor = anchor.parentElement
    // shortcut: uses Antigravity 2.37's sidebar structure, the row goes away and the plugin's entry returns if it changes.
    if (!anchor) {
      entry?.remove()
      entry = undefined
      return conceal(undefined)
    }
    entry ??= make(link)
    if (anchor.nextElementSibling !== entry) anchor.after(entry)

    const section = navigation.closest('[role="navigation"]')?.querySelector('[data-testid="plugins-section"]')
    const item = section?.querySelector(`a[href="${workspace}"]`)?.closest('[data-testid="plugin-sidebar-sortable-item"]')
    if (!item || item.parentElement !== section) return conceal(undefined)
    const hasPeers = [...section.children].some(node => node !== item && !node.matches('[data-testid="plugins-section-header"]'))
    conceal(hasPeers ? item : section)
  }

  new MutationObserver(() => {
    if (!frame) frame = requestAnimationFrame(() => { frame = undefined; sync() })
  }).observe(document, { childList: true, subtree: true })
  sync()
}
