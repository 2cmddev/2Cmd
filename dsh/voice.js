// Adds macOS speech recognition to DSH's own voice service, next to its built-in recognizer.
// Appears only when the helper app (voice-helper/) is installed. Recordings stay on this Mac.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathOf, readJson, writeJson } from './store.js'

export const SYSTEM = '2cmd-macos'
const LANGUAGES = ['auto', 'zh', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'vi']
const TIMEOUT = 120_000

// `open` starts the helper as its own app, so macOS uses the helper's speech permission, not DSH's.
function launch(app, args) {
  return new Promise((resolve, reject) => {
    const child = spawn('/usr/bin/open', ['-W', '-n', '-g', app, '--args', ...args], { stdio: 'ignore' })
    child.once('error', reject)
    child.once('exit', code => (code === 0 ? resolve() : reject(new Error('2cmd-voice:failed'))))
  })
}

/** `start` is replaceable for tests. */
export function systemProvider(app, start = launch) {
  return {
    info: { id: SYSTEM, name: 'macOS', location: 'host-local', languages: LANGUAGES },
    async transcribe({ audio, language }, signal) {
      signal.throwIfAborted()
      const folder = await mkdtemp(join(tmpdir(), '2cmd-voice-'))
      const remove = () => rm(folder, { recursive: true, force: true })
      // The helper quits when its recording is gone.
      const limit = AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT)])
      const stop = () => { void remove().catch(() => {}) }
      limit.addEventListener('abort', stop, { once: true })
      const begun = performance.now()
      try {
        await writeFile(join(folder, 'audio.wav'), audio, { mode: 0o600 })
        limit.throwIfAborted()
        await start(app, [folder, language])
        limit.throwIfAborted()
        const result = JSON.parse(await readFile(join(folder, 'result.json'), 'utf8').catch(() => '{"error":"failed"}'))
        if (typeof result.text !== 'string') throw new Error(`2cmd-voice:${result.error ?? 'failed'}`)
        // DSH sends 16 kHz mono PCM16 after a 44-byte header.
        return { text: result.text.trim(), audioSeconds: Math.max(0, audio.byteLength - 44) / 32000, inferenceSeconds: (performance.now() - begun) / 1000 }
      } finally {
        limit.removeEventListener('abort', stop)
        await remove()
      }
    },
  }
}

export function addSystemVoice(ctx) {
  const app = pathOf('voice', 'TwoCmdVoice.app')
  if (process.platform !== 'darwin' || !existsSync(app)) return
  ctx.effect(() => ctx.speechToText.register(systemProvider(app)), '2cmd: macOS voice')
  // System voice becomes the default once. After that the user's own choice stands.
  const marker = pathOf('voice', 'default.json')
  if (readJson(marker)?.done) return
  ctx.speechToText.configure({ providerId: SYSTEM, language: 'auto' })
    .then(() => writeJson(marker, { done: true }))
    .catch(error => console.warn(`2cmd: could not make system voice the default: ${error.message}`))
}
