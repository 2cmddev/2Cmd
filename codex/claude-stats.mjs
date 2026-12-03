// Turns a Claude Code session record (~/.claude/projects/…/<id>.jsonl, what Orca's and T3 Code's chats run) into the
// events dsh/stats.js understands. Reads only what was added since last time.
import { createHash } from 'node:crypto'
import { closeSync, existsSync, fstatSync, openSync, readdirSync, readFileSync, readSync } from 'node:fs'
import { join, normalize } from 'node:path'
import { StringDecoder } from 'node:string_decoder'

const CHUNK = 1 << 20
const count = value => (Number.isSafeInteger(value) && value >= 0 ? value : 0)
// A prompt the person typed, not a tool's result or text a hook added.
const isPrompt = ({ message, isMeta }) => !isMeta && (typeof message.content === 'string' || (Array.isArray(message.content) && !message.content.some(part => part?.type === 'tool_result')))

export function createReader() {
  let events, byId, turn, open, last, cwd
  let file, inode, offset, rest, decoder
  const reset = () => {
    ;[events, byId, turn, open, last, cwd, offset, rest, decoder] = [[], new Map(), 0, false, 0, '', 0, '', new StringDecoder('utf8')]
  }
  reset()

  const line = (text) => {
    if (!text.includes('"message"') || !/"type":"(user|assistant)"/.test(text)) return
    let entry
    try { entry = JSON.parse(text) } catch { return }
    const time = Date.parse(entry.timestamp)
    if (entry.isSidechain || !entry.message || Number.isNaN(time)) return // subagents count in their own records
    if (typeof entry.cwd === 'string') cwd ||= entry.cwd // the first one: where Claude Code started, its project dir
    if (entry.type === 'user') {
      if (!isPrompt(entry)) return
      if (open) events.push({ type: 'turn/end', time: last, data: { turn } })
      events.push({ type: 'turn/start', time, data: { turn: ++turn } })
      open = true
      last = time
      return
    }
    last = time
    const { usage, model, id } = entry.message
    if (!usage || model === '<synthetic>') return
    if (turn === 0) turn = 1
    const event = {
      type: 'assistant/message',
      time,
      data: { turn, usage: { inputTokens: count(usage.input_tokens), cacheReadTokens: count(usage.cache_read_input_tokens), cacheWriteTokens: count(usage.cache_creation_input_tokens), outputTokens: count(usage.output_tokens) }, message: { source: { model } } },
    }
    // One reply is written as one line per part, each with the reply's usage so far: the last one counts.
    if (id && byId.has(id)) events[byId.get(id)] = event
    else {
      if (id) byId.set(id, events.length)
      events.push(event)
    }
  }

  /** The events so far, with the turn still running counted up to its latest reply; and the session's folder. */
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
      return { events: open ? [...events, { type: 'turn/end', time: last, data: { turn } }] : events, cwd }
    } finally {
      closeSync(fd)
    }
  }
}

/** liveOf(Claude Code session id) -> { mode, cwd, events }, or undefined before its record exists. */
export function createClaudeLive(claudeDir) {
  const files = new Map() // session id -> its record
  const recordOf = (native) => {
    if (!files.has(native)) {
      const projects = join(claudeDir, 'projects')
      let found
      try { found = readdirSync(projects).map(dir => join(projects, dir, `${native}.jsonl`)).find(existsSync) } catch {}
      if (!found) return undefined
      files.set(native, found)
    }
    return files.get(native)
  }
  const readers = new Map() // session id -> reader; only the last few are kept
  return function liveOf(native) {
    const file = native && recordOf(native)
    if (!file) return undefined
    const read = readers.get(native) ?? createReader()
    readers.delete(native)
    readers.set(native, read)
    if (readers.size > 5) readers.delete(readers.keys().next().value)
    let events, cwd
    try { ({ events, cwd } = read(file)) } catch { return undefined }
    // 2Cmd's hooks keep Claude Code's mode per project (hooks/2cmd-runtime.js); no file is off.
    let mode = 'off'
    if (cwd) try { mode = readFileSync(join(claudeDir, '2cmd-modes', createHash('sha256').update(normalize(cwd)).digest('hex')), 'utf8').trim() || 'off' } catch {}
    return { mode, cwd, events }
  }
}
