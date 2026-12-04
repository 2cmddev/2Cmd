// Optional: opens WorkBuddy or WorkBuddy AI (Windows or macOS) with a 2Cmd row in its left list, which opens the 2Cmd
// page (update, board, currency, prices, panel buttons), and in a chat the 2Cmd panel over a one-line message box. WorkBuddy's files are not changed and no port is opened.
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { addScript, connect } from '../codex/pipe.mjs'
import { answerFor } from './data.mjs'
import { workBuddyExecutable } from './executable.mjs'

function stop(message) {
  console.error(message)
  process.exit(1)
}

const mac = process.platform === 'darwin'
if (!mac && process.platform !== 'win32') stop('This WorkBuddy launcher requires Windows or macOS. 此启动器需要 Windows 或 macOS。')
// Both editions on both systems: WorkBuddy (China) and WorkBuddy AI (international).
const NAMES = ['WorkBuddy AI', 'WorkBuddy']
// macOS: the app bundle and its executable, as named in its Info.plist. Windows: the .exe, or the path given.
const macApp = name => {
  const app = `/Applications/${name}.app`
  const exe = existsSync(app) && spawnSync('/usr/bin/defaults', ['read', `${app}/Contents/Info`, 'CFBundleExecutable'], { encoding: 'utf8' }).stdout.trim()
  return exe ? { appPath: join(app, 'Contents', 'MacOS', exe), resources: join(app, 'Contents', 'Resources'), name } : undefined
}
const winApp = (path) => {
  const exe = workBuddyExecutable(path)
  return exe && { appPath: exe, resources: join(dirname(exe), 'resources'), name: basename(path, '.exe') }
}
const found = mac ? NAMES.map(macApp).find(Boolean)
  : process.argv[2] ? winApp(resolve(process.argv[2]))
    : [process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Programs'), process.env.ProgramFiles].filter(Boolean)
      .flatMap(dir => NAMES.map(name => join(dir, name, `${name}.exe`))).map(winApp).find(Boolean)
if (process.argv.length > (mac ? 2 : 3) || !found) {
  stop(mac ? 'WorkBuddy AI or WorkBuddy is not in /Applications. 没有在“应用程序”里找到 WorkBuddy AI 或 WorkBuddy。'
    : 'Usage: node workbuddy/launch.mjs [path-to-WorkBuddy.exe]。请提供 WorkBuddy.exe 或 WorkBuddy AI.exe 的路径。')
}
const { appPath, resources } = found
const appDir = dirname(appPath)
const renderer = pathToFileURL(join(resources, 'app.asar', 'renderer', 'index.html')).href.toLowerCase()
const read = url => readFileSync(new URL(url, import.meta.url), 'utf8')
const svg = read('../assets/icon.svg')
const icon = svg.replace('width="512" height="512"', 'width="16" height="16" aria-hidden="true"')
// The row, then the panel over the message box and the page, shared with Codex and ZCode. Semicolons keep the three scripts apart.
const source = `(${read('./sidebar.js')})(${JSON.stringify(icon)});
(${read('../codex/page.js')})(${JSON.stringify({ css: read('../codex/panel.css') + read('./layout.css'), protocol: 'file:', host: 'workbuddy', logo: svg })});
(${read('../codex/app-page.js')})(${JSON.stringify({ host: 'workbuddy', logo: svg })})`
// WorkBuddy keeps its sessions in ~/.workbuddy, WorkBuddy AI in ~/.workbuddy-ai.
const answer = await answerFor(process.env.WORKBUDDY_CONFIG_DIR || join(homedir(), /ai$/i.test(found.name) ? '.workbuddy-ai' : '.workbuddy'))

const app = spawn(appPath, ['--remote-debugging-pipe'], { cwd: appDir, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
const browser = connect(app.stdio[3], app.stdio[4])
let ready = false
app.on('error', error => stop(`Could not open WorkBuddy (${error.code}). 无法打开 WorkBuddy。`))
app.on('exit', () => ready ? process.exit(process.exitCode ?? 0) : stop('Fully quit WorkBuddy from the tray first, then run this launcher. 请先从托盘完全退出 WorkBuddy，再运行启动器。'))

for (const end = Date.now() + 15000; !ready && Date.now() < end;) {
  ready = await browser.ask('Browser.getVersion', {}, undefined, 2500).then(() => true, () => false)
}
if (!ready) {
  app.kill()
  stop('WorkBuddy did not open the private connection. 未能连接到 WorkBuddy。')
}
const quit = () => browser.ask('Browser.close', {}, undefined, 2000).catch(() => app.kill())
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, quit)
try {
  await addScript(browser, { allow: url => url.split(/[?#]/)[0].toLowerCase() === renderer, source, answer })
} catch {
  process.exitCode = 1
  await quit()
  stop('Could not start the 2Cmd sidebar. 无法启动 2Cmd 左栏入口。')
}
console.log('2Cmd sidebar is on. Keep this launcher open. 2Cmd 主导航已开启，请保持启动器运行。')
