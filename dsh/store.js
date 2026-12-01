// Files in the host's own folder (DSH's, unless TWOCMD_DATA names another): settings, board data, and cached prices and rates.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export const pathOf = (...parts) => {
  if (process.env.TWOCMD_DATA) return join(process.env.TWOCMD_DATA, ...parts)
  const home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
  return join(home.replace(/^~(?=$|[\\/])/, homedir()), '2cmd', ...parts)
}

/** Undefined when the file is missing or broken. */
export function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    if (error.code !== 'ENOENT') console.warn(`2cmd: skipped ${file}: ${error.message}`)
    return undefined
  }
}

/** DSH's 2Cmd settings: the currency and the panel buttons. */
export const readSettings = () => readJson(pathOf('settings.json')) ?? {}
export const saveSettings = patch => writeJson(pathOf('settings.json'), { ...readSettings(), ...patch })

/** Replaces the file in one step, so a crash never leaves half of it. */
export function writeJson(file, value) {
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
  const temporary = `${file}.${process.pid}.tmp`
  writeFileSync(temporary, JSON.stringify(value), { mode: 0o600 })
  renameSync(temporary, file)
}
