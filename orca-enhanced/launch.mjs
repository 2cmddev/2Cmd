#!/usr/bin/env node
// Optional: opens Orca with a one-line chat box and the 2Cmd panel above it, and a 2Cmd entry in its left sidebar:
// a page, like Orca's Tasks page, to add 2Cmd to the agents Orca runs, see the board and change the settings.
// Orca's files are not changed and no port is opened. Open Orca the usual way to go back to its own look.
// While this runs, this program can see and control the Orca window, so it is never started for you.
import { spawn, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { addScript, connect } from '../codex/pipe.mjs'
import { answer } from './data.mjs'

const APP = '/Applications/Orca.app'
const PAGE = `file://${APP}/Contents/Resources/app.asar/out/renderer/index.html` // Orca's main window
const ORCA = '=identifier "com.stablyai.orca" and anchor apple generic and certificate leaf[subject.OU] = "6CX3WHS9HZ"'
const stop = (text) => {
  console.error(text)
  process.exit(1)
}

if (process.platform !== 'darwin') stop('2Cmd for Orca only works on macOS for now. 目前只支持 macOS。')
if (spawnSync('/usr/bin/codesign', ['--verify', '--strict', '-R', ORCA, APP]).status !== 0) stop(`${APP} is missing or is not the signed Orca. 没找到 ${APP}，或者它不是官方签名的版本。`)
if (spawnSync('/usr/bin/pgrep', ['-x', 'Orca']).status === 0) stop('Quit Orca (Cmd+Q) first, then run this again. 请先按 Cmd+Q 完全退出 Orca，再运行一次。')
// What the Dock would give it, plus node for 2Cmd's hooks. Orca's terminals start a login shell, which sets up the rest.
const env = { PATH: `/usr/bin:/bin:/usr/sbin:/sbin:${dirname(process.execPath)}` }
for (const key of ['HOME', 'USER', 'LOGNAME', 'SHELL', 'TMPDIR', 'LANG', 'SSH_AUTH_SOCK']) if (process.env[key]) env[key] = process.env[key]

// The connection uses two private pipes. The app's own output is dropped, since it could hold private text.
const app = spawn(`${APP}/Contents/MacOS/Orca`, ['--remote-debugging-pipe'], { env, detached: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
app.on('error', error => stop(`Could not open Orca: ${error.code}. 无法打开 Orca。`))
let connected = false
app.on('exit', () => (connected ? process.exit(0) : stop('Orca closed right away. If it was still open, quit it (Cmd+Q) and run this again. Orca 刚打开就关了；如果它之前还开着，请先按 Cmd+Q 退出再试。')))
const browser = connect(app.stdio[3], app.stdio[4])

for (const end = Date.now() + 20000; !connected && Date.now() < end;) connected = await browser.ask('Browser.getVersion', {}, undefined, 4000).then(() => true, () => false)
if (!connected) {
  app.unref()
  stop('This version of Orca does not allow the connection, so nothing was changed. 这个版本的 Orca 不支持这种连接，界面没有改动。')
}

const read = url => readFileSync(new URL(url, import.meta.url), 'utf8')
const strings = JSON.parse(read('../orca/strings.json'))
export const ready = addScript(browser, {
  allow: url => url.split(/[?#]/)[0] === PAGE,
  // The panel and one-line box (codex/page.js), then the 2Cmd page, which uses the panel's connection.
  source: `(${read('../codex/page.js')})(${JSON.stringify({ css: read('../codex/panel.css') + read('./layout.css'), protocol: 'file:', host: 'orca' })});
(${read('./page.js')})(${JSON.stringify({ title: '2Cmd', strings, logo: read('../assets/icon.svg') })})`,
  answer,
})
await ready
console.log('2Cmd is on. Keep this window open; closing it also closes Orca.\n2Cmd 已开启。请不要关闭这个窗口，否则 Orca 也会退出。')
export { browser }

const quit = () => { browser.ask('Browser.close').catch(() => {}) }
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, quit)
