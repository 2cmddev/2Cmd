import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { createReader } from '../codex/claude-stats.mjs'
import { boardHtml } from '../dsh/board.js'
import { taskOf } from '../dsh/ledger.js'
import { statsOf } from '../dsh/stats.js'
import { windowsBoardCommand } from '../hooks/band/windows-board.mjs'

const { strings } = JSON.parse(readFileSync(new URL('../dsh/bundle.json', import.meta.url), 'utf8'))
const footers = {
  en: 'Statistics are from local Claude Code sessions. Costs are estimated from public API prices.',
  'zh-Hans': '数据来自 Claude Code 本地会话。花费按公开 API 价格估算。',
  'zh-Hant': '資料來自 Claude Code 本機工作階段。費用按公開 API 價格估算。',
}

export function claudeBoard(config, locale = Intl.DateTimeFormat().resolvedOptions().locale) {
  const projects = join(config, 'projects')
  let dirs
  try { dirs = readdirSync(projects, { withFileTypes: true }) }
  catch (error) {
    if (error.code !== 'ENOENT') throw error
    dirs = []
  }
  const tasks = []
  for (const dir of dirs.filter(dir => dir.isDirectory())) {
    const folder = join(projects, dir.name)
    for (const file of readdirSync(folder, { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.jsonl')) continue
      let record
      try { record = createReader()(join(folder, file.name)) }
      catch (error) {
        if (error.code === 'ENOENT') continue
        throw error
      }
      const { cwd, events } = record
      const task = taskOf({ header: { cwd }, snapshotEvents: () => [] }, statsOf(events), '')
      if (task) tasks.push(task)
    }
  }
  const lang = /^zh-(hant|tw|hk|mo)/i.test(locale) ? 'zh-Hant' : /^zh/i.test(locale) ? 'zh-Hans' : 'en'
  return boardHtml(tasks, Date.now(), { lang, t: { ...strings[lang], footer: footers[lang] } })
}

if (import.meta.main) {
  if (process.platform !== 'win32' || !process.env.LOCALAPPDATA) {
    throw new Error('This shortcut requires Windows. 此快捷方式需要 Windows。')
  }
  const config = process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude')
  const output = join(process.env.LOCALAPPDATA, '2Cmd', 'claude')
  const target = join(output, 'board.html')
  const staging = `${target}.${process.pid}.tmp`
  const html = claudeBoard(config)
  mkdirSync(output, { recursive: true })
  writeFileSync(staging, html, { mode: 0o600 })
  renameSync(staging, target)
  const { argv, env } = windowsBoardCommand(target)
  spawn(argv[0], argv.slice(1), { env: { ...process.env, ...env }, stdio: 'ignore', windowsHide: true }).unref()
}
