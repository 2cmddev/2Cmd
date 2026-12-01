// Pure helpers for the band: no `$`, so the tests call them directly.

import { duration, elapsed, fmtTokens, parseCsv, testsText } from './board'
import { fill } from './i18n'
import type { Strings } from './i18n'
import type { Band, Cache, Tokens } from './types'

export { duration, elapsed, fmtTokens }

// Same skip rules as 2cmd-map.js: tests, vendored and generated code are not "reuse".
const SKIP_DIR = /(^|\/)(node_modules|\.git|dist|build|out|vendor|venv|\.venv|__pycache__|coverage|\.next|target|migrations|fixtures|tests?|__tests__|spec)(\/|$)/
const SKIP_FILE = /(^|\/)(test_[^/]*|[^/]*(_test|\.test|\.spec|\.gen|\.min|\.d)\.[a-z]+)$/

// Top-level definitions per language, close to 2cmd-map.js, plus plain JS functions.
// shortcut: regex, not a parser; nested and dynamic definitions are missed. Use tree-sitter if it matters.
const DEFS: [RegExp, RegExp[]][] = [
  [/\.py$/, [/^(?:async\s+)?def\s+([A-Za-z]\w*)/gm, /^class\s+([A-Za-z]\w*)/gm]],
  [/\.[cm]?[jt]sx?$/, [
    /^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm,
    /^(?:async\s+)?function\*?\s+([A-Za-z_$][\w$]*)/gm,
  ]],
  [/\.go$/, [/^func\s+(?:\([^)]*\)\s*)?([A-Za-z]\w*)/gm]],
  [/\.rs$/, [/^(?:pub\s+)?(?:async\s+)?fn\s+(\w+)/gm]],
  [/\.rb$/, [/^\s*def\s+(?:self\.)?([A-Za-z]\w*[?!]?)/gm]],
]

// Lines worth a closer look; the per-language regexes above decide.
export const GREP_DEFS = '^[[:space:]]*(export|async|def|class|function|func|pub|fn)[[:space:]]'

// Names too generic to say anything about reuse.
const GENERIC = new Set(['main', 'init', 'run', 'get', 'set', 'test', 'setup', 'open', 'close', 'read', 'write', 'start', 'stop', 'load', 'save', 'update', 'create', 'delete', 'handle', 'render', 'index', 'new', 'call', 'apply'])

export const isCode = (file: string) => DEFS.some(([ext]) => ext.test(file))

export const isSource = (file: string) => isCode(file) && !SKIP_DIR.test(file) && !SKIP_FILE.test(file)

export function defsIn(file: string, text: string): string[] {
  const rules = DEFS.find(([ext]) => ext.test(file))?.[1] ?? []
  const names = new Set<string>()
  for (const re of rules) for (const m of text.matchAll(re)) if (m[1]) names.add(m[1])
  return [...names]
}

export type Hit = { file: string; line: string; text: string }

// `git grep -n` output, one "file:line:text" row each.
export const hits = (stdout: string): Hit[] =>
  stdout.split('\n').flatMap(row => {
    const m = /^(.+?):(\d+):(.*)$/.exec(row)
    return m ? [{ file: m[1] ?? '', line: m[2] ?? '', text: m[3] ?? '' }] : []
  })

// Existing definitions, name -> "file:line".
export function parseDefs(stdout: string): Map<string, string> {
  const known = new Map<string, string>()
  for (const hit of hits(stdout)) {
    if (!isSource(hit.file)) continue
    for (const name of defsIn(hit.file, hit.text.trimStart())) {
      if (!known.has(name)) known.set(name, `${hit.file}:${hit.line}`)
    }
  }
  return known
}

// Lines of `after` that `before` did not have: what an edit added.
export function addedLines(before: string, after: string): string {
  const old = new Set(before.split('\n'))
  return after.split('\n').filter(line => !old.has(line)).join('\n')
}

