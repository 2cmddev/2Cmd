// Public data: model prices from models.dev and exchange rates from open.er-api.com.
// Both are plain downloads that send nothing about the user. A failed or broken one keeps the data already here.
import { readFileSync } from 'node:fs'
import { pathOf, readJson, readSettings, saveSettings, writeJson } from './store.js'

export const CURRENCIES = ['USD', 'CNY', 'TWD', 'HKD', 'JPY', 'KRW', 'EUR', 'GBP', 'BRL', 'RUB', 'VND']
const HOUR = 60 * 60 * 1000
const MAX_BYTES = 32 * 1024 * 1024
const BUNDLED = JSON.parse(readFileSync(new URL('./prices.json', import.meta.url), 'utf8'))

// Model makers only: when two list the same model, the earlier one's price wins.
const PROVIDERS = [
  'anthropic', 'openai', 'google', 'xai', 'deepseek', 'mistral',
  'moonshotai', 'moonshotai-cn', 'zhipuai', 'zai', 'alibaba', 'alibaba-cn',
  'minimax', 'xiaomi', 'stepfun', 'volcengine',
]

const amount = value => (typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1e6 ? value : undefined)

function price(cost) {
  const out = {}
  for (const key of ['input', 'output', 'cache_read', 'cache_write']) {
    const value = amount(cost?.[key])
    if (value !== undefined) out[key] = value
  }
  return out.input === undefined || out.output === undefined ? undefined : out
}

/** Keeps only the prices the plugin needs, in USD per million tokens. */
export function trimPrices(catalogue) {
  const models = {}
  for (const provider of PROVIDERS) {
    for (const [id, model] of Object.entries(catalogue?.[provider]?.models ?? {})) {
      const key = id.toLowerCase()
      const base = price(model?.cost)
      if (Object.hasOwn(models, key) || !base) continue
      const tiers = (Array.isArray(model.cost.tiers) ? model.cost.tiers : [])
        .flatMap((tier) => {
          const size = amount(tier?.tier?.size)
          const rate = price(tier)
          return size && rate ? [{ size, ...rate }] : []
        })
        .sort((a, b) => a.size - b.size)
      models[key] = tiers.length > 0 ? { ...base, tiers } : base
    }
  }
  const ids = Object.keys(models).sort()
  // If the main makers are gone, the download is broken. Prices did not really change that much.
  if (ids.length < 50 || !['claude-', 'deepseek-'].every(prefix => ids.some(id => id.startsWith(prefix)))) {
    throw new Error(`only ${ids.length} models`)
  }
  return Object.fromEntries(ids.map(id => [id, models[id]]))
}

export function trimRates(data) {
  if (data?.result !== 'success' || data.base_code !== 'USD') throw new Error('no USD rates')
  return Object.fromEntries(CURRENCIES.map((code) => {
    const rate = code === 'USD' ? 1 : data.rates?.[code]
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) throw new Error(`no ${code} rate`)
    return [code, rate]
  }))
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  if (!response.ok) throw new Error(`${response.status} from ${new URL(url).host}`)
  const parts = []
  let size = 0
  for await (const part of response.body) {
    size += part.length
    if (size > MAX_BYTES) throw new Error(`too much data from ${new URL(url).host}`)
    parts.push(part)
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8'))
}

/** One downloaded table, cached on disk. */
function table({ file, url, trim, maxAge, bundled }) {
  let saved
  let loaded
  let busy
  let failedAt = -Infinity
  const current = () => {
    const path = pathOf(file)
    if (loaded !== path) {
      loaded = path
      const cached = readJson(path)
      const usable = typeof cached?.updated === 'number' && cached.data && typeof cached.data === 'object'
      saved = usable && cached.updated > (bundled?.updated ?? 0) ? cached : bundled
    }
    return saved
  }
  /** Resolves to whether the data is up to date. After a failure it waits an hour, unless the user asks. */
  const refresh = async (force = false) => {
    const now = Date.now()
    const age = now - (current()?.updated ?? -Infinity)
    if (!force && age >= 0 && age < maxAge) return true
    if (!force && now - failedAt < HOUR) return false
    busy ??= (async () => {
      try {
        const next = { updated: Date.now(), data: trim(await download(url)) }
        saved = next
        failedAt = -Infinity
        try {
          writeJson(pathOf(file), next)
        } catch (error) {
          console.warn(`2cmd: could not save ${file}: ${error.message}`)
        }
        return true
      } catch (error) {
        failedAt = Date.now()
        console.warn(`2cmd: could not update ${file}: ${error.message}`)
        return false
      }
    })().finally(() => { busy = undefined })
    return busy
  }
  return { current, refresh }
}

export const prices = table({
  file: 'prices.json', url: 'https://models.dev/api.json', trim: trimPrices, maxAge: 72 * HOUR,
  bundled: { updated: Date.parse(BUNDLED.updated), data: BUNDLED.models },
})
export const rates = table({ file: 'rates.json', url: 'https://open.er-api.com/v6/latest/USD', trim: trimRates, maxAge: 24 * HOUR })

/** A model models.dev has dropped keeps its bundled price, so older chats can still be priced. */
export function findPrice(id) {
  const { data } = prices.current()
  if (Object.hasOwn(data, id)) return data[id]
  return Object.hasOwn(BUNDLED.models, id) ? BUNDLED.models[id] : undefined
}

export function chosenCurrency() {
  const { currency } = readSettings()
  return CURRENCIES.includes(currency) ? currency : 'USD'
}

export const chooseCurrency = currency => saveSettings({ currency })

/** How to show USD costs. Stays in USD until there is a rate, so an amount never gets the wrong currency sign. */
export function money() {
  const currency = chosenCurrency()
  const rate = currency === 'USD' ? 1 : rates.current()?.data[currency]
  return rate > 0 ? { currency, rate } : { currency: 'USD', rate: 1 }
}

/** Starts any update that is due, without making the panel wait. */
export function refreshWhenDue() {
  void prices.refresh()
  if (chosenCurrency() !== 'USD') void rates.refresh()
}
