import { copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { workbuddyBoard } from './board.mjs'

const root = process.env.WORKBUDDY_CONFIG_DIR || join(homedir(), '.workbuddy')
const extensions = join(root, 'extensions-dev')
const dir = join(extensions, 'twocmd')
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const manifest = {
  id: 'twocmd', name: '2Cmd', version,
  description: 'https://github.com/2cmddev/2Cmd',
  ui: { entry: { title: '2Cmd', icon: './icon.svg', url: './index.html', placement: 'more' } },
}
const manifestJson = JSON.stringify(manifest, null, 2) + '\n'

const installed = await readFile(join(dir, 'extension.json'), 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error
})
if (installed !== undefined && JSON.parse(installed).description !== manifest.description) throw new Error(`An existing WorkBuddy extension is using ${dir}`)

// shortcut: the board is a snapshot, add automatic refresh when WorkBuddy's desktop hooks support it reliably.
const html = await workbuddyBoard(root)
await mkdir(extensions, { recursive: true })
const staging = await mkdtemp(join(root, '.twocmd-'))
try {
  await writeFile(join(staging, 'index.html'), html, { mode: 0o600 })
  if (installed === undefined) {
    await copyFile(new URL('../assets/icon.svg', import.meta.url), join(staging, 'icon.svg'))
    await writeFile(join(staging, 'extension.json'), manifestJson)
    await rename(staging, dir)
  } else {
    await rename(join(staging, 'index.html'), join(dir, 'index.html'))
    if (installed !== manifestJson) {
      await writeFile(join(staging, 'extension.json'), manifestJson)
      await rename(join(staging, 'extension.json'), join(dir, 'extension.json'))
    }
  }
} finally {
  await rm(staging, { recursive: true, force: true })
}
console.log('2Cmd dashboard is ready. Reopen WorkBuddy and go to Discover → 2Cmd.\n2Cmd 看板已写入，重新打开 WorkBuddy 后从「发现」打开。')
