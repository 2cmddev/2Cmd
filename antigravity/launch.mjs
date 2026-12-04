#!/usr/bin/env node
// Optional: opens the Antigravity app with a 2Cmd row in its left list, which opens the 2Cmd page (settings, update,
// board), and in a chat the 2Cmd panel over a one-line message box. Antigravity's files are not changed and no port is opened. Windows and macOS.
import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { addScript, connect } from '../codex/pipe.mjs'
import { answer } from './data.mjs'

function stop(message) {
  console.error(message)
  process.exit(1)
}

const appPath = process.platform === 'darwin' ? '/Applications/Antigravity.app/Contents/MacOS/Antigravity'
  : process.platform === 'win32' && process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, 'Programs', 'Antigravity', 'Antigravity.exe') : undefined
if (!appPath) stop('This Antigravity launcher requires Windows or macOS. 此启动器需要 Windows 或 macOS。')
if (!existsSync(appPath)) stop('Antigravity is not installed in the usual location. 没有找到 Antigravity。')
const profile = process.argv.slice(2)
if (profile.length > 1 || profile.some(arg => !arg.startsWith('--user-data-dir=') || arg.endsWith('='))) stop('Usage: node antigravity/launch.mjs [--user-data-dir=<dir>]')

// Two private pipes to the window this process starts. No debugging port or host files are changed.
const app = spawn(appPath, ['--remote-debugging-pipe', ...profile], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
app.on('error', error => stop(`Could not open Antigravity (${error.code}). 无法打开 Antigravity。`))
let ready = false
app.on('exit', () => ready ? process.exit(process.exitCode ?? 0) : stop('Antigravity closed during startup. Fully quit the existing window and retry. 请先完全退出 Antigravity 再试。'))
const browser = connect(app.stdio[3], app.stdio[4])
const deadline = Date.now() + 15000
while (!ready && Date.now() < deadline) ready = await browser.ask('Browser.getVersion', {}, undefined, 2500).then(() => true, () => false)
if (!ready) {
  app.kill()
  stop('Antigravity did not open the private connection. 未能连接到 Antigravity。')
}

const read = url => readFileSync(new URL(url, import.meta.url), 'utf8')
const svg = read('../assets/icon.svg')
const logo = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
// The row, then the panel over the message box and the page, shared with Codex and ZCode. Semicolons keep the three scripts apart.
const source = `(${read('./sidebar.js')})(${JSON.stringify(logo)});
(${read('../codex/page.js')})(${JSON.stringify({ css: read('../codex/panel.css') + read('./layout.css'), protocol: 'https:', host: 'antigravity', logo: svg })});
(${read('../codex/app-page.js')})(${JSON.stringify({ host: 'antigravity', logo: svg })})`
const quit = () => browser.ask('Browser.close', {}, undefined, 2000).catch(() => app.kill())
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, quit)
try {
  await addScript(browser, { allow: url => /^https:\/\/127\.0\.0\.1:\d+\//.test(url), source, answer })
} catch {
  process.exitCode = 1
  console.error('Could not start the 2Cmd sidebar. 无法启动 2Cmd 左栏入口。')
  await quit()
}
if (process.exitCode) process.exit(process.exitCode)
console.log('2Cmd sidebar ready. Keep this window open. 请保持启动窗口打开。')
