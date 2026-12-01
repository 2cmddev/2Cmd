// The settings page's data, shared by DSH and the Codex panel.
import { normalizeButtons } from './board.js'
import { CURRENCIES, chooseCurrency, chosenCurrency, money, prices, rates } from './market.js'
import { readSettings, saveSettings } from './store.js'

export function settingsFor(host, failed = false) {
  const { data, updated } = prices.current()
  return {
    currency: chosenCurrency(),
    currencies: CURRENCIES,
    buttons: normalizeButtons(readSettings().buttons, host),
    shown: money().currency,
    ratesUpdated: rates.current()?.updated ?? null,
    models: Object.keys(data).length,
    pricesUpdated: updated,
    failed,
  }
}

/** Saves one change and returns the new settings, or undefined when the change is not valid. */
export async function changeSettings(body, host) {
  let failed = false
  if (Array.isArray(body?.buttons)) saveSettings({ buttons: normalizeButtons(body.buttons, host) })
  else if (CURRENCIES.includes(body?.currency)) {
    chooseCurrency(body.currency)
    if (body.currency !== 'USD') await rates.refresh()
  } else if (body?.refresh === true) {
    const updates = [prices.refresh(true)]
    if (chosenCurrency() !== 'USD') updates.push(rates.refresh(true))
    failed = (await Promise.all(updates)).includes(false)
  } else return undefined
  return settingsFor(host, failed)
}
