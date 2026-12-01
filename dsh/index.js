// DeepSeek Harness host half: adds the rules to the next message, computes the stats and answers the panel.
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { boardHtml, buttonText, normalizeButtons } from './board.js'
import { readTasks, saveTask } from './ledger.js'
import { CURRENCIES, chooseCurrency, chosenCurrency, money, prices, rates, refreshWhenDue } from './market.js'
import { statsOf } from './stats.js'
import { readSettings, saveSettings } from './store.js'
import { addSystemVoice } from './voice.js'

const { strings: STRINGS, rules: RULES, skills: SKILLS } = JSON.parse(readFileSync(new URL('./bundle.json', import.meta.url), 'utf8'))

export const name = '2cmd'
export const inject = ['agents', 'commands', 'connection']
export const MODES = ['off', 'lite', 'full', 'ultra']
const KIND = 'plugin:2cmd'
const OFF = 'TWOCMD MODE OFF\n\nFrom this message on, do not use any 2Cmd rules loaded earlier in this session.'

const modeIn = event => (event?.type === 'user/message' && event.data.source.kind === KIND ? event.data.source.mode : undefined)

/** The mode last sent to the model. It is saved in the session itself, so it survives restarts and forks. */
export const sentMode = session => modeIn(session.snapshotEvents().findLast(event => modeIn(event) !== undefined))

// Compaction can drop the rules from what the model sees.
const visibleMode = session => session.surface.nodes.map(seq => modeIn(session.eventAt(seq))).findLast(mode => mode !== undefined)

const message = (text, source) => ({ id: randomUUID(), role: 'user', content: [{ type: 'text', text }], source })
const rules = mode => message(mode === 'off' ? OFF : RULES[mode], { kind: KIND, form: 'instructions', mode })
const skill = id => message(SKILLS[id], { kind: KIND, form: 'instructions' })

const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

// Browsers will not let another site send JSON unless this server allows it.
const isJson = request => request.headers.get('content-type')?.split(';', 1)[0].trim() === 'application/json'

