// Stats and costs from a DSH session's events.
import { findPrice } from './market.js'

/** Matches provider prefixes (`anthropic/…`), suffixes (`…[1m]`) and dated or `-latest` names to the plain id. */
export function modelPrice(model) {
  const id = String(model ?? '').trim().toLowerCase().replace(/\[[^\]]*\]$/, '')
  for (const name of [id, id.slice(id.lastIndexOf('/') + 1)]) {
    for (const key of [name, name.replace(/-\d{8}$/, ''), name.replace(/-latest$/, '')]) {
      const price = findPrice(key)
      if (price) return price
    }
  }
  return undefined
}

/** One request at list price, in USD. A prompt over a tier's size is billed whole at that tier. */
export function costOf(model, usage) {
  const price = modelPrice(model)
  if (!price) return undefined
  const read = usage.cacheReadTokens ?? 0
  const write = usage.cacheWriteTokens ?? 0
  const prompt = usage.inputTokens + read + write
  const rate = price.tiers?.findLast(tier => prompt > tier.size) ?? price
  return (usage.inputTokens * rate.input + usage.outputTokens * rate.output
    + read * (rate.cache_read ?? rate.input) + write * (rate.cache_write ?? rate.input)) / 1e6
}

// Rounded down, so anything short of 100% never shows as 100%.
const hitRate = (read, input) => Math.floor((read / input) * 1000) / 10

/** This session only: subagents run in sessions of their own. Null means unknown, never zero. */
export function statsOf(events) {
  const turns = new Map()
  const turnOf = n => {
    if (!turns.has(n)) turns.set(n, { cost: 0, read: 0, input: 0, ms: 0, start: undefined, used: false })
    return turns.get(n)
  }
  // Some adapters leave the cache count out when it is zero. Once a model has reported one, a missing count is a miss.
  const reports = new Set(events.filter(({ type, data }) => type === 'assistant/message' && data.usage?.cacheReadTokens !== undefined).map(({ data }) => data.message.source.model))
  let tokens = 0
  let priced = true
  let partial = false
  // Time spent waiting for an answer or an approval is not AI time. Overlapping waits count once.
  const waits = new Set()
  let waitStart = 0
  let waited = 0
  const stopWaiting = (id, time) => {
    if (waits.delete(id) && waits.size === 0) waited += time - waitStart
  }
  const startWaiting = (id, time) => {
    if (waits.size === 0) waitStart = time
    waits.add(id)
  }
  let started = null
  let model = ''
  for (const { type, time, data } of events) {
    if (type === 'turn/start') {
      turnOf(data.turn).start = time
      waits.clear()
      waited = 0
    } else if (type === 'tool/call' && data.name === 'ask_user_question') startWaiting(data.callId, time)
    else if (type === 'tool/result') stopWaiting(data.message.toolCallId, time)
    else if (type === 'approval/asked') startWaiting(`approval:${data.id}`, time)
    else if (type === 'approval/decided') stopWaiting(`approval:${data.id}`, time)
    else if (type === 'turn/end') {
      const turn = turnOf(data.turn)
      if (waits.size > 0) waited += time - waitStart
      waits.clear()
      if (turn.start !== undefined) turn.ms = Math.max(0, time - turn.start - waited)
    } else if (type === 'assistant/message') {
      const turn = turnOf(data.turn)
      turn.used = true
      started ??= turn.start ?? time ?? null
      const { usage } = data
      model = data.message.source.model ?? model
      if (!modelPrice(data.message.source.model)) priced = false
      // A stopped reply reports no usage but may still cost money, so the real total can be higher.
      if (!usage) {
        partial = true
        continue
      }
      turn.cost += costOf(data.message.source.model, usage) ?? 0
      const read = usage.cacheReadTokens ?? 0
      const input = usage.inputTokens + read + (usage.cacheWriteTokens ?? 0)
      tokens += input + usage.outputTokens
      if (reports.has(data.message.source.model)) {
        turn.read += read
        turn.input += input
      }
    }
  }
  const used = [...turns.values()].filter(turn => turn.used)
  const cached = used.filter(turn => turn.input > 0)
  const sum = (list, key) => list.reduce((total, turn) => total + turn[key], 0)
  const n = used.length
  const last = cached.at(-1)
  return {
    turns: n,
    tokens,
    model,
    started,
    cost: n > 0 && priced ? { total: sum(used, 'cost'), last: used.at(-1).cost, avg: sum(used, 'cost') / n, partial } : null,
    cache: last ? { last: hitRate(last.read, last.input), avg: hitRate(sum(cached, 'read'), sum(cached, 'input')), turns: cached.length } : null,
    ms: sum(used, 'ms'),
  }
}
