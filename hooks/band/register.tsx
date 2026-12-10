import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { boardHtml, tasksFrom, testsText as translateTests } from './board'
import { DEFAULT_BUTTONS, buttonText, commandDraft, normalizeButtons } from './buttons'
import type { PanelButton } from './buttons'
import { fill, locale } from './i18n'
import type { Locale } from './i18n'
import type { Band } from './types'
import { windowsBoardCommand } from './windows-board.mjs'
import type { Col } from './metrics'
import {
  GREP_DEFS,
  NO_CACHE,
  NO_TOKENS,
  addCache,
  addTokens,
  addedLines,
  chipSvg,
  chipWidth,
  callsIn,
  defsIn,
  elapsed,
  fmtTokens,
  hitRate,
  hits,
  inProject,
  isCode,
  isSource,
  isTestCommand,
  mainModel,
  markdown,
  metricsSvg,
  MODEL_PATTERN,
  parseDefs,
  resume,
  snapshot,
  switchSvg,
  switchWidth,
  testCounts,
  sessionTitle,
  taskKey,
  testsLabel,
  TITLE_RECORD,
  totalTokens,
  upsertCsv,
  webhookRequest,
} from './metrics'

const LEVELS = ['off', 'hindsight', 'reuse', 'pushback', 'scout', 'hifi']
const MODES = LEVELS.slice(1)
// 主题色，只用在终端等界面；桌面端文字和悬停用软件默认色，模式颜色只画在 switchSvg 的滑块里；pushback 用橙色（claude），红色会让人以为出错。
const LEVEL_COLORS: Record<string, string> = { off: 'inactive', hindsight: 'success', reuse: 'suggestion', pushback: 'claude', scout: 'autoAccept', hifi: 'warning' }
const EMPTY: Band = {
  level: 'off',
  pending: '',
  lastLevel: 'reuse',
  model: '',
  cost: 0,
  spent: 0,
  turns: 0,
  turnCosts: [],
  tokens: NO_TOKENS,
  cache: NO_CACHE,
  busyMs: 0,
  name: '',
  project: '',
  session: '',
  transcript: '',
  reused: [],
  created: [],
  removed: [],
  openCallers: [],
  tests: { state: 'none' },
  details: false,
  buttons: [...DEFAULT_BUTTONS],
}
// The counters of one task: what a new session or /clear starts over.
const TASK = {
  spent: 0,
  turns: 0,
  turnCosts: [],
  tokens: NO_TOKENS,
  cache: NO_CACHE,
  busyMs: 0,
  name: '',
  model: '',
  reused: [],
  created: [],
  removed: [],
  openCallers: [],
  tests: { state: 'none' as const },
}
const band = atom({ plugin: '2cmd', key: 'band' } as const, EMPTY)
// State kept from an older version of the band lacks newer fields.
const load = async ($: EngineInterface): Promise<Band> => ({ ...EMPTY, ...(await read($, band)) })

// 所有更新档位的地方都用它，选择停用时保留最近选过的启用档位。
const withLevel = (b: Band, level: string, pending: string): Band => {
  const chosen = pending || level
  return { ...b, level, pending, lastLevel: chosen === 'off' ? b.lastLevel : chosen }
}

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])]
const base = (path: string) => path.replace(/\/+$/, '').split('/').pop() ?? path

