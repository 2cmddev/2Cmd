// DeepSeek Harness host half: adds the rules to the next message, computes the stats and answers the panel.
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { boardHtml, buttonText, normalizeButtons } from './board.js'
import { readTasks, saveTask } from './ledger.js'
import { money, refreshWhenDue } from './market.js'
import { changeSettings, chosenLanguage, settingsFor } from './settings.js'
import { statsOf } from './stats.js'
import { readSettings } from './store.js'
import { checkUpdate, siteUrl } from './update.js'
import { addSystemVoice } from './voice.js'

const { strings: STRINGS, rules: RULES, skills: SKILLS } = JSON.parse(readFileSync(new URL('./bundle.json', import.meta.url), 'utf8'))
const { version: VERSION } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

export const name = '2cmd'
export const inject = ['agents', 'connection']
export const MODES = ['off', 'hindsight', 'reuse', 'pushback', 'scout', 'hifi']
const KIND = 'plugin:2cmd'
const OFF = 'TWOCMD MODE OFF\n\nFrom this message on, do not use any 2Cmd rules loaded earlier in this session.'

const COMMAND = `The 2Cmd plugin handles /2cmd. The only levels are ${MODES.join(', ')}.
If the user's message is just /2cmd, with or without a level, reply with one short line in the user's language: the level now in use, or the valid levels if theirs is not one of them. Do nothing else. Otherwise, ignore this note and answer the message.`
// The whole message must be the command, so a sentence that mentions it changes nothing.
const typedMode = ({ content }) => MODES.find(mode => new RegExp(`^\\s*/2cmd\\s+${mode}\\s*$`, 'i').test(content.map(block => block.text ?? '').join('')))

// A mode saved before the rename (lite, full, ultra) counts as none, so the session gets the default rules again.
const modeIn = event => (event?.type === 'user/message' && event.data.source.kind === KIND && MODES.includes(event.data.source.mode) ? event.data.source.mode : undefined)

/** The mode last sent to the model. It is saved in the session itself, so it survives restarts and forks. */
export const sentMode = session => modeIn(session.snapshotEvents().findLast(event => modeIn(event) !== undefined))

// Compaction can drop the rules from what the model sees.
const visibleMode = session => session.surface.nodes.map(seq => modeIn(session.eventAt(seq))).findLast(mode => mode !== undefined)

const message = (text, source) => ({ id: randomUUID(), role: 'user', content: [{ type: 'text', text }], source })
const rules = mode => message(mode === 'off' ? OFF : RULES[mode], { kind: KIND, form: 'instructions', mode })

const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })

// Browsers will not let another site send JSON unless this server allows it.
const isJson = request => request.headers.get('content-type')?.split(';', 1)[0].trim() === 'application/json'

export function apply(ctx) {
  const pending = new Map() // session id -> mode picked but not sent yet

  const currentMode = (session) => {
    const sent = sentMode(session)
    if (sent !== undefined) return sent
    // A new subagent starts in its parent's mode.
    const parent = session.header.origin === 'subagent' ? ctx.agents.get(session.header.parentSession)?.session : undefined
    return parent ? currentMode(parent) : 'reuse'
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
    const typed = prompts.map(typedMode).findLast(Boolean)
    if (typed) pick(session, typed)
    const mode = prompts.length > 0 ? pending.get(session.id) ?? current : current
    const added = []
    if (mode !== current || (mode !== 'off' && visibleMode(session) !== mode)) added.push(rules(mode))
    return added.length > 0 ? { ...decision, messages: [...decision.messages, ...added] } : decision
  })

  // Cleared only once saved, so a cancelled send keeps the choice and a newer choice is not lost.
  ctx.on('session/event', (session, event) => {
    if (event.type === 'turn/end' || event.type === 'session/title') record(session)
    if (event.type !== 'user/message') return
    if (modeIn(event) !== undefined && pending.get(session.id) === modeIn(event)) pending.delete(session.id)
  })

  const snapshot = (session) => {
    refreshWhenDue()
    const mode = currentMode(session)
    return {
      mode,
      pending: pending.get(session.id) ?? null,
      // What 启用 goes back to.
      resume: modeIn(session.snapshotEvents().findLast(event => ![undefined, 'off'].includes(modeIn(event)))) ?? (mode === 'off' ? 'reuse' : mode),
      stats: statsOf(session.ownEvents()),
      // The text each button puts in the message box.
      buttons: normalizeButtons(readSettings().buttons, 'dsh').map(button => ({ ...button, text: buttonText(button, 'dsh') })),
      money: money(),
    }
  }

  // DSH's voice plugin is optional, so this waits for it.
  ctx.inject(['speechToText'], addSystemVoice)

  // DSH command names cannot start with a digit but skill names can, so /2cmd is a skill. DSH loads its text with the
  // message, and only when the user types its name.
  ctx.inject(['skills'], ({ skills }) => {
    const add = (name, description, content) => skills.register({ name, description, content, source: 'bundled', invocation: { modelInvocable: false, userInvocable: true } })
    add('2cmd', `2Cmd mode: ${MODES.join(', ')}`, COMMAND)
    add('2cmd-review', '2Cmd review of this change', SKILLS.review)
    add('2cmd-audit', '2Cmd review of the whole project', SKILLS.audit)
  })

  // Use connection.fetch, not webServer: DSH 0.2.2-rc.5 lets webServer routes run without a login and ignores
  // `auth`. connection.fetch checks the request's origin and login, and only lets the owner through.
  ctx.connection.fetch.register({
    path: '/api/2cmd.strings',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async () => json({ ...STRINGS, chosen: chosenLanguage() }), // chosen: the language set in 2Cmd's settings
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

  // Check for updates, when the person asks; the page opens 2Cmd's site (url) for a newer version.
  ctx.connection.fetch.register({
    path: '/api/2cmd.update',
    methods: ['GET'],
    requestBody: 'buffered',
    fetch: async (request) => {
      const lang = new URL(request.url).searchParams.get('lang')
      return json({ ...(await checkUpdate(VERSION)), url: siteUrl(Object.hasOwn(STRINGS, lang) ? lang : 'en') })
    },
  })

  ctx.connection.fetch.register({
    path: '/api/2cmd.settings',
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      if (request.method !== 'POST') return json(settingsFor('dsh'))
      if (!isJson(request)) return json({}, 415)
      const changed = await changeSettings(await request.json().catch(() => undefined), 'dsh')
      return changed ? json(changed) : json({}, 400)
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
