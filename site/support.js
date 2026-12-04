// The supported tools, shared by the site (the table under the demo) and the READMEs that build.js writes.
// kind: desktop, shell (ADEs: apps that run other agents in them) or cli. full: the panel works there; the rest have the modes and commands. doc: the tool's section in INSTALL.md.
window.SUPPORT = [
  { icons: ['claude-desktop.svg'], name: 'Claude', kind: 'desktop', add: '/plugin install', use: 'panel', full: true, doc: 'claude-code' },
  { icons: ['claude-code.svg'], name: 'Claude Code', kind: 'cli', add: '/plugin install', use: 'panel', full: true, doc: 'claude-code' },
  { icons: ['codex.svg'], name: 'Codex', kind: 'desktop', add: 'codex plugin add', use: 'enhanced', full: true, note: 'enhanced', doc: 'codex' },
  { icons: ['codex.svg'], name: 'Codex CLI', kind: 'cli', add: 'codex plugin add', use: 'enhanced', full: true, note: 'terminal', doc: 'codex' },
  { icons: ['zcode.png'], name: 'ZCode', kind: 'desktop', add: 'market', use: 'enhanced', full: true, note: 'enhanced', doc: 'zcode' },
  { icons: ['dsh.svg'], name: 'DeepSeek Harness', kind: 'desktop', add: 'dsh plugin add', use: 'panel', full: true, doc: 'deepseek-harness-dsh' },
  { icons: ['orca.png'], name: 'Orca', kind: 'shell', add: 'clone', use: 'enhanced', full: true, note: 'enhanced', doc: 'orca' },
  { icons: ['t3.png'], name: 'T3 Code', kind: 'shell', add: 'clone', use: 'enhanced', full: true, note: 't3', doc: 't3-code' },
  { icons: ['paseo.png'], name: 'Paseo', kind: 'shell', add: 'paseo plugin install', use: 'panel', full: true, doc: 'paseo' },
  { icons: ['antigravity.png'], name: 'Antigravity', kind: 'desktop', add: 'agy plugin install', use: 'enhanced', full: true, note: 'enhanced', doc: 'antigravity' },
  { icons: ['workbuddy.png'], name: 'WorkBuddy · CodeBuddy', kind: 'desktop', add: 'plus', use: 'enhanced', full: true, note: 'enhanced', doc: 'workbuddy' },
  { icons: ['workbuddy.png'], name: 'WorkBuddy AI', kind: 'desktop', add: 'skills', use: 'enhanced', full: true, note: 'enhanced', doc: 'workbuddy' },
  { icons: ['copilot.png', 'gemini.svg', 'opencode.svg', 'cursor.svg', 'kimi.png'], name: 'more', kind: 'cli', add: 'guide', use: 'cmd', note: 'nopanel' },
]

// The tools above the demo and at the top of the READMEs: [name, icon, INSTALL.md section].
window.TOP_TOOLS = {
  desktop: [['Claude', 'claude-desktop.svg', 'claude-code'], ['Codex', 'codex.svg', 'codex'], ['ZCode', 'zcode.png', 'zcode'], ['DeepSeek Harness', 'dsh.svg', 'deepseek-harness-dsh'], ['Antigravity', 'antigravity.png', 'antigravity'], ['WorkBuddy', 'workbuddy.png', 'workbuddy']],
  shell: [['Orca', 'orca.png', 'orca'], ['T3 Code', 't3.png', 't3-code'], ['Paseo', 'paseo.png', 'paseo']],
  cli: [['Claude Code', 'claude-code.svg', 'claude-code'], ['Codex CLI', 'codex.svg', 'codex'], ['Copilot CLI', 'copilot.png', 'github-copilot-cli'], ['Gemini CLI', 'gemini.svg', 'gemini-cli'], ['OpenCode', 'opencode.svg', 'opencode'], ['Cursor', 'cursor.svg', 'cursor'], ['Kimi Code', 'kimi.png', 'kimi-code']],
}
