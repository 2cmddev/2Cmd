// The agents Orca runs that 2Cmd can be added to from the 2Cmd page (orca-enhanced/): each tool's own install commands (INSTALL.md),
// and, where known, the file that shows 2Cmd is installed. A shell-type app's plugin can reuse this list.
import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

export const TOOLS = [
  { id: 'claude', name: 'Claude Code', bin: 'claude', icon: 'claude.svg', install: 'claude plugin marketplace add 2cmddev/2Cmd && claude plugin install 2cmd@2cmd', check: ['.claude/plugins/installed_plugins.json', '"2cmd@'] },
  { id: 'codex', name: 'Codex', bin: 'codex', icon: 'codex.svg', install: 'codex plugin marketplace add 2cmddev/2Cmd && codex plugin add 2cmd@2cmd', check: ['.codex/config.toml', '[plugins."2cmd@'] },
  { id: 'copilot', name: 'Copilot CLI', bin: 'copilot', icon: 'copilot.svg', install: 'copilot plugin marketplace add 2cmddev/2Cmd && copilot plugin install 2cmd@2cmd' },
  { id: 'gemini', name: 'Gemini CLI', bin: 'gemini', icon: 'gemini.svg', install: 'gemini extensions install https://github.com/2cmddev/2Cmd', check: ['.gemini/extensions/2cmd/gemini-extension.json', ''] },
  { id: 'qwen-code', name: 'Qwen Code', bin: 'qwen', icon: 'qwen-code.png', install: 'qwen extensions install 2cmddev/2Cmd:2cmd', check: ['.qwen/extensions/2cmd/gemini-extension.json', ''] },
  { id: 'pi', name: 'Pi', bin: 'pi', icon: 'pi.svg', install: 'pi install git:github.com/2cmddev/2Cmd' },
  { id: 'omp', name: 'Oh My Pi', bin: 'omp', icon: 'omp.svg', install: 'omp plugin marketplace add 2cmddev/2Cmd && omp plugin install 2cmd@2cmd' },
]

/** true, false, or null when the tool keeps no file we know of. */
export function installed(tool, home = homedir()) {
  if (!tool.check) return null
  const [file, mark] = tool.check
  try {
    return readFileSync(join(home, file), 'utf8').includes(mark)
  } catch {
    return false
  }
}

/** The tools on this machine, as the person's own login shell sees them (Orca's terminals use it too). */
export const found = () => new Promise((resolve) => {
  const script = TOOLS.map(t => `command -v ${t.bin} >/dev/null 2>&1 && echo ${t.bin}`).join('; ')
  execFile(process.env.SHELL || '/bin/zsh', ['-lc', `${script}; true`], { timeout: 10000 }, (error, stdout) => resolve(new Set(String(stdout).split('\n'))))
})

/** Each tool with whether it is here and whether 2Cmd is in it. */
export async function toolStates() {
  const bins = await found()
  return TOOLS.map(t => ({ id: t.id, name: t.name, icon: t.icon, found: bins.has(t.bin), installed: installed(t) }))
}
