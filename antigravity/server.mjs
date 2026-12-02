// 2Cmd's side panel for the Antigravity App: a small MCP server (stdio) that serves the panel page and answers it.
// Started by Antigravity from mcp_config.json at the plugin root. Its tools are for the panel, not the model.
import { appendFileSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { eventsOf, recordPath } from './stats.mjs'

const data = join(homedir(), '.gemini', '2cmd') // the same folder the hooks use
process.env.TWOCMD_DATA = data // before the shared modules load
const { createAnswer } = await import('../codex/answer.mjs')

const WAITING = {
  en: 'Send a message in a conversation to start',
  'zh-Hans': '在对话里发一条消息后显示',
  'zh-Hant': '在對話裡傳送一則訊息後顯示',
  ja: '会話でメッセージを送ると表示されます',
  ko: '대화에서 메시지를 보내면 표시됩니다',
  es: 'Envía un mensaje en una conversación para empezar',
  fr: 'Envoyez un message dans une conversation pour commencer',
  de: 'Senden Sie eine Nachricht in einem Gespräch',
  pt: 'Envie uma mensagem numa conversa para começar',
  ru: 'Отправьте сообщение в разговоре',
  vi: 'Hãy gửi một tin nhắn trong cuộc trò chuyện',
}
const ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/
const answer = createAnswer({ host: 'antigravity', app: 'Antigravity', waiting: WAITING, idPattern: ID, eventsOf: id => eventsOf(recordPath(id)) })

// The conversation the panel is about. Antigravity's docs do not say whether a call names it, so a few likely
// fields are tried first, then the conversation the hooks last saw a message in.
const NAMES = ['conversationId', 'conversation_id', 'threadId', 'thread_id', 'cascadeId', 'trajectoryId']
function conversationOf(meta) {
  for (const value of [meta, ...Object.values(meta ?? {})]) {
    for (const name of NAMES) if (typeof value?.[name] === 'string' && ID.test(value[name])) return { id: value[name], latest: false }
  }
  let best
  try {
    for (const name of readdirSync(join(data, 'seen'))) {
      if (!ID.test(name)) continue
      const time = statSync(join(data, 'seen', name)).mtimeMs
      if (!best || time > best.time) best = { name, time }
    }
  } catch { /* no message yet */ }
  return best ? { id: best.name, latest: true } : undefined
}

// Field names only (never values), so the first real call shows what Antigravity sends.
let noted = false
function note(meta) {
  if (noted) return
  noted = true
  try {
    const names = Object.fromEntries(Object.entries(meta ?? {}).map(([key, value]) => [key, value && typeof value === 'object' ? Object.keys(value) : typeof value]))
    mkdirSync(data, { recursive: true, mode: 0o700 })
    writeFileSync(join(data, 'panel-fields.json'), JSON.stringify(names), { mode: 0o600 })
  } catch { /* only for checking */ }
}

const URI = 'ui://2cmd/panel.html'
const page = () => readFileSync(new URL('./panel.html', import.meta.url), 'utf8')
  .replace('/*CSS*/', readFileSync(new URL('../codex/panel.css', import.meta.url), 'utf8'))
const hints = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false }
const TOOLS = [
  {
    // Visible to the model as well: Antigravity's side-pane menu does not list an app-only tool.
    name: 'panel', title: '2Cmd', description: 'Opens the 2Cmd panel in the side pane. Call it only when the user asks to open or show the 2Cmd panel.',
    annotations: { ...hints, readOnlyHint: true }, inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    _meta: { ui: { resourceUri: URI }, 'com.google.antigravity/ui': { entrypoints: [{ type: 'aux_pane', title: '2Cmd' }] } },
  },
  {
    name: 'answer', title: '2Cmd panel', description: 'Internal to the 2Cmd side panel; do not call it.',
    annotations: hints, _meta: { ui: { visibility: ['app'] } },
    inputSchema: { type: 'object', properties: { request: { type: 'object' } }, required: ['request'], additionalProperties: false },
  },
]