// Known names the added code calls, skipping its own new definitions.
export function callsIn(text: string, known: Map<string, string>, own: string[]): string[] {
  const names = new Set<string>()
  for (const m of text.matchAll(/(?<![\w$])([A-Za-z_$][\w$]*)\s*\(/g)) {
    const name = m[1] ?? ''
    if (known.has(name) && !own.includes(name) && !GENERIC.has(name.toLowerCase())) names.add(name)
  }
  return [...names]
}

// Whether a file lies under the project root; Windows paths may use either slash.
export function inProject(file: string, root: string): boolean {
  const f = file.replace(/\\/g, '/')
  const r = root.replace(/\\/g, '/').replace(/\/+$/, '')
  return f === r || f.startsWith(`${r}/`)
}

const TEST_CMD = /\b(npm (run )?test|pnpm (run )?test|yarn test|bun test|npx (jest|vitest)|jest|vitest|pytest|python3? -m pytest|go test|cargo test|mvn test|gradle test|rspec|phpunit|dotnet test|node --test|deno test|make test)\b/

export const isTestCommand = (command: string) => TEST_CMD.test(command)

// Pass and fail counts from common runners: pytest, jest/vitest, cargo, node --test, TAP.
export function testCounts(output: string): { passed?: number; failed?: number } {
  const num = (re: RegExp) => {
    const m = re.exec(output)
    return m ? Number(m[1]) : undefined
  }
  return {
    passed: num(/(\d+) (?:passed|passing)\b/) ?? num(/(?:ℹ |# )pass (\d+)/),
    failed: num(/(\d+) (?:failed|failing)\b/) ?? num(/(?:ℹ |# )fail (\d+)/),
  }
}

export type Col = { key: string; label: string; value: string; sub: string; tone?: 'warning' | 'success' | 'error' }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const fit = (s: string, max: number) => (s.length > max ? `${s.slice(0, Math.max(1, max - 1))}…` : s)

const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif"
// The image cannot read the app's theme, so it follows the system's.
// shortcut: an app theme that differs from the system theme gets the wrong text color; pass the theme in if that bites.
const STYLE = `.l,.s{fill:#87867f;font:12px ${FONT}}.v{fill:#1f1e1d;font:600 16px ${FONT}}.d{stroke:#1f1e1d;stroke-opacity:.12}.tl{fill:none;stroke:#87867f;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}.ta{fill:#87867f;fill-opacity:.15}.warning{fill:#a86400}.success{fill:#2e7d32}.error{fill:#c62828}@media (prefers-color-scheme:dark){.v{fill:#ecebe6}.d{stroke:#fff;stroke-opacity:.14}.warning{fill:#e3a03d}.success{fill:#6abf69}.error{fill:#ef6a5a}}`

// Rough text width at the row's font sizes: wide (CJK) characters take a full em, others about half.
const span = (s: string, size: number) => [...s].reduce((n, c) => n + (c > '⹿' ? size : size * 0.58), 0)

/** The last ten turns' costs as a line right of a label, from x to x + w; the area under it is shaded. */
function trend(costs: number[], x: number, w: number): string {
  const max = Math.max(...costs)
  if (costs.length < 2 || max <= 0 || w < 24) return ''
  const top = 12
  const bottom = 24
  const step = w / (costs.length - 1)
  const points = costs.map((v, j) => `${(x + j * step).toFixed(1)},${(bottom - (v / max) * (bottom - top)).toFixed(1)}`)
  return `<path class="ta" d="M${x},${bottom}L${points.join('L')}L${x + w},${bottom}Z"/><polyline class="tl" points="${points.join(' ')}"/>`
}

// The details row as one SVG for surfaces that draw it: real 1px dividers and exact columns.
export function metricsSvg(cols: Col[], turnCosts: number[], width = 720): string {
  const height = 64
  const colW = width / Math.max(1, cols.length)
  let body = `<line class="d" x1="0" y1="0.5" x2="${width}" y2="0.5"/>`
  cols.forEach((c, i) => {
    const x = i * colW + (i === 0 ? 0 : 12)
    const tone = c.tone ? ` ${c.tone}` : ''
    if (i > 0) body += `<line class="d" x1="${i * colW}" y1="14" x2="${i * colW}" y2="${height - 2}"/>`
    body += `<text class="l" x="${x}" y="24">${esc(c.label)}</text>`
    body += `<text class="v${tone}" x="${x}" y="44">${esc(fit(c.value, Math.floor((colW - 16) / 9)))}</text>`
    if (c.sub) body += `<text class="s${c.tone === 'warning' ? tone : ''}" x="${x}" y="61">${esc(fit(c.sub, Math.floor((colW - 16) / 6.2)))}</text>`
    // On the label's line, which has room to spare, so the value and its note stay whole.
    if (c.key === 'cost') {
      const from = x + span(c.label, 12) + 10
      body += trend(turnCosts.slice(-10), from, (i + 1) * colW - 16 - from)
    }
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><style>${STYLE}</style>${body}</svg>`
}

// 桌面端按钮不支持文字颜色，所以颜色画在底图上：绿、蓝、珊瑚橙、紫，对应 lite、full、ultra、scout。
// 四种颜色的亮度相近；太亮会让按钮上的浅色文字看不清。
export const SWITCH_COLORS = ['#45a16b', '#598ad9', '#d97757', '#9a73d9']

// 按钮宽度 = 语言包里量好的文字宽度 + 左右共 20 像素边距。
const slots = (widths: number[]) => widths.map(w => w + 20)
export const switchWidth = (widths: number[]) => slots(widths).reduce((a, b) => a + b, 0)

const SWITCH_HEIGHT = 28

// 展开的切换条和收起的档位共用：rect 是滑块形状，slide 是滑动动画，track 是滑块下面的底色；没有 color 时不画滑块。
// 斜纹：45°，每 20 像素重复，1.6 秒一轮；深色叠黑、浅色叠白，再整体半透明，颜色才不发灰。
// live 为 false（等下条消息生效）时，斜纹不动；系统要求减少动态效果时都静止。
function stripedSvg(width: number, color: string | undefined, rect: string, live: boolean, slide = '', track = ''): string {
  const h = SWITCH_HEIGHT
  // 左边多画几条，右移 20 像素时不会露出空白。
  const path = Array.from({ length: Math.ceil(width / 20) + 3 }, (_, i) => `M${i * 20 - 60} 0h10l${h} ${h}h-10z`).join('')
  const stripes = color ? `<clipPath id="c"><rect ${rect}/></clipPath><g class="g" clip-path="url(#c)"><rect width="${width}" height="${h}" fill="${color}"/><path class="m" d="${path}"/></g>` : ''
  const flow = color && live ? '@keyframes m{to{transform:translateX(20px)}}.m{animation:m 1.6s linear infinite}' : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${h}" viewBox="0 0 ${width} ${h}"><style>.t{fill:#000;fill-opacity:.06}.g{opacity:.5}.m{fill:#fff;fill-opacity:.5}@media (prefers-color-scheme:dark){.t{fill:#fff;fill-opacity:.06}.g{opacity:.5}.m{fill:#000;fill-opacity:.4}}${slide}${flow}@media (prefers-reduced-motion:reduce){.k,.m{animation:none}}</style>${track}${stripes}</svg>`
}

// 切换条的底图：滑块从 from 滑到 to，宽度跟着变。from 为 -1（刚启用）时直接出现，to 为 -1（停用）时没有滑块。
export function switchSvg(widths: number[], from: number, to: number, live = true): string {
  const total = switchWidth(widths)
  const left = (i: number) => slots(widths).slice(0, i).reduce((a, b) => a + b, 0)
  // 滑块左右各收 1 像素，和旁边按钮的悬停颜色隔开；按钮本身不动。
  const thumb = (i: number) => (slots(widths)[i] ?? 2) - 2
  const rect = `class="k" x="${left(to) + 1}" width="${thumb(to)}" height="${SWITCH_HEIGHT}" rx="7"`
  const slide = from < 0 || to < 0 || from === to ? '' : `@keyframes s{from{transform:translateX(${left(from) - left(to)}px);width:${thumb(from)}px}}.k{animation:s .2s ease-out}`
  return stripedSvg(total, SWITCH_COLORS[to], rect, live, slide, `<rect class="t" width="${total}" height="${SWITCH_HEIGHT}" rx="7"/>`)
}

// 收起后当前档位的背景；停用时不显示。
export const chipWidth = (widths: number[], mode: number) => slots(widths)[mode] ?? 0
export const chipSvg = (widths: number[], mode: number, live: boolean) =>
  stripedSvg(chipWidth(widths, mode), SWITCH_COLORS[mode], `width="${chipWidth(widths, mode)}" height="${SWITCH_HEIGHT}" rx="7"`, live)

export const NO_TOKENS: Tokens = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }

type Usage = { input_tokens: number; output_tokens: number; cache_read_input_tokens: number; cache_creation_input_tokens: number }

export const addTokens = (t: Tokens, u: Usage): Tokens => ({
  input: t.input + u.input_tokens,
  output: t.output + u.output_tokens,
  cacheRead: t.cacheRead + u.cache_read_input_tokens,
  cacheWrite: t.cacheWrite + u.cache_creation_input_tokens,
})

export const NO_CACHE: Cache = { last: null, read: 0, input: 0, turns: 0 }

// 只舍不入，没到 100% 就不会显示 100%。
export const hitRate = (read: number, input: number) => Math.floor((read / input) * 1000) / 10

// 没有输入数据的一轮不算，避免显示成 0%。
export function addCache(c: Cache, u: Usage): Cache {
  const input = u.input_tokens + u.cache_read_input_tokens + u.cache_creation_input_tokens
  if (input === 0) return c
  const read = u.cache_read_input_tokens
  return { last: hitRate(read, input), read: c.read + read, input: c.input + input, turns: c.turns + 1 }
}

export const totalTokens = (t: Tokens) => t.input + t.output + t.cacheRead + t.cacheWrite

export const stamp = (ms: number) => {
  const d = new Date(ms)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}:${two(d.getMinutes())}`
}

export const testsLabel = (t: Band['tests']) =>
  t.state === 'pass' ? `${t.passed ?? ''} passed`.trim() : t.state === 'fail' ? `${t.failed ?? ''} failed`.trim() : t.state === 'stale' ? 'stale' : 'not run'

// Claude Code writes the session's sidebar name into its transcript on every rename.
export const TITLE_RECORD = '"type":"custom-title"'
// grep -o pattern for the model of every reply in a transcript.
export const MODEL_PATTERN = '"model":"claude-[^"]*"'

// The model that wrote most replies, from grep -o lines like "model":"claude-opus-5-5". Empty when none.
export function mainModel(grepOut: string): string {
  const count = new Map<string, number>()
  for (const m of grepOut.matchAll(/"model":"(claude-[^"]+)"/g)) count.set(m[1], (count.get(m[1]) ?? 0) + 1)
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''
}

// The newest sidebar name in transcript lines, or undefined when the session has none.
export function sessionTitle(jsonl: string): string | undefined {
  for (const line of jsonl.split('\n').reverse()) {
    if (!line.includes(TITLE_RECORD)) continue
    try {
      const r = JSON.parse(line) as { type?: unknown; customTitle?: unknown }
      if (r.type !== 'custom-title') continue
      const title = typeof r.customTitle === 'string' ? r.customTitle.trim() : ''
      return title === '' ? undefined : title.slice(0, 60)
    } catch {
      continue
    }
  }
  return undefined
}

// One session (one task) as it is exported, copied and sent.
export type Snapshot = {
  key: string
  started: string
  project: string
  name: string
  session: string
  level: string
  model: string
  cost: number
  lastTurn: number | null
  turns: number
  agentMs: number
  tokens: Tokens
  reuse: number | null
  reused: number
  created: number
  callersOpen: number
  tests: string
}

// A task's row in the ledger: the session and when it started (a /clear starts a new one).
export const taskKey = (session: string, startedAt: number) => `${session.slice(0, 8)}-${startedAt}`

// A band that starts again mid-session (a reload, an update, a second copy) picks up the session's
// row, so what only the band counts (tokens, agent time, the name) goes on instead of starting at zero.
// shortcut: the ledger keeps only the token total and output, so a resumed band books the rest as input.
export function resume(b: Band, csv: string, key: string): Band {
  const [head, ...rows] = parseCsv(csv)
  const row = head ? rows.find(r => r[head.indexOf('key')] === key) : undefined
  if (!head || !row) return b
  const at = (col: string) => row[head.indexOf(col)] ?? ''
  const total = Number(at('tokens_total')) || 0
  const output = Number(at('tokens_output')) || 0
  return {
    ...b,
    name: b.name || at('name'),
    busyMs: Math.max(b.busyMs, (Number(at('agent_minutes')) || 0) * 60000),
    tokens: total > totalTokens(b.tokens) ? { input: total - output, output, cacheRead: 0, cacheWrite: 0 } : b.tokens,
  }
}

export function snapshot(b: Band, startedAt: number): Snapshot {
  return {
    key: taskKey(b.session, startedAt),
    started: stamp(startedAt),
    project: b.project,
    name: b.name,
    session: b.session,
    level: b.level,
    model: b.model,
    // The session's cost as /cost totals it, since its start or the last /clear.
    cost: +b.spent.toFixed(4),
    lastTurn: b.turnCosts[b.turnCosts.length - 1] ?? null,
    turns: b.turns,
    agentMs: b.busyMs,
    tokens: b.tokens,
    reuse: percent(b.reused.length, b.created.length) ?? null,
    reused: b.reused.length,
    created: b.created.length,
    callersOpen: b.openCallers.length,
    tests: testsLabel(b.tests),
  }
}

const per = (total: number, n: number) => (n > 0 ? total / n : 0)

export function markdown(s: Snapshot, t: Strings): string {
  const k = s.tokens
  const rows = [
    [t.project, s.project],
    [t.started, s.started],
    [t.model, s.model || '–'],
    [t.cost, `$${s.cost.toFixed(2)}${s.lastTurn === null ? '' : ` · ${fill(t.last, { v: `$${s.lastTurn.toFixed(2)}` })}`} · ${fill(t.avgTurn, { t: `$${per(s.cost, s.turns).toFixed(2)}` })}`],
    [t.turns, `${s.turns}`],
    [t.time, `${elapsed(s.agentMs)} · ${fill(t.avgTurn, { t: elapsed(per(s.agentMs, s.turns)) })}`],
    [t.tokens, `${fmtTokens(totalTokens(k))} (${fill(t.tokenDetail, { i: fmtTokens(k.input), o: fmtTokens(k.output), r: fmtTokens(k.cacheRead), w: fmtTokens(k.cacheWrite) })})`],
    [t.reuse, `${s.reuse === null ? '–' : `${s.reuse}%`} (${fill(t.reuseSub, { a: s.reused, b: s.created })})`],
    [t.callers, `${s.callersOpen}`],
    [t.tests, testsText(s.tests, t)],
    [t.mode, s.level],
    [t.session, `\`${s.session}\``],
  ]
  const cell = (v: string) => v.replace(/\|/g, '\\|')
  return [`## ${cell(s.name || t.untitled)}`, '', '| | |', '|---|---|', ...rows.map(([k, v]) => `| ${k} | ${cell(v ?? '')} |`)].join('\n')
}

export const CSV_HEADER = 'key,started,project,name,cost_usd,turns,agent_minutes,tokens_total,tokens_output,reuse_pct,reused,new,callers_open,tests,level,model'

const csvField = (v: string | number | null) => {
  const s = v === null ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export const csvRow = (s: Snapshot) =>
  [s.key, s.started, s.project, s.name, s.cost.toFixed(2), s.turns, (s.agentMs / 60000).toFixed(1), totalTokens(s.tokens), s.tokens.output, s.reuse, s.reused, s.created, s.callersOpen, s.tests, s.level, s.model]
    .map(csvField)
    .join(',')

// One row per session, replaced on every turn, so the file stays a table of tasks.
export function upsertCsv(existing: string, s: Snapshot): string {
  const rows = existing.split('\n').filter(line => line !== '' && !line.startsWith('key,') && !line.startsWith(`${s.key},`))
  return [CSV_HEADER, ...rows, csvRow(s)].join('\n') + '\n'
}

// 至少成功复用过一个现有函数才显示，避免只新建时显示 0%。
export const percent = (reused: number, created: number) =>
  reused === 0 ? undefined : Math.round((reused / (reused + created)) * 100)

export type WebhookRequest = { url: string; init: { method: 'POST'; headers: Record<string, string>; body: string } }

// The token travels only over HTTPS; plain http is allowed for a board on this machine.
export function webhookRequest(url: string, token: string, sendNames: boolean, row: Snapshot): WebhookRequest | { refused: 'hookInvalid' | 'hookHttps' } {
  let target: URL
  try {
    target = new URL(url)
  } catch {
    return { refused: 'hookInvalid' }
  }
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname)
  if (target.protocol !== 'https:' && !(target.protocol === 'http:' && local)) return { refused: 'hookHttps' }
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (token !== '') headers.authorization = `Bearer ${token}`
  return { url: target.href, init: { method: 'POST', headers, body: JSON.stringify(sendNames ? row : { ...row, name: '' }) } }
}
