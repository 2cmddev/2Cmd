// Turns a Codex conversation record into the events dsh/stats.js understands. The record also holds the chat, so a
// line is only parsed when its first characters say it is a token count. Everything else gives up its time or model.
import { closeSync, fstatSync, openSync, readSync, realpathSync } from 'node:fs'
import { basename, join, sep } from 'node:path'
import { StringDecoder } from 'node:string_decoder'

const HEAD = /^\{"timestamp":"([^"]{10,40})",(?:"[a-z_]{1,30}":(?:\d+|null|"[^"\\]{0,80}"),)*?"type":"(?:(turn_context)"|event_msg","payload":\{"type":"(task_started|turn_started|token_count|task_complete|turn_complete|turn_aborted)")/
const CHUNK = 1 << 20

/** Only a record in Codex's own folders that belongs to this conversation. */
export function recordPath(file, id, codexHome) {
  if (typeof file !== 'string' || !basename(file).endsWith(`${id}.jsonl`)) return undefined
  try {
    const real = realpathSync(file)
    const home = realpathSync(codexHome)
    return ['sessions', 'archived_sessions'].some(dir => real.startsWith(join(home, dir) + sep)) ? real : undefined
  } catch {
    return undefined // no record yet
  }
}

const count = value => (Number.isSafeInteger(value) && value >= 0 ? value : 0)

export function createReader() {
  const events = []
  let turn = 0
  let open = false
  let model = ''
  let lastTotal

  const line = (text) => {
    const head = HEAD.exec(text.slice(0, 400))
    if (!head) return
    const time = Date.parse(head[1])
    if (Number.isNaN(time)) return
    if (head[2]) {
      model = /"model":"([^"\\]{1,100})"/.exec(text)?.[1] ?? model
      return
    }
    if (head[3].endsWith('started')) {
      events.push({ type: 'turn/start', time, data: { turn: ++turn } })
      open = true
    } else if (head[3] !== 'token_count') {
      if (open) events.push({ type: 'turn/end', time, data: { turn } })
      open = false
    } else {
      let info
      try { info = JSON.parse(text).payload.info } catch { return }
      const total = info?.total_token_usage?.total_tokens
      const used = info?.last_token_usage
      // Codex repeats the last count when only the account limits change.
      if (!used || typeof total !== 'number' || total === lastTotal) return
      lastTotal = total
      if (turn === 0) turn = 1
      // Codex counts cached tokens as part of the input.
      const cacheReadTokens = count(used.cached_input_tokens)
      const cacheWriteTokens = count(used.cache_write_input_tokens)
      const usage = { inputTokens: Math.max(0, count(used.input_tokens) - cacheReadTokens - cacheWriteTokens), cacheReadTokens, cacheWriteTokens, outputTokens: count(used.output_tokens) }
      events.push({ type: 'assistant/message', time, data: { turn, usage, message: { source: { model } } } })
    }
  }

  let file, inode, offset = 0, rest = '', decoder = new StringDecoder('utf8')
  const reset = () => {
    events.length = 0
    ;[turn, open, model, lastTotal, offset, rest, decoder] = [0, false, '', undefined, 0, '', new StringDecoder('utf8')]
  }

  /** Reads only what was added since last time, and starts over if the file was replaced. */
  return function read(path) {
    const fd = openSync(path, 'r')
    try {
      const { size, ino } = fstatSync(fd)
      if (path !== file || ino !== inode || size < offset) reset()
      file = path
      inode = ino
      const buffer = Buffer.allocUnsafe(Math.min(CHUNK, Math.max(1, size - offset)))
      while (offset < size) {
        const n = readSync(fd, buffer, 0, Math.min(buffer.length, size - offset), offset)
        if (n === 0) break
        offset += n
        const lines = (rest + decoder.write(buffer.subarray(0, n))).split('\n')
        rest = lines.pop()
        lines.forEach(line)
      }
      return events
    } finally {
      closeSync(fd)
    }
  }
}

/** eventsOf(conversation id, its live file) -> its events, keeping a reader for the last few conversations. */
export function createEvents(codexHome) {
  const readers = new Map()
  return function eventsOf(id, live) {
    const file = recordPath(live?.transcript, id, codexHome)
    if (!file) return []
    const read = readers.get(id) ?? createReader()
    readers.delete(id)
    readers.set(id, read)
    if (readers.size > 5) readers.delete(readers.keys().next().value)
    return read(file)
  }
}
