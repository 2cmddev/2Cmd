// Talks to a browser over its private debugging pipe (no port), and adds one script to the pages we allow.
const WORLD = '2cmd' // the page's own scripts cannot see what runs here
const CALL = 'twoCmdCall'

export function connect(input, output) {
  const waiting = new Map()
  const listeners = new Map()
  let chunks = []
  let next = 0
  for (const stream of [input, output]) stream.on('error', () => {}) // the app has quit
  output.on('data', (chunk) => {
    for (let end; (end = chunk.indexOf(0)) >= 0; chunk = chunk.subarray(end + 1)) {
      const message = JSON.parse(Buffer.concat([...chunks, chunk.subarray(0, end)]).toString('utf8'))
      chunks = []
      const request = waiting.get(message.id)
      if (request) {
        waiting.delete(message.id)
        clearTimeout(request.timer)
        if (message.error) request.reject(new Error(message.error.message))
        else request.resolve(message.result)
      } else if (message.method) for (const listener of listeners.get(message.method) ?? []) listener(message.params, message.sessionId)
    }
    if (chunk.length > 0) chunks.push(chunk)
  })
  return {
    on: (method, listener) => listeners.set(method, [...(listeners.get(method) ?? []), listener]),
    ask: (method, params = {}, sessionId = undefined, ms = 10000) => new Promise((resolve, reject) => {
      const id = ++next
      const timer = setTimeout(() => {
        waiting.delete(id)
        reject(new Error(`${method}: no answer`))
      }, ms)
      waiting.set(id, { resolve, reject, timer })
      input.write(`${JSON.stringify({ id, method, params, sessionId })}\0`)
    }),
  }
}

/** Runs `source` in every page `allow` accepts, now and later, and passes its requests to `answer`. */
export async function addScript({ ask, on }, { allow, source, answer }) {
  const pages = new Map() // target id -> session id

  const look = async ({ targetId, type, url }) => {
    if (type !== 'page') return
    if (!allow(url)) {
      const sessionId = pages.get(targetId)
      pages.delete(targetId)
      if (sessionId) await ask('Target.detachFromTarget', { sessionId })
      return
    }
    if (pages.has(targetId)) return
    pages.set(targetId, undefined)
    try {
      const { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true })
      pages.set(targetId, sessionId)
      await ask('Page.enable', {}, sessionId)
      await ask('Runtime.enable', {}, sessionId) // calls do not arrive without it; the console messages it also sends are dropped
      await ask('Runtime.addBinding', { name: CALL, executionContextName: WORLD }, sessionId)
      await ask('Page.addScriptToEvaluateOnNewDocument', { source, worldName: WORLD, runImmediately: true }, sessionId)
    } catch {
      pages.delete(targetId) // closed meanwhile
    }
  }
  const watch = ({ targetInfo }) => { look(targetInfo).catch(() => {}) }
  on('Target.targetCreated', watch)
  on('Target.targetInfoChanged', watch)
  on('Target.targetDestroyed', ({ targetId }) => pages.delete(targetId))
  on('Target.detachedFromTarget', ({ targetId, sessionId }) => {
    for (const [id, session] of pages) if (id === targetId || session === sessionId) pages.delete(id)
  })

  on('Runtime.bindingCalled', async ({ name, payload, executionContextId }, sessionId) => {
    if (name !== CALL || payload.length > 20000 || ![...pages.values()].includes(sessionId)) return
    let n
    let reply
    try {
      const message = JSON.parse(payload)
      n = message.n
      if (!Number.isSafeInteger(n)) return
      reply = { result: await answer(message.request) }
    } catch {
      reply = { error: true } // details could hold private paths
    }
    await ask('Runtime.evaluate', { expression: `globalThis.twoCmdReply?.(${n}, ${JSON.stringify(reply)})`, contextId: executionContextId }, sessionId).catch(() => {})
  })
  await ask('Target.setDiscoverTargets', { discover: true })
}