export function apply(ctx) {
  const pending = new Map() // session id -> mode picked but not sent yet
  const actions = new Map() // message id -> the skill it asks for

  const currentMode = (session) => {
    const sent = sentMode(session)
    if (sent !== undefined) return sent
    // A new subagent starts in its parent's mode.
    const parent = session.header.origin === 'subagent' ? ctx.agents.get(session.header.parentSession)?.session : undefined
    return parent ? currentMode(parent) : 'full'
  }

  const pick = (session, mode) => {
    if (mode === currentMode(session)) pending.delete(session.id)
    else pending.set(session.id, mode)
  }

  // A failed save must not break the chat.
  const record = (session) => {
    if (session.header.origin === 'subagent') return
    try {
      saveTask(session, statsOf(session.ownEvents()), currentMode(session))
    } catch (error) {
      console.warn(`2cmd: could not save the board: ${error.message}`)
    }
  }

  ctx.on('agent/pre-step', async ({ agent, messages, step, signal }, next) => {
    const decision = await next()
    if (decision.kind !== 'enter' || signal.aborted) return decision
    if (decision.messages.length === 0 && (step === 1 || messages.length > 0)) return decision
    const { session } = agent
    const current = currentMode(session)
    const prompts = messages.filter(entry => entry.source.kind === 'user')
    const mode = prompts.length > 0 ? pending.get(session.id) ?? current : current
    const added = []
    if (mode !== current || (mode !== 'off' && visibleMode(session) !== mode)) added.push(rules(mode))
    for (const { id } of prompts) if (actions.has(id)) added.push(skill(actions.get(id)))
    return added.length > 0 ? { ...decision, messages: [...decision.messages, ...added] } : decision
  })

  // Cleared only once saved, so a cancelled send keeps the choice and a newer choice is not lost.
  ctx.on('session/event', (session, event) => {
    if (event.type === 'turn/end' || event.type === 'session/title') record(session)
    if (event.type !== 'user/message') return
    actions.delete(event.data.id)
    if (modeIn(event) !== undefined && pending.get(session.id) === modeIn(event)) pending.delete(session.id)
  })

  const snapshot = (session) => {
    refreshWhenDue()
    const mode = currentMode(session)
    return {
      mode,
      pending: pending.get(session.id) ?? null,
      // What 启用 goes back to.
      resume: modeIn(session.snapshotEvents().findLast(event => ![undefined, 'off'].includes(modeIn(event)))) ?? (mode === 'off' ? 'full' : mode),
      stats: statsOf(session.ownEvents()),
      // The text each button puts in the message box.
      buttons: normalizeButtons(readSettings().buttons, 'dsh').map(button => ({ ...button, text: buttonText(button, 'dsh') })),
      money: money(),
    }
  }

  // DSH's voice plugin is optional, so this waits for it.
  ctx.inject(['speechToText'], addSystemVoice)

  // Like the panel, the command sends nothing to the model.
  // DSH command names must start with a letter, so they are twocmd here, not 2cmd.
  ctx.commands.register({
    name: 'twocmd',
    description: '2Cmd mode: off, lite, full or ultra',
    input: { hint: MODES.join(' | ') },
    handler: ({ agent, rawInput }) => {
      const mode = rawInput.trim().toLowerCase()
      const { session } = agent
      if (mode !== '' && !MODES.includes(mode)) return { kind: 'error', text: `/twocmd ${MODES.join(' | ')}` }
      if (mode !== '') pick(session, mode)
      const next = pending.get(session.id)
      return { kind: 'success', text: next ? `2Cmd: ${currentMode(session)} → ${next} (next message)` : `2Cmd: ${currentMode(session)}` }
    },
  })

  // The panel buttons put these in the message box; pressing Enter runs them. Any words after the command go with it.
  for (const id of Object.keys(SKILLS)) {
    ctx.commands.register({
      name: `twocmd-${id}`,
      description: id === 'review' ? '2Cmd review of this change' : '2Cmd review of the whole project',
      input: { hint: 'what to look at (optional)' },
      handler: ({ agent, rawInput }) => {
        const prompt = message(rawInput.trim() || `2Cmd: ${id}`, { kind: 'user' })
        actions.set(prompt.id, id)
        agent.followup(prompt)
        return { kind: 'success' }
      },
    })
  }

  // Use connection.fetch, not webServer: DSH 0.2.2-rc.5 lets webServer routes run without a login and ignores
  // `auth`. connection.fetch checks the request's origin and login, and only lets the owner through.
  ctx.connection.fetch.register({
    path: '/api/2cmd.strings',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async () => json(STRINGS),
  })

  ctx.connection.fetch.register({
    path: '/api/2cmd.board',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async (request) => {
      const query = new URL(request.url).searchParams
      // Sessions from before the plugin was installed are added when their board is opened.
      const agent = ctx.agents.get(query.get('session'))
      if (agent) record(agent.session)
      const lang = Object.hasOwn(STRINGS, query.get('lang')) ? query.get('lang') : 'en'
      const { currency, rate } = money()
      const tasks = readTasks().map(task => ({ ...task, cost: typeof task.cost === 'number' ? task.cost * rate : null }))
      return json({ html: boardHtml(tasks, Date.now(), { lang, t: STRINGS[lang] }, currency === 'USD' ? undefined : currency) })
    },
  })

  ctx.connection.fetch.register({
    path: '/api/2cmd.settings',
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      let failed = false
      if (request.method === 'POST') {
        if (!isJson(request)) return json({}, 415)
        const body = await request.json().catch(() => undefined)
        if (Array.isArray(body?.buttons)) saveSettings({ buttons: normalizeButtons(body.buttons, 'dsh') })
        else if (CURRENCIES.includes(body?.currency)) {
          chooseCurrency(body.currency)
          if (body.currency !== 'USD') await rates.refresh()
        } else if (body?.refresh === true) {
          const updates = [prices.refresh(true)]
          if (chosenCurrency() !== 'USD') updates.push(rates.refresh(true))
          failed = (await Promise.all(updates)).includes(false)
        } else return json({}, 400)
      }
      const { data, updated } = prices.current()
      return json({
        currency: chosenCurrency(),
        currencies: CURRENCIES,
        buttons: normalizeButtons(readSettings().buttons, 'dsh'),
        shown: money().currency,
        ratesUpdated: rates.current()?.updated ?? null,
        models: Object.keys(data).length,
        pricesUpdated: updated,
        failed,
      })
    },
  })

  ctx.connection.fetch.register({
    path: '/api/2cmd.session',
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      const write = request.method === 'POST'
      if (write && !isJson(request)) return json({}, 415)
      const body = write ? await request.json().catch(() => undefined) : { session: new URL(request.url).searchParams.get('session') }
      const agent = typeof body?.session === 'string' ? ctx.agents.get(body.session) : undefined
      if (!agent) return json({}, 404)
      const { session } = agent
      if (write) {
        if (MODES.includes(body.mode)) pick(session, body.mode)
        else return json({}, 400)
      }
      return json(snapshot(session))
    },
  })
}
