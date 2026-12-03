#!/usr/bin/env node
// Optional: opens ZCode with a one-line message box and the 2Cmd panel above it.
// ZCode's files are not changed and no port is opened. Open ZCode the usual way to go back to its own look.
// While this runs, this program can see and control the ZCode window, so it is never started for you.
import { spawn, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { addScript, connect } from '../codex/pipe.mjs'
import { answer } from './data.mjs'

const APP = '/Applications/ZCode.app'
const PAGE = `file://${APP}/Contents/Resources/app.asar/out/renderer/index.html` // ZCode's one window
const ZCODE = '=identifier "dev.zcode.app" and anchor apple generic and certificate leaf[subject.OU] = "8A5X4JJ39T"'
const stop = (text) => {
  console.error(text)
  process.exit(1)
}

if (process.platform !== 'darwin') stop('2Cmd for ZCode only works on macOS for now. 目前只支持 macOS。')
if (spawnSync('/usr/bin/codesign', ['--verify', '--strict', '-R', ZCODE, APP]).status !== 0) stop(`${APP} is missing or is not the signed ZCode. 没找到 ${APP}，或者它不是官方签名的版本。`)
const executable = spawnSync('/usr/bin/defaults', ['read', `${APP}/Contents/Info`, 'CFBundleExecutable'], { encoding: 'utf8' }).stdout.trim()
// By process name: ZCode rewrites its command line, so a path match misses it. A second ZCode would just quit.
const quitFirst = 'Quit ZCode (Cmd+Q) first, then run this again. 请先按 Cmd+Q 完全退出 ZCode，再运行一次。'
if (spawnSync('/usr/bin/pgrep', ['-x', executable]).status === 0) stop(quitFirst)
const env = { PATH: `/usr/bin:/bin:/usr/sbin:/sbin:${dirname(process.execPath)}` } // 2Cmd's hooks need node
for (const key of ['HOME', 'USER', 'LOGNAME', 'SHELL', 'TMPDIR', 'LANG', 'SSH_AUTH_SOCK']) if (process.env[key]) env[key] = process.env[key]

// The connection uses two private pipes. The app's own output is dropped, since it could hold private text.
const app = spawn(`${APP}/Contents/MacOS/${executable}`, ['--remote-debugging-pipe'], { env, detached: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
app.on('error', error => stop(`Could not open ZCode: ${error.code}. 无法打开 ZCode。`))
let connected = false
app.on('exit', () => (connected ? process.exit(0) : stop(`ZCode closed right away. If it was still open, quit it (Cmd+Q) and run this again. ZCode 刚打开就关了；如果它之前还开着，请先按 Cmd+Q 退出再试。`)))
const browser = connect(app.stdio[3], app.stdio[4])

for (const end = Date.now() + 20000; !connected && Date.now() < end;) connected = await browser.ask('Browser.getVersion', {}, undefined, 4000).then(() => true, () => false)
if (!connected) {
  app.unref()
  stop('This version of ZCode does not allow the connection, so nothing was changed. 这个版本的 ZCode 不支持这种连接，界面没有改动。')
}

const read = url => readFileSync(new URL(url, import.meta.url), 'utf8')
await addScript(browser, {
  allow: url => url.split(/[?#]/)[0] === PAGE,
  source: `(${read('../codex/page.js')})(${JSON.stringify({ css: read('../codex/panel.css') + read('./layout.css'), protocol: 'file:', host: 'zcode', logo: read('../assets/icon.svg') })});
(${read('../codex/app-page.js')})(${JSON.stringify({ host: 'zcode', logo: read('../assets/icon.svg') })})`,
  answer,
})
console.log('2Cmd is on. Keep this window open; closing it also closes ZCode.\n2Cmd 已开启。请不要关闭这个窗口，否则 ZCode 也会退出。')

const quit = () => { browser.ask('Browser.close').catch(() => {}) }
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, quit)
export { browser }
