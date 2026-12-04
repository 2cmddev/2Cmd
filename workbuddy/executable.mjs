import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

/**
 * WorkBuddy's app on Windows, from its WorkBuddy.exe or WorkBuddy AI.exe: that file when its app is next to it (5.11),
 * else the version its activation.record names (5.12 keeps each version in versions/<version>/).
 */
export function workBuddyExecutable(path) {
  if (!path || !/^workbuddy( ai)?(-app)?\.exe$/i.test(basename(path)) || !existsSync(path)) return undefined
  const dir = dirname(path)
  if (existsSync(join(dir, 'resources', 'app.asar'))) return path
  const record = join(dir, 'activation.record')
  if (!existsSync(record)) return undefined
  // shortcut: follows the 5.12 activation record; give the app's own exe if the format changes.
  const [format, , , version] = readFileSync(record, 'utf8').split(/\r?\n/)
  if (format !== 'WB-ACTIVATION-1' || !/^\d+\.\d+\.\d+$/.test(version ?? '')) return undefined
  const active = join(dir, 'versions', version, `${basename(path, '.exe').replace(/-app$/i, '')}-app.exe`)
  return existsSync(join(dirname(active), 'resources', 'app.asar')) && existsSync(active) ? active : undefined
}
