// The board's data: one small file per session in DSH's own folder, so two DSH windows never overwrite each other.
import { readdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { pathOf, readJson, writeJson } from './store.js'

const stamp = (ms) => {
  const d = new Date(ms)
  const two = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`
}

/** Projects a session's current totals, without any chat content except its title. */
export function taskOf(session, stats, mode) {
  if (stats.turns === 0 || stats.started === null) return
  const title = session.snapshotEvents().findLast(event => event.type === 'session/title')?.data.title
  return {
    started: stamp(stats.started),
    project: basename(session.header.cwd ?? '') || '–',
    name: title ?? '',
    cost: stats.cost?.total ?? null,
    turns: stats.turns,
    agentMinutes: stats.ms / 60000,
    tokens: stats.tokens,
    reuse: null,
    // DSH test runs are not tracked. The board shows – for "import", and "not run" for anything else.
    tests: '',
    level: 'import',
    mode,
    model: stats.model,
  }
}

export function saveTask(session, stats, mode) {
  const task = taskOf(session, stats, mode)
  if (task) writeJson(pathOf('sessions', `${encodeURIComponent(session.id)}.json`), task)
}

export function readTasks() {
  let files
  try {
    files = readdirSync(pathOf('sessions'))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
  return files.filter(file => file.endsWith('.json')).flatMap((file) => {
    const task = readJson(join(pathOf('sessions'), file))
    return typeof task?.started === 'string' && typeof task.project === 'string' ? [task] : []
  })
}
