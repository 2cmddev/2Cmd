(icon) => {
  // The 2Cmd row in WorkBuddy's left list; it opens the 2Cmd page (codex/app-page.js), which marks the row while open.
  if (window !== window.top || globalThis.twoCmdWorkBuddySidebar) return
  globalThis.twoCmdWorkBuddySidebar = true

  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'conversation-list-tab-button conversation-list-tab-button-box'
  button.setAttribute('role', 'tab')
  button.dataset.twocmdWorkbuddyNav = ''
  button.dataset.twocmdMenu = ''
  button.innerHTML = `${icon}<span>2Cmd</span>`
  button.addEventListener('click', () => globalThis.twoCmdPage?.())

  let frame
  function sync() {
    const tabs = document.querySelector('[data-view-id="sidebar"] .conversation-list-tabs')
    // Before Discover (WorkBuddy on Windows), else after the last entry button (WorkBuddy AI on macOS has no Discover).
    const discover = tabs?.querySelector(':scope > button.conversation-list-tab-button-more')
    const last = [...(tabs?.querySelectorAll(':scope > button:not([data-twocmd-menu])') ?? [])].at(-1)
    const anchor = discover ?? last
    // shortcut: anchors match WorkBuddy 5.11, the row goes away if the sidebar structure changes.
    if (!anchor) return button.remove()
    if (discover ? discover.previousElementSibling !== button : last.nextElementSibling !== button) {
      if (discover) discover.before(button)
      else last.after(button)
    }
    const order = getComputedStyle(anchor).order
    if (button.style.order !== order) button.style.order = order
    const selected = String(button.getAttribute('aria-pressed') === 'true')
    if (button.getAttribute('aria-selected') !== selected) button.setAttribute('aria-selected', selected)
  }

  new MutationObserver(() => {
    if (!frame) frame = requestAnimationFrame(() => { frame = undefined; sync() })
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] })
  sync()
}
