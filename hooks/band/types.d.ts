export type Tests = {
  state: 'none' | 'pass' | 'fail' | 'stale'
  passed?: number
  failed?: number
}

export type Tokens = { input: number; output: number; cacheRead: number; cacheWrite: number }

// 主对话的缓存数据（不含子任务）：last 是最近一轮的命中率，read / input 是 turns 轮的累计。
export type Cache = { last: number | null; read: number; input: number; turns: number }

export type Band = {
  level: string
  // 已选择、等下条消息生效的档位；没有时为空。
  pending: string
  // 最近选过的启用档位，点“启用”时恢复。
  lastLevel: string
  model: string
  cost: number
  spent: number
  turns: number
  turnCosts: number[]
  tokens: Tokens
  cache: Cache
  busyMs: number
  name: string
  project: string
  session: string
  transcript: string
  reused: string[]
  created: string[]
  removed: string[]
  openCallers: string[]
  tests: Tests
  details: boolean
  // 面板上看板和收起前的三个按钮，由 /2cmd-buttons 设置。
  // Same shape as PanelButton in buttons.ts; this file may not import.
  buttons: { kind: 'copy' | 'review' | 'audit' | 'tool' | 'prompt' | 'none'; label?: string; text?: string }[]
}

declare module 'claude-code' {
  interface PluginState {
    '2cmd': { band: Band }
  }
}
