#!/usr/bin/env node
// Optional: opens the Codex desktop app with a one-line message box and the 2Cmd panel above it.
// Codex's files are not changed and no port is opened. Open Codex the usual way to go back to its own look.
// While this runs, this program can see and control the Codex window, so it is never started for you.
import { spawn, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { answer } from './data.mjs'
import { addScript, connect } from './pipe.mjs'

const APP = '/Applications/ChatGPT.app'
const OPENAI = '=identifier "com.openai.codex" and anchor apple generic and certificate leaf[subject.OU] = "2DC432GLL2"'
const stop = (text) => {
  console.error(text)
  process.exit(1)
}

if (process.platform !== 'darwin') stop('2Cmd for Codex only works on macOS for now. 目前只支持 macOS。')
if (spawnSync('/usr/bin/codesign', ['--verify', '--strict', '-R', OPENAI, APP]).status !== 0) stop(`${APP} is missing or is not signed by OpenAI. 没找到 ${APP}，或者它不是 OpenAI 签名的版本。`)
if (spawnSync('/usr/bin/pgrep', ['-f', `^${APP}/Contents/MacOS/`]).status === 0) stop('Quit Codex (Cmd+Q) first, then run this again. 请先按 Cmd+Q 完全退出 Codex，再运行一次。')

const executable = spawnSync('/usr/bin/defaults', ['read', `${APP}/Contents/Info`, 'CFBundleExecutable'], { encoding: 'utf8' }).stdout.trim()
const env = { PATH: `/usr/bin:/bin:/usr/sbin:/sbin:${dirname(process.execPath)}` } // 2Cmd's hooks need node
for (const key of ['HOME', 'USER', 'LOGNAME', 'SHELL', 'TMPDIR', 'LANG', 'SSH_AUTH_SOCK', 'CODEX_HOME']) if (process.env[key]) env[key] = process.env[key]

// The connection uses two private pipes. The app's own output is dropped, since it could hold private text.
const app = spawn(`${APP}/Contents/MacOS/${executable}`, ['--remote-debugging-pipe'], { env, detached: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
app.on('error', error => stop(`Could not open Codex: ${error.code}. 无法打开 Codex。`))
app.on('exit', () => process.exit(0))
const browser = connect(app.stdio[3], app.stdio[4])

let connected = false
for (const end = Date.now() + 20000; !connected && Date.now() < end;) connected = await browser.ask('Browser.getVersion', {}, undefined, 4000).then(() => true, () => false)
if (!connected) {
  app.unref()
  stop('This version of Codex does not allow the connection, so nothing was changed. 这个版本的 Codex 不支持这种连接，界面没有改动。')
}

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
await addScript(browser, {
  allow: url => url.startsWith('app://-/'),
  source: `(${read('./page.js')})(${JSON.stringify({ css: read('./panel.css'), protocol: 'app:', logo: read('../assets/icon.svg') })});
(${read('./app-page.js')})(${JSON.stringify({ host: 'codex', logo: read('../assets/icon.svg') })})`,
  answer,
})
console.log('2Cmd is on. Keep this window open; closing it also closes Codex.\n2Cmd 已开启。请不要关闭这个窗口，否则 Codex 也会退出。')

const quit = () => { browser.ask('Browser.close').catch(() => {}) }
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, quit)
export { browser }
