// Check for updates: the newest version on 2cmd.dev, read only when the person asks. The request carries no data.
// A newer one is installed again from the site, with the command shown there.
const VERSION = 'https://2cmd.dev/api/version.json' // written by site/build.js from package.json
const SEMVER = /^\d+\.\d+\.\d+$/

const parts = version => version.split('.').map(Number)
/** Whether a is a later x.y.z than b. */
export function isNewer(a, b) {
  const [x, y] = [parts(a), parts(b)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
  return false
}

/** 2Cmd's site in one of the panel's language packs. */
export const siteUrl = pack => `https://2cmd.dev/${{ en: '', 'zh-Hans': 'zh/', 'zh-Hant': 'zh-hant/' }[pack] ?? `${pack}/`}`

/** { current, latest, newer }; without latest when the site could not be read. */
export async function checkUpdate(current, get = fetch) {
  try {
    const response = await get(VERSION, { signal: AbortSignal.timeout(8000), cache: 'no-store' })
    const { version } = response.ok ? await response.json() : {}
    if (typeof version !== 'string' || !SEMVER.test(version) || !SEMVER.test(current)) return { current }
    return { current, latest: version, newer: isNewer(version, current) }
  } catch {
    return { current }
  }
}
