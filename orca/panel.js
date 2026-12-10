'use strict'
// The panel: picks an agent of the focused workspace and asks the worker to type 2Cmd commands into its terminal.
;(async () => {
  const MODES = ['off', 'hindsight', 'reuse', 'pushback', 'scout', 'hifi']
  const ACTIONS = [['fix', 'reviewFix', 'tipFix'], ['commit', 'reviewCommit', 'tipCommit'], ['push', 'reviewPush', 'tipPush']]
  // How each agent names the plugin's commands (as in hooks/band/buttons.ts); any other agent takes the plain form.
  const COMMANDS = {
    claude: { mode: m => `/2cmd ${m}`, review: k => `/2cmd:2cmd-review ${k}` },
    copilot: { mode: m => `/2cmd:2cmd ${m}`, review: k => `/2cmd:2cmd-review ${k}` },
    codex: { mode: m => `$2cmd:2cmd ${m}`, review: k => `$2cmd:2cmd-review ${k}` },
  }
  const PLAIN = { mode: m => `/2cmd ${m}`, review: k => `/2cmd-review ${k}` }
  const NAMES = { claude: 'Claude Code', codex: 'Codex', copilot: 'Copilot CLI', gemini: 'Gemini CLI', opencode: 'OpenCode', cursor: 'Cursor', kimi: 'Kimi Code', zcode: 'ZCode', dsh: 'DeepSeek Harness', antigravity: 'Antigravity', codebuddy: 'CodeBuddy', qoder: 'Qoder' }

  const all = await (await fetch('strings.json')).json()
  const tag = (orca.locale || navigator.language || 'en').toLowerCase()
  const lang = /^zh-(tw|hk|mo|hant)/.test(tag) ? 'zh-Hant' : tag.startsWith('zh') ? 'zh-Hans' : tag.split('-')[0]
  const t = all[lang] || all.en
  const $ = id => document.getElementById(id)
  const button = (html, tip, onclick) => Object.assign(document.createElement('button'), { type: 'button', title: tip, innerHTML: html, onclick })
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)

  let agents = []
  let chosen = null // terminalId
  const agent = () => agents.find(a => a.terminalId === chosen)
  const nameOf = a => NAMES[a.agent] || a.title || a.agent || '?'
  const commands = a => COMMANDS[a.agent] || PLAIN
  // The mode last sent from this panel, per terminal; the agent itself does not report it.
  const modeKey = id => `mode:${id}`
  const remembered = id => { try { return localStorage.getItem(modeKey(id)) } catch { return null } }

  async function send(text, enter) {
    const a = agent()
    if (!a) return false
    try {
      const { accepted } = await orca.plugin.request('send', { terminalId: a.terminalId, text, enter }, { timeoutMs: 10000 })
      $('status').textContent = accepted ? (enter ? t.sent.replace('{agent}', nameOf(a)) : '') : t.failed
      return accepted
    } catch {
      $('status').textContent = t.failed
      return false
    }
  }

  $('agentLabel').textContent = t.agent
  $('currentLabel').textContent = t.current
  $('empty').textContent = t.noAgent
  $('agent').onchange = e => { chosen = e.target.value; draw() }
  const modeButtons = MODES.map(m => {
    const [label, tip] = m === 'off' ? [t.turnOff, t.tipOff] : [t[m], t['tip' + m[0].toUpperCase() + m.slice(1)]]
    const b = button(`${esc(label)}<small>${esc(tip)}</small>`, tip, async () => {
      if (await send(commands(agent()).mode(m), true)) { try { localStorage.setItem(modeKey(chosen), m) } catch {} draw() }
    })
    b.dataset.mode = m
    $('modes').append(b)
    return b
  })
  const actionButtons = ACTIONS.map(([kind, label, tip]) => {
    const b = button(esc(t[label]), t[tip], () => send(commands(agent()).review(kind) + ' ', false))
    $('actions').append(b)
    return b
  })

  function draw() {
    const live = agents.filter(a => a.terminalId)
    if (!live.some(a => a.terminalId === chosen)) chosen = live.length ? live.reduce((x, y) => (y.stateStartedAt > x.stateStartedAt ? y : x)).terminalId : null
    $('agent').replaceChildren(...live.map(a => Object.assign(document.createElement('option'), { value: a.terminalId, textContent: a.title && a.title !== nameOf(a) ? `${nameOf(a)} · ${a.title}` : nameOf(a), selected: a.terminalId === chosen })))
    $('pick').hidden = live.length < 2
    $('empty').hidden = live.length > 0
    const mode = chosen && remembered(chosen)
    for (const b of [...modeButtons, ...actionButtons]) b.disabled = !chosen
    for (const b of modeButtons) b.setAttribute('aria-pressed', String(b.dataset.mode === mode))
  }

  async function refresh() {
    try { agents = (await orca.host.call('agents.list')).agents } catch { agents = [] }
    draw()
  }
  orca.on('agent.status.changed', refresh)
  orca.on('workspace.changed', refresh)
  await refresh()
})()