async function call(name, args, meta) {
  if (name === 'panel') return { content: [{ type: 'text', text: '2Cmd panel opened.' }] }
  const request = args?.request
  if (!request || typeof request !== 'object' || Array.isArray(request)) throw new RpcError(-32602, 'Bad request')
  note(meta)
  const which = ['state', 'mode', 'copy'].includes(request.op) ? conversationOf(meta) : undefined
  if (['state', 'mode', 'copy'].includes(request.op) && !which) return { content: [{ type: 'text', text: 'none' }], structuredContent: { none: true } }
  const result = await answer({ ...request, id: which?.id }, {})
  const reply = { result, latest: which?.latest ?? false }
  return { content: [{ type: 'text', text: 'ok' }], structuredContent: reply }
}

class RpcError extends Error { constructor(code, message) { super(message); this.code = code } }
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']

async function handle(method, params = {}) {
  // server/discover is the newer way to ask the same thing before initialize.
  if (method === 'initialize' || method === 'server/discover') {
    const ui = params.capabilities?.extensions?.['io.modelcontextprotocol/ui']
    log(`client ${params.protocolVersion ?? '-'} capabilities: ${Object.keys(params.capabilities ?? {}).join(',') || '-'}; extensions: ${Object.keys(params.capabilities?.extensions ?? {}).join(',') || '-'}; ui mimeTypes: ${(ui?.mimeTypes ?? []).join(',') || '-'}`)
    return { protocolVersion: VERSIONS.includes(params.protocolVersion) ? params.protocolVersion : VERSIONS[0],
      // The MCP Apps extension, declared as the spec's capability negotiation describes.
      capabilities: { tools: {}, resources: {}, extensions: { 'io.modelcontextprotocol/ui': { mimeTypes: ['text/html;profile=mcp-app'] } } },
      serverInfo: { name: '2cmd', title: '2Cmd', version: '0.0.1' } }
  }
  if (method === 'ping') return {}
  if (method === 'tools/list') return { tools: TOOLS }
  if (method === 'resources/list') return { resources: [{ uri: URI, name: '2Cmd panel', mimeType: 'text/html;profile=mcp-app' }] }
  if (method === 'resources/templates/list') return { resourceTemplates: [] }
  if (method === 'resources/read') {
    if (params.uri !== URI) throw new RpcError(-32002, 'Resource not found')
    return { contents: [{ uri: URI, mimeType: 'text/html;profile=mcp-app', text: page(), _meta: { ui: { csp: { connectDomains: [], resourceDomains: [] }, prefersBorder: false } } }] }
  }
  if (method === 'tools/call') {
    if (!TOOLS.some(tool => tool.name === params.name)) throw new RpcError(-32602, 'Unknown tool')
    try {
      return await call(params.name, params.arguments, params._meta)
    } catch (error) {
      if (error instanceof RpcError) throw error
      return { isError: true, content: [{ type: 'text', text: '2Cmd could not do that.' }] } // details could hold private paths
    }
  }
  throw new RpcError(-32601, 'Method not found')
}

// shortcut: a log of request names, kept while the panel is checked in the real app; remove once it works there.
let logged = 0
function log(text) {
  if (logged++ > 200) return
  try {
    mkdirSync(data, { recursive: true, mode: 0o700 })
    appendFileSync(join(data, 'panel-log.txt'), `${new Date().toISOString()} ${text}\n`, { mode: 0o600 })
  } catch { /* only for checking */ }
}
log('server started')

const send = message => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
createInterface({ input: process.stdin }).on('line', async (line) => {
  if (line.trim() === '') return
  let request
  try { request = JSON.parse(line) } catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }) }
  log(`${String(request?.method).slice(0, 60)}${request?.params?.name ? ` ${String(request.params.name).slice(0, 30)}` : ''}${request?.params?.arguments?.request?.op ? ` ${String(request.params.arguments.request.op).slice(0, 20)}` : ''}`)
  if (request?.id === undefined || typeof request.method !== 'string') return // a notification or a reply
  try {
    send({ id: request.id, result: await handle(request.method, request.params) })
  } catch (error) {
    log(`error ${error instanceof RpcError ? error.code : error?.name}`)
    send({ id: request.id, error: { code: error instanceof RpcError ? error.code : -32603, message: error instanceof RpcError ? error.message : 'Internal error' } })
  }
})