// Windows sets USERPROFILE, not HOME.
const home = async ($: EngineInterface) => (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
const claudeDir = async ($: EngineInterface) => (await $.env.get('CLAUDE_CONFIG_DIR')) ?? `${await home($)}/.claude`

// `/2cmd band` (the mode tracker) leaves "off" here to hide the band. Absent flag = shown.
async function bandHidden($: EngineInterface): Promise<boolean> {
  try {
    return (await $.fs.read(`${await claudeDir($)}/.2cmd-band`)).trim() === 'off'
  } catch {
    return false
  }
}

// The level 2cmd's own hooks write. Absent flag = off.
// shortcut: the shared flag the statusline reads, so two sessions in different repos show the last switch; read the per-project flag if that matters.
async function readLevel($: EngineInterface): Promise<string> {
  const dir = await claudeDir($)
  try {
    const level = (await $.fs.read(`${dir}/.2cmd-active`)).trim()
    return LEVELS.includes(level) ? level : 'off'
  } catch {
    return 'off'
  }
}

// 点击只把选择存到这里，下次发消息时由 2cmd-mode-tracker.js 读取、应用并删除；每个会话一个文件。
const pendingFile = async ($: EngineInterface) => `${await claudeDir($)}/2cmd-pending/${await $.session.id()}`

async function readPending($: EngineInterface, level: string): Promise<string> {
  const pending = (await $.fs.read(await pendingFile($)).catch(() => '')).trim()
  return LEVELS.includes(pending) && pending !== level ? pending : ''
}

// The same commands a person types, so 2cmd's own skills and hooks stay the only logic.

type Options = { readonly [field: string]: unknown }

// The session's sidebar name. grep, because $.fs.read refuses files over 4 MiB and transcripts grow past that.
// shortcut: without grep (Windows) only a transcript under 4 MiB is read; findstr would lift that.
async function readTitle($: EngineInterface, transcript: string): Promise<string | undefined> {
  if (transcript === '') return undefined
  const grep = await $.process.run(['grep', '-F', TITLE_RECORD, transcript]).catch(() => undefined)
  const text = grep !== undefined && grep.exitCode <= 1 ? grep.stdout : await $.fs.read(transcript).catch(() => '')
  return sessionTitle(text)
}

// The model that wrote most of the session's replies, so the board can tell models apart.
async function readModel($: EngineInterface, transcript: string): Promise<string> {
  if (transcript === '') return ''
  const grep = await $.process.run(['grep', '-o', MODEL_PATTERN, transcript]).catch(() => undefined)
  return grep?.exitCode === 0 ? mainModel(grep.stdout) : ''
}

// Where Claude Code keeps the session's transcript: on managed, Team and Enterprise machines its cc-plugin-sec-default skips every classic.* hook, so no hook hands the path over.
// First the folder its rule names, then every project folder: it hashes names past 200 characters, and /cd, worktrees and /resume can put the file elsewhere.
// shortcut: with persistence off there is no file, so every turn checks every folder, read the path from the engine once it offers one.
async function findTranscript($: EngineInterface, session: string): Promise<string> {
  const projects = `${await claudeDir($)}/projects`
  const exists = (file: string) => $.fs.exists(file).catch(() => false)
  const root = await $.session.root().catch(() => '')
  const named = `${projects}/${root.replace(/[^a-zA-Z0-9]/g, '-')}/${session}.jsonl`
  if (root !== '' && (await exists(named))) return named
  const dirs = (await $.fs.list(projects).catch(() => [])).filter(d => d.kind === 'dir')
  // One at a time: thousands of checks in flight at once are slower than in turn.
  for (const dir of dirs) {
    const file = `${projects}/${dir.name}/${session}.jsonl`
    if (await exists(file)) return file
  }
  return ''
}

// Where the task ledgers and the board live.
// shortcut: ~/.config only (XDG respected); Windows would want %APPDATA%.
async function ledgerDir($: EngineInterface) {
  return `${(await $.env.get('XDG_CONFIG_HOME')) ?? `${await home($)}/.config`}/2cmd/band`
}

const ledgerFile = (dir: string, project: string) => `${dir}/${project.replace(/[^\w.-]/g, '_')}.csv`

// After every turn: the task's row in a CSV per project, and the same row to a webhook if one is set.
async function record($: EngineInterface, b: Band, options: Options, loc: Locale) {
  const { t } = loc
  const startedAt = (await $.session.usage()).startedAt
  const row = snapshot(b, startedAt)
  if (options.ledger !== false && b.project !== '') {
    const dir = await ledgerDir($)
    const file = ledgerFile(dir, b.project)
    const existing = await $.fs.read(file).catch(() => '')
    // $.fs.write creates the directory: no mkdir, which Windows does not have.
    await $.fs.write(file, upsertCsv(existing, row))
    // The board is a plain file a refresh rereads, so it is rebuilt with every row.
    await writeBoard($, dir, loc)
  }
  const url = typeof options.webhookUrl === 'string' ? options.webhookUrl.trim() : ''
  if (url !== '') {
    const token = typeof options.webhookToken === 'string' ? options.webhookToken.trim() : ''
    const request = webhookRequest(url, token, options.sendNames !== false, row)
    if ('refused' in request) {
      $.ui.status(`2Cmd: ${t[request.refused]}`)
      return
    }
    // Not awaited: a slow endpoint must never hold up the turn.
    void $.http
      .fetch(request.url, request.init)
      .then(r => $.ui.status(r.ok ? undefined : `2Cmd: ${fill(t.hookStatus, { n: r.status })}`))
      .catch(() => $.ui.status(`2Cmd: ${t.hookDown}`))
  }
}

// Builds board.html from every project's ledger.
async function writeBoard($: EngineInterface, dir: string, loc: Locale) {
  const entries = await $.fs.list(dir).catch(() => [])
  const texts = await Promise.all(entries.filter(f => f.kind === 'file' && f.name.endsWith('.csv')).map(f => $.fs.read(`${dir}/${f.name}`).catch(() => '')))
  const file = `${dir}/board.html`
  const buttons = normalizeButtons(await $.store.get('buttons'), 'claude')
  await $.fs.write(file, boardHtml(texts.flatMap(tasksFrom), await $.clock.now(), loc, undefined, { host: 'claude', buttons }))
  return file
}

// Builds the board fresh and opens it in the browser.
async function openBoard($: EngineInterface, loc: Locale) {
  const file = await writeBoard($, await ledgerDir($), loc)
  const windows = (await $.env.get('OS')) === 'Windows_NT'
  if (windows) {
    const { argv, env } = windowsBoardCommand(file)
    if ((await $.process.run(argv, { env })).exitCode !== 0) throw new Error('Could not open the Windows board')
    return
  }
  const mac = (await $.process.run(['uname'])).stdout.trim() === 'Darwin'
  await $.process.run([mac ? 'open' : 'xdg-open', file])
}

// Sets the band up for a session (level, project, task row, cost baseline); returns the definitions that exist now.
async function start($: EngineInterface): Promise<Map<string, string>> {
  const grep = await $.process.run(['git', 'grep', '--untracked', '-nE', GREP_DEFS]).catch(() => undefined)
  const level = await readLevel($)
  const pending = await readPending($, level)
  const details = (await $.store.get('details')) === true
  const buttons = normalizeButtons(await $.store.get('buttons'), 'claude')
  const repo = await $.session.repo().catch(() => null)
  const project = base(repo?.root ?? (await $.session.cwd()))
  const session = await $.session.id()
  // The cost so far is the baseline for the last turn's own cost.
  const usage = await $.session.usage().catch(() => undefined)
  const csv = usage ? await $.fs.read(ledgerFile(await ledgerDir($), project)).catch(() => '') : ''
  const key = usage ? taskKey(session, usage.startedAt) : ''
  await update($, band, b => resume({ ...withLevel({ ...EMPTY, ...b }, level, pending), details, buttons, project, session, cost: usage?.cost?.usd ?? b.cost }, csv, key))
  return grep?.exitCode === 0 ? parseDefs(grep.stdout) : new Map()
}

export const register: Register = (on, options) => {
  const loc = locale(options.language)
  const { t, widths } = loc
  const names: Record<string, string> = { off: t.modeOff, hindsight: t.hindsight, reuse: t.reuse, pushback: t.pushback, scout: t.scout, hifi: t.hifi }
  const tips: Record<string, string> = {
    on: t.tipOn,
    off: t.tipOff,
    hindsight: t.tipHindsight,
    reuse: t.tipReuse,
    pushback: t.tipPushback,
    scout: t.tipScout,
    hifi: t.tipHifi,
    level: t.tipLevel,
    fix: t.tipFix,
    commit: t.tipCommit,
    push: t.tipPush,
    copy: t.tipCopy,
    review: t.tipReview,
    audit: t.tipAudit,
    board: t.tipBoard,
    expand: t.tipExpand,
    collapse: t.tipCollapse,
  }
  // Definitions that existed when the session started: what new code can reuse.
  let known = new Map<string, string>()
  // 滑块动画的起点、终点和开始时间。桌面端刷新时可能重新加载底图并重播动画，所以滑完（0.2 秒）后要去掉起点。
  let slide = { from: '', to: '', live: true, at: 0 }

  on('session.start', async ($, e, next) => {
    known = await start($)
    // The board's Buttons page makes this command; pasting it sets the panel buttons without asking the AI.
    await $.command.register({ name: '2cmd-buttons', description: 'Set the 2Cmd panel buttons (from the board)', argumentHint: '<from the board> | reset' }).catch(() => undefined)
    return next(e)
  }).catch(($, e, next) => next(e))

  on('command.run', { command: '2cmd-buttons' }, async ($, e) => {
    const args = e.args.trim()
    let value: unknown = []
    if (args !== 'reset' && args !== '') {
      try {
        value = JSON.parse(args)
      } catch {
        return { text: `2Cmd: ${t.btnInvalid}`, isTextDisplayOnly: true as const }
      }
    }
    const buttons = normalizeButtons(value, 'claude')
    await $.store.set('buttons', buttons)
    await update($, band, b => ({ ...EMPTY, ...b, buttons }))
    await writeBoard($, await ledgerDir($), loc).catch(() => undefined)
    return { text: `2Cmd: ${t.btnApplied}`, isTextDisplayOnly: true as const }
  })

  // /clear, /resume and /branch go on under another session id with an empty band and no session.start, so the band
  // showed "off" until the first turn ended. Set it up again once one of them has moved the session.
  // Only these commands: the engine labels a command's output with every plugin its hook chain ran through, so a hook on
  // every command printed "2cmd+<plugin>:" before other plugins' commands.
  // shortcut: after /clear, 2cmd-activate.js may reset the flag to the default level after this, so a level switched
  // before /clear can show until the first turn ends; a session skips a plugin's classic.SessionStart hook, the one later point.
  on('command.run', { command: ['clear', 'resume', 'branch'] }, async ($, e, next) => {
    const session = await $.session.id()
    const result = await next(e)
    if ((await $.session.id()) !== session) known = await start($).catch(() => known)
    return result
  }).catch(($, e, next) => next(e))

  // /clear starts a new task: the counters start over, the cost baseline stays.
  on('session.end', async ($, e, next) => {
    if (e.reason === 'clear') await update($, band, b => ({ ...EMPTY, ...b, ...TASK }))
    return next(e)
  }).catch(($, e, next) => next(e))

  // The first prompt names the task until the session has a sidebar name.
  on('prompt.submit', async ($, e, next) => {
    const text = e.text.trim()
    if (e.origin.kind !== 'plugin' && text !== '' && !text.startsWith('/')) {
      const name = (text.split('\n')[0] ?? '').slice(0, 60)
      await update($, band, b => (b.name === '' ? { ...EMPTY, ...b, name } : b))
    }
    if ((await load($)).pending === '') return next(e)
    const result = await next(e)
    // 钩子已经处理完这条消息：按实际文件更新，钩子没运行时仍显示等待生效。
    const level = await readLevel($)
    const pending = await readPending($, level)
    await update($, band, b => withLevel({ ...EMPTY, ...b }, level, pending))
    return result
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    if (e.tool === 'Bash') {
      const ran = await next(e)
      if (ran.deny === undefined && isTestCommand(e.command)) {
        const tests = { state: ran.isError ? ('fail' as const) : ('pass' as const), ...testCounts(ran.text ?? '') }
        await update($, band, b => ({ ...b, tests }))
      }
      return ran
    }

    if (e.tool !== 'Edit' && e.tool !== 'Write') return next(e)

    const file = e.file_path
    // A scratch script outside the project is never reused or called by it (#1300).
    const repo = await $.session.repo().catch(() => null)
    if (!inProject(file, repo?.root ?? (await $.session.cwd()))) return next(e)
    const before = e.tool === 'Write' ? await $.fs.read(file).catch(() => '') : e.old_string
    const after = e.tool === 'Write' ? e.content : e.new_string
    const ran = await next(e)
    if (ran.deny !== undefined || ran.isError) return ran

    const oldDefs = defsIn(file, before)
    const newDefs = defsIn(file, after)
    // 没读到已有函数时（比如不在 Git 仓库里），算不出复用率，也不记新建，避免误报 0%。
    const created = known.size > 0 && isSource(file) ? newDefs.filter(n => !oldDefs.includes(n)) : []
    const removed = oldDefs.filter(n => !newDefs.includes(n))
    const reused = isSource(file) ? callsIn(addedLines(before, after), known, newDefs) : []

    await update($, band, b => ({
      ...b,
      reused: union(b.reused, reused),
      created: union(b.created, created),
      removed: union(b.removed, removed),
      tests: isCode(file) && b.tests.state !== 'none' ? { ...b.tests, state: 'stale' as const } : b.tests,
    }))

    return ran
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    const used = e.usage
    if (e.agentId !== undefined) {
      // A subagent's tokens count; its cost is already in the session cost the main turn reads.
      if (used) await update($, band, b => ({ ...EMPTY, ...b, tokens: addTokens(b.tokens ?? NO_TOKENS, used) }))
      return next(e)
    }

    const usage = await $.session.usage()
    const turns = await $.session.turns()
    const level = await readLevel($)
    const pending = await readPending($, level)
    const { removed, transcript: saved } = await load($)
    const session = await $.session.id()
    // Here, not at start: the first turn writes the file, and a new id (/clear, /resume) or a move (/cd, a worktree) changes it.
    const kept = base(saved) === `${session}.jsonl` && (await $.fs.exists(saved).catch(() => false))
    const transcript = kept ? saved : await findTranscript($, session)
    const title = await readTitle($, transcript)
    const model = await readModel($, transcript)

    // A removed or renamed definition that is not defined again but still called somewhere.
    // shortcut: name match with git grep, so a same-named call in another module counts too.
    const stillRemoved: string[] = []
    const open: string[] = []
    for (const name of removed) {
      const grep = await $.process.run(['git', 'grep', '--untracked', '-nw', '-e', name]).catch(() => undefined)
      const rows = hits(grep?.stdout ?? '')
      if (rows.some(r => defsIn(r.file, r.text.trimStart()).includes(name))) continue
      const call = new RegExp(`(?<![\\w$])${name.replace(/\$/g, '\\$')}\\s*\\(`)
      const refs = rows.filter(r => call.test(r.text)).map(r => `${r.file}:${r.line}`)
      if (refs.length > 0) {
        stillRemoved.push(name)
        open.push(...refs)
      }
    }

    const b = await update($, band, x => {
      const b = { ...EMPTY, ...x }
      const cost = usage.cost?.usd ?? b.cost
      // A cost below the baseline means the engine started its ledger over.
      const turn = cost >= b.cost ? cost - b.cost : cost
      return {
        ...withLevel(b, level, pending),
        transcript,
        cost,
        // Cost and turns are the session's own totals, so a reload or a second band never starts them over.
        spent: usage.cost?.usd ?? b.spent + turn,
        turns,
        turnCosts: [...b.turnCosts, turn].slice(-20),
        tokens: used ? addTokens(b.tokens, used) : b.tokens,
        cache: used ? addCache(b.cache, used) : b.cache,
        busyMs: b.busyMs + e.durationMs,
        name: title ?? b.name,
        model: model || b.model,
        removed: stillRemoved,
        openCallers: open,
      }
    })
    await record($, b, options, loc).catch(() => $.ui.status(`2Cmd: ${t.ledgerFail}`))

    return next(e)
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await bandHidden($))) return next(e)
    // Other mods share this slot: draw theirs below ours instead of replacing it.
    // next(e) rejects only when nothing answers beneath (the test harness): the band still draws.
    const below = await next(e).catch(() => undefined)

    const b = await load($)
    const shown = b.pending || b.level
    const live = b.pending === ''
    const now = await $.clock.now()
    if (shown !== slide.to) slide = { from: slide.to || shown, to: shown, live, at: now }
    else if (live !== slide.live || now - slide.at > 300) slide = { ...slide, from: shown, live }
    const startedAt = (await $.session.usage().catch(() => undefined))?.startedAt ?? now
    const avg = b.turns > 0 ? b.spent / b.turns : 0
    const last = b.turnCosts[b.turnCosts.length - 1]

    const setLevel = async (level: string) => {
      const { level: current } = await load($)
      const pending = level === current ? '' : level
      try {
        // 先写文件再更新面板；$.fs 不能删除文件，所以用空内容表示取消。
        await $.fs.write(await pendingFile($), pending)
      } catch {
        $.ui.toast(`2Cmd: ${t.saveFail}`)
        return
      }
      await update($, band, x => withLevel({ ...EMPTY, ...x }, x.level, pending))
    }
    const toggle = async () => {
      await update($, band, x => ({ ...x, details: !x.details }))
      await $.store.set('details', !b.details)
    }
    // A button never sends: a command goes before the draft, any other text at the cursor.
    const put = async (text: string) => {
      const { text: draft } = await $.prompt.read()
      const command = commandDraft(text, draft)
      await $.prompt.fill(command === undefined ? { text, mode: 'insert' } : { text: command })
    }
    const board = () => openBoard($, loc).catch(() => $.ui.toast(`2Cmd: ${t.boardFail}`))
    const copy = async () => {
      const done = await $.ui.copy({ text: markdown(snapshot(await load($), startedAt), t), surface: e.surface })
      $.ui.toast(done.isCopied ? t.copied : fill(t.copyFail, { r: done.reason }))
    }

    const { Box, Text, Button } = $.ui.resolve(e)
    // bodyColumns counts terminal cells; a graphical surface draws Buttons wider than their cells, so a row sized to it wraps there.
    const width = e.surface === 'terminal' ? e.props.bodyColumns : undefined
    // No frame of our own: on the desktop the host already draws one around this area, and a second looked doubled.
    const stack = (mine: NonNullable<typeof below>) => (below ? <Box flexDirection="column">{mine}{below}</Box> : mine)

    // 桌面端自己决定说明卡片的位置和宽度，不占行；下面的定位只用于其他界面，并为它们预留两行。
    // Collapsed in a terminal, the band sits right on the prompt: no rows kept for hover tips, so no tips.
    const bare = !b.details && e.surface !== 'desktop'
    const tip = (id: string, button: any) => bare ? <Box key={`tip-${id}`}>{button}</Box> : (
      <Box key={`tip-${id}`}>
        {button}
        <Box
          position="absolute"
          bottom={-2}
          {...([...LEVELS, 'on', 'level'].includes(id) ? { left: 0 } : { right: 0 })}
          width={48}
          height={2}
          display="none"
          hover={{ display: 'flex' }}
        >
          <Text dimColor>{tips[id]}</Text>
        </Box>
      </Box>
    )
    const labels: Record<string, string> = { fix: t.reviewFix, commit: t.reviewCommit, push: t.reviewPush, copy: t.copy, review: t.review, audit: t.audit, tool: t.toolReview }
    const hints: Record<string, string> = { fix: t.tipFix, commit: t.tipCommit, push: t.tipPush, copy: t.tipCopy, review: t.tipReview, audit: t.tipAudit, tool: t.tipTool }
    const shownButtons = (b.buttons ?? DEFAULT_BUTTONS)
    const actions = shownButtons.flatMap((button: PanelButton, i) => {
      const text = buttonText(button, 'claude')
      if (button.kind === 'none' || (button.kind !== 'copy' && text === undefined)) return []
      // A built-in keeps its own key; a second copy of it or a custom button gets the slot's.
      const id = button.kind !== 'prompt' && shownButtons.findIndex(x => x.kind === button.kind) === i ? button.kind : `button${i}`
      // A custom button's hint is the start of its text.
      tips[id] = button.kind === 'prompt' ? `${(button.text ?? '').slice(0, 40)}${(button.text ?? '').length > 40 ? '…' : ''}` : hints[button.kind] ?? ''
      const label = button.kind === 'prompt' ? button.label ?? '' : labels[button.kind] ?? ''
      return [{ kind: button.kind, node: tip(id, <Button key={id} plain label={label} onPress={button.kind === 'copy' ? copy : () => put(text ?? '')} />) }]
    })
    const tipRows = e.surface === 'desktop' ? null : <Box key="tips" height={2} />

    const testsText =
      b.tests.state === 'pass'
        ? `✓ ${b.tests.passed ?? ''} ${t.passed}`
        : b.tests.state === 'fail'
          ? `✗ ${b.tests.failed ?? ''} ${t.failed}`
          : b.tests.state === 'stale'
            ? t.untested
            : ''
    const testsColor = b.tests.state === 'pass' ? 'success' : b.tests.state === 'fail' ? 'error' : undefined
    const hasOpen = b.openCallers.length > 0

    // 绝对定位不占位置；放在按钮前面，所以画在按钮下层。按钮可能比所在行高，所以上下居中，不能只对齐顶部。
    const behind = (source: string, imageWidth: number) => {
      if (e.surface !== 'desktop') return null
      const { Svg } = $.ui.resolve(e)
      return (
        <Box key="track" position="absolute" top={0} bottom={0} left={0} flexDirection="row" alignItems="center">
          <Svg source={source} width={imageWidth} height={28} alt={`${live ? t.current : t.pending}: ${names[shown] ?? shown}`} />
        </Box>
      )
    }

    if (!b.details) {
      const mode = MODES.indexOf(shown)
      return stack(
        <Box flexDirection="column" width={width}>
        {/* 桌面端按钮自带内边距，间隔 1 就够，省下的位置让最右边的按钮不被截掉。 */}
        <Box flexDirection="row" alignItems="center" gap={e.surface === 'desktop' ? 1 : 2} width={width}>
          {/* A click opens the four levels: one click, one turn, no stops on levels nobody wanted. */}
          {/* 桌面端用和滑块一样的背景；其他界面显示不了背景，用圆点。 */}
          <Box key="chip" flexDirection="row" alignItems="center">
            {mode >= 0 && behind(chipSvg(widths, mode, live), chipWidth(widths, mode))}
            {tip('level', <Button key="level" plain onPress={toggle}>
              <Text color={e.surface === 'desktop' ? undefined : LEVEL_COLORS[shown]}>{e.surface === 'desktop' ? '' : '● '}{names[shown] ?? shown}</Text>
            </Button>)}
          </Box>
          {/* 数字不换行：这一组不被挤窄，每项只占一行；位置不够时由右边的空白让出。 */}
          <Box key="metrics" flexDirection="row" alignItems="center" gap={2} flexShrink={0}>
            {!live && <Text dimColor wrap="truncate-end">{t.pending}</Text>}
            <Text wrap="truncate-end">${b.spent.toFixed(2)}</Text>
            {last !== undefined && <Text dimColor wrap="truncate-end">{fill(t.last, { v: `$${last.toFixed(2)}` })}</Text>}
            <Text dimColor wrap="truncate-end">{elapsed(b.busyMs)}</Text>
            {hasOpen && <Text color="warning" wrap="truncate-end">⚠ {fill(t.callersWarn, { n: b.openCallers.length })}</Text>}
            {testsText !== '' && (
              <Text color={testsColor} dimColor={b.tests.state === 'stale'} wrap="truncate-end">
                {testsText}
              </Text>
            )}
          </Box>
          <Box flexGrow={1} />
          {/* 收起时位置不够，不放复制。 */}
          {actions.filter(a => a.kind !== 'copy').map(a => a.node)}
          {tip('board', <Button key="board" plain label={t.board} onPress={board} />)}
          {tip('expand', <Button key="details" plain label={t.expand} onPress={toggle} />)}
        </Box>
        </Box>
      )
    }

    // Only columns that say something; callers and tests appear once there is something to report.
    const cols: Col[] = [
      { key: 'cost', label: t.cost, value: `$${b.spent.toFixed(2)}`, sub: last === undefined ? '' : fill(t.costSub, { last: `$${last.toFixed(2)}`, avg: `$${avg.toFixed(2)}` }) },
      { key: 'tokens', label: t.tokens, value: fmtTokens(totalTokens(b.tokens)), sub: fill(t.turnsN, { n: b.turns }) },
      // 平均值只算面板记录到的轮数，所以写明是几轮。
      {
        key: 'cache',
        label: t.cache,
        value: b.cache.last === null ? '–' : `${b.cache.last}%`,
        sub: b.cache.turns > 0 ? fill(t.cacheSub, { n: b.cache.turns, v: hitRate(b.cache.read, b.cache.input) }) : '',
      },
      { key: 'time', label: t.time, value: elapsed(b.busyMs), sub: b.turns > 0 ? fill(t.avgTurn, { t: elapsed(b.busyMs / b.turns) }) : '' },
    ]
    if (hasOpen) {
      cols.push({ key: 'callers', label: t.callers, value: `${b.openCallers.length}`, sub: b.openCallers.slice(0, 2).join(', '), tone: 'warning' })
    }
    if (b.tests.state !== 'none') {
      cols.push({
        key: 'tests',
        label: t.tests,
        value: translateTests(testsLabel(b.tests), t),
        sub: b.tests.state === 'pass' ? t.afterChange : b.tests.state === 'fail' ? t.lastRun : t.changedSince,
        tone: b.tests.state === 'pass' ? 'success' : b.tests.state === 'fail' ? 'error' : undefined,
      })
    }

    let metrics = (
      <Box flexDirection="column">
        <Text dimColor wrap="truncate-end">
          {'─'.repeat(e.props.bodyColumns)}
        </Text>
        <Box flexDirection="row" gap={2}>
          {cols.map(c => (
            // Off the terminal the columns share the row; a width in cells would leave most of it empty and cut the text.
            <Box key={c.key} flexDirection="column" {...(width === undefined ? { flexGrow: 1 } : { width: Math.max(10, Math.floor(width / cols.length) - 2) })}>
              <Text dimColor>{c.label}</Text>
              <Text bold color={c.tone}>
                {c.value}
              </Text>
              <Text dimColor wrap="truncate-end">
                {c.sub}
              </Text>
            </Box>
          ))}
        </Box>
      </Box>
    )
    // Text glyphs make broken lines in the desktop's proportional font; an SVG draws real ones.
    if (e.surface === 'desktop') {
      const { Svg } = $.ui.resolve(e)
      metrics = <Svg source={metricsSvg(cols, b.turnCosts)} alt={cols.map(c => `${c.label} ${c.value}`).join(', ')} />
    }

    return stack(
      // The desktop's SVG draws its own line at the top, which would touch the buttons without the gap.
      <Box flexDirection="column" width={width} gap={e.surface === 'desktop' ? 1 : 0}>
        <Box flexDirection="row" alignItems="center" gap={1}>
          {/* 开关上写的是点了会做什么，不是当前状态。 */}
          {shown === 'off'
            ? tip('on', <Button key="power" plain label={t.turnOn} onPress={() => setLevel(b.lastLevel)} />)
            : tip('off', <Button key="power" plain label={t.turnOff} onPress={() => setLevel('off')} />)}
          {/* 四选一：桌面端在按钮下面垫一张滑块底图，按钮大小不变；其他界面保持原样。 */}
          <Box
            key="levels"
            flexDirection="row"
            alignItems="center"
            gap={e.surface === 'desktop' ? 0 : 1}
          >
            {behind(switchSvg(widths, MODES.indexOf(slide.from), MODES.indexOf(slide.to), live), switchWidth(widths))}
            {MODES.map(level => (
              tip(level, <Button
                key={`level-${level}`}
                label={names[level] ?? level}
                {...(level === shown
                  ? e.surface === 'desktop' ? { plain: true as const } : { variant: 'primary' as const }
                  : { plain: true as const, dimColor: true })}
                onPress={() => setLevel(level)}
              >
                <Text color={e.surface === 'desktop' ? undefined : LEVEL_COLORS[level]} bold={level === shown}>{names[level] ?? level}</Text>
              </Button>)
            ))}
          </Box>
          {!live && <Text dimColor>{t.pending}</Text>}
          <Box flexGrow={1} />
          {actions.map(a => a.node)}
          {tip('board', <Button key="board" plain label={t.board} onPress={board} />)}
          {tip('collapse', <Button key="details" plain label={t.collapse} onPress={toggle} />)}
        </Box>
        {tipRows}
        {metrics}
      </Box>
    )
  }).catch(($, e, next) => next(e))
}
