#!/usr/bin/env node
// Optional: opens T3 Code with a one-line chat box and the 2Cmd panel above it, and a 2Cmd button by its Settings
// button. Unofficial: not made by or with T3 Tools. T3 Code's files are not changed and no port is opened. Open
// T3 Code the usual way to go back to its own look. While this runs, this program can see and control the T3 Code
// window, so it is never started for you.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { addScript, connect } from '../codex/pipe.mjs'
import { answer } from './data.mjs'

const NAME = ['T3 Code', 'T3 Code (Beta)'].find(name => existsSync(`/Applications/${name}.app`)) ?? 'T3 Code'
const APP = `/Applications/${NAME}.app`
const PAGE = 't3code://app/' // T3 Code's main window
const T3 = '=identifier "com.t3tools.t3code" and anchor apple generic and certificate leaf[subject.OU] = "ARK85ZXQ4Z"'
const stop = (text) => {
  console.error(text)
  process.exit(1)
}

if (process.platform !== 'darwin') stop('2Cmd for T3 Code only works on macOS for now. 目前只支持 macOS。')
if (spawnSync('/usr/bin/codesign', ['--verify', '--strict', '-R', T3, APP]).status !== 0) stop(`${APP} is missing or is not the signed T3 Code. 没找到 ${APP}，或者它不是官方签名的版本。`)
if (spawnSync('/usr/bin/pgrep', ['-x', NAME]).status === 0) stop('Quit T3 Code (Cmd+Q) first, then run this again. 请先按 Cmd+Q 完全退出 T3 Code，再运行一次。')
// What the Dock would give it, plus node for 2Cmd's hooks. T3 Code reads the rest from the login shell.
const env = { PATH: `/usr/bin:/bin:/usr/sbin:/sbin:${dirname(process.execPath)}` }
for (const key of ['HOME', 'USER', 'LOGNAME', 'SHELL', 'TMPDIR', 'LANG', 'SSH_AUTH_SOCK', 'DO_NOT_TRACK', 'T3CODE_TELEMETRY_ENABLED']) if (process.env[key]) env[key] = process.env[key]

// The connection uses two private pipes. The app's own output is dropped, since it could hold private text.
const app = spawn(`${APP}/Contents/MacOS/${NAME}`, ['--remote-debugging-pipe'], { env, detached: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
app.on('error', error => stop(`Could not open T3 Code: ${error.code}. 无法打开 T3 Code。`))
let connected = false
app.on('exit', () => (connected ? process.exit(0) : stop('T3 Code closed right away. If it was still open, quit it (Cmd+Q) and run this again. T3 Code 刚打开就关了；如果它之前还开着，请先按 Cmd+Q 退出再试。')))
const browser = connect(app.stdio[3], app.stdio[4])

for (const end = Date.now() + 20000; !connected && Date.now() < end;) connected = await browser.ask('Browser.getVersion', {}, undefined, 4000).then(() => true, () => false)
if (!connected) {
  app.unref()
  stop('This version of T3 Code does not allow the connection, so nothing was changed. 这个版本的 T3 Code 不支持这种连接，界面没有改动。')
}

const read = url => readFileSync(new URL(url, import.meta.url), 'utf8')
export const ready = addScript(browser, {
  allow: url => url.split(/[?#]/)[0] === PAGE,
  // The panel and one-line box (codex/page.js), then the 2Cmd page in T3 Code's settings, which uses the panel's connection.
  source: `(${read('../codex/page.js')})(${JSON.stringify({ css: read('../codex/panel.css') + read('./layout.css'), protocol: 't3code:', host: 't3', logo: read('../assets/icon.svg') })});
(${read('./page.js')})(${JSON.stringify({ logo: read('../assets/icon.svg') })})`,
  answer,
})
await ready
console.log('2Cmd is on. Keep this window open; closing it also closes T3 Code.\n2Cmd 已开启。请不要关闭这个窗口，否则 T3 Code 也会退出。')
export { browser }

const quit = () => { browser.ask('Browser.close').catch(() => {}) }
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, quit)
