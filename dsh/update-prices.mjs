// Updates the bundled prices before a release: node dsh/update-prices.mjs [saved models.dev api.json]
import { readFileSync, writeFileSync } from 'node:fs'
import { trimPrices } from './market.js'

const [file] = process.argv.slice(2)
const catalogue = file ? JSON.parse(readFileSync(file, 'utf8')) : await (await fetch('https://models.dev/api.json', { signal: AbortSignal.timeout(60_000) })).json()
const models = trimPrices(catalogue)
writeFileSync(new URL('prices.json', import.meta.url), JSON.stringify({ source: 'models.dev', updated: new Date().toISOString(), models }, null, 1) + '\n')
console.log(`prices: ${Object.keys(models).length} models`)
