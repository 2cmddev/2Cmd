import { expect, mock, test } from 'claude-code/testing'

import { boardHtml } from '../hooks/band/board'
import { LANGUAGES, fill, locale } from '../hooks/band/i18n'
import { chipSvg as chip, switchSvg as track_, switchWidth } from '../hooks/band/metrics'

const widths = locale('zh-Hans').widths
const switchSvg = (from: number, to: number, live = true) => track_(widths, from, to, live)
const chipSvg = (mode: number, live: boolean) => chip(widths, mode, live)

test('收起和展开时，每个按钮都有对应的悬停说明', { options: { language: 'zh-Hans' } }, async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const sent: string[] = []
  on('command.run', ($, e) => {
    sent.push(e.args)
    return { text: '' }
  })
  // 用内存模拟文件；prompt.submit 在底层模拟 2cmd-mode-tracker.js 应用选择。
  const flag = '/home/u/.claude/.2cmd-active'
  const pendingPath = '/home/u/.claude/2cmd-pending/s1'
  const files: Record<string, string> = {}
  on('env.get', ($, e) => ({ value: e.name === 'HOME' ? '/home/u' : undefined }))
  on('session.id', () => ({ value: 's1' }))
  on('session.turns', () => ({ value: 1 }))
  on('session.usage', () => ({ value: { startedAt: 0, cost: { usd: 0 } } }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.list', () => ({ value: [] }))
  on('process.run', () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }) as never)
  on('fs.read', ($, e) => (e.path in files ? { value: files[e.path] } : { deny: 'missing' }) as never)
  on('fs.write', ($, e) => {
    files[e.path] = e.text
    return { value: undefined }
  })
  on('turn.complete', () => ({ text: '' }))
  on('prompt.submit', ($, e) => {
    if (files[pendingPath]) files[flag] = files[pendingPath]
    delete files[pendingPath]
    return { text: e.text }
  })
  const props = { hasSurvey: false, isWorking: false, maxRows: 12, bodyColumns: 100, scroll: { offset: 0, bodyRows: 12 }, view: {} }
  const ui = await $.ui.mount({ plugin: '2cmd', surface: 'desktop', component: 'AbovePrompt', props })
  // The desktop draws its own frame around this area; a second one of ours looked doubled.
  expect((await ui.findAll({ type: 'Box' })).some((box: any) => box.props.borderStyle)).toBe(false)
  const check = async (ids: string[]) => {
    expect((await ui.findAll({ type: 'Button' })).length).toBe(ids.length)
    // find() 不返回元素自己的 hover，只有 children 里的完整元素才有。
    const all: any[] = []
    const walk = (nodes: any[] = []) => nodes.forEach(n => { if (n && typeof n === 'object') { all.push(n); walk(n.children) } })
    for (const box of await ui.findAll({ type: 'Box' })) walk(box.children)
    const at = (key: string) => all.find(n => n.props?.key === key)
    for (const id of ids) {
      const [button, text] = at(`tip-${id}`).children
      expect(button.type).toBe('Button')
      expect(text.props.display).toBe('none')
      expect(text.props.position).toBe('absolute')
      expect(text.hover).toEqual({ display: 'flex' })
      expect(text.children[0].children[0].length > 0).toBe(true)
      // 桌面端的说明卡片一行约 23 个汉字，英文、数字和空格按半个字算，超过就会换行。
      const width = [...text.children[0].children[0]].reduce((n: number, c: any) => n + (c < '\u0080' ? 0.5 : 1), 0)
      expect(width <= 23).toBe(true)
    }
    // 悬停时，没选中的档位显示自己的颜色；选中的保留条纹，其他按钮不变。
    const colors: Record<string, string> = { lite: '#45a16b80', full: '#598ad980', ultra: '#d9775780', scout: '#9a73d980' }
    for (const id of ids) {
      const picked = at(`level-${id}`)?.props.plain === true && at(`level-${id}`)?.props.dimColor !== true
      expect(at(`tip-${id}`).hover).toEqual(id in colors && !picked ? { backgroundColor: colors[id] } : undefined)
    }
    // 桌面端的说明浮在面板外，不能再留空行。
    expect(at('tips')).toBeUndefined()
  }
  await check(['level', 'review', 'audit', 'board', 'expand'])
  // 收起且停用时，没有圆点和背景。
  expect((await ui.find({ key: 'level' }))?.text).toBe('停用')
  expect(await ui.find({ key: 'track' })).toBeUndefined()
  await ui.press({ key: 'details' })
  await check(['on', 'lite', 'full', 'ultra', 'scout', 'copy', 'review', 'audit', 'board', 'collapse'])
  for (const [key, label] of [['copy', '复制'], ['review', '审查'], ['audit', '全审'], ['board', '看板'], ['details', '收起']]) {
    expect((await ui.find({ key }))?.props.label).toBe(label)
  }
  // 底图不占位置，没有撑高面板的边框；切换档位后，滑块从旧位置滑到新位置。
  expect((await ui.find({ key: 'levels' }))?.props.borderStyle).toBeUndefined()
  expect((await ui.find({ key: 'track' }))?.props.position).toBe('absolute')
  expect((await ui.find({ key: 'track' }))?.props.bottom).toBe(0)
  expect((await ui.find({ key: 'track' }))?.props.alignItems).toBe('center')
  const track = async () => (await ui.findAll({ type: 'Svg' })).find(x => /^(当前状态|下条消息生效): /.test(String(x.props.alt)))?.props
  // 花费、Token、缓存命中率和用时固定显示；没有缓存数据时显示 –，不能写成 0%。
  const stats = (await ui.findAll({ type: 'Svg' })).find(x => String(x.props.alt).includes('花费'))?.props
  expect(stats?.alt).toBe('花费 $0.00, Token 0, 缓存命中率 –, AI 用时 0s')
  const power = async () => (await ui.find({ key: 'power' }))?.props.label
  const waiting = async () => (await ui.find({ type: 'Text', text: /下条消息生效/ })) !== undefined
  const send = () => $.prompt.submit({ text: '继续', origin: { kind: 'human' } } as never)
  // 停用时没有滑块，按钮写“启用”。
  expect((await track())?.source).toBe(switchSvg(-1, -1))
  expect((await track())?.alt).toBe('当前状态: 停用')
  expect(await power()).toBe('启用')

  // 点“启用”：没有记录时选 full。不发消息，斜纹不动，等下条消息生效。
  await ui.press({ key: 'power' })
  expect(files[pendingPath]).toBe('full')
  expect((await track())?.source).toBe(switchSvg(-1, 1, false))
  expect((await track())?.alt).toBe('下条消息生效: 不造车')
  expect(await power()).toBe('停用')
  expect(await waiting()).toBe(true)
  await check(['off', 'lite', 'full', 'ultra', 'scout', 'copy', 'review', 'audit', 'board', 'collapse'])

  // AI 完成当前这一轮，不会让面板跳回旧档位。
  await $.turn.complete({ answer: '', durationMs: 1000 } as never)
  expect((await track())?.alt).toBe('下条消息生效: 不造车')

  // 发送消息后生效：斜纹开始流动，但不重播滑动。
  await send()
  expect((await track())?.source).toBe(switchSvg(1, 1))
  expect((await track())?.alt).toBe('当前状态: 不造车')
  expect(await waiting()).toBe(false)

  // 反复切换只保留最后一次；切回当前档位就取消。
  await ui.press({ key: 'level-ultra' })
  expect((await track())?.source).toBe(switchSvg(1, 2, false))
  await ui.press({ key: 'level-full' })
  expect(files[pendingPath]).toBe('')
  expect(await waiting()).toBe(false)
  expect((await track())?.source).toBe(switchSvg(2, 1))
  // 滑完后再发消息，面板刷新时底图里不能还有滑动动画，否则会重播，看起来像抖动。
  await clock.advance(1000)
  await send()
  await ui.redraw({ ...props, isWorking: true })
  expect((await track())?.source).toBe(switchSvg(1, 1))
  await ui.redraw(props)
  expect((await track())?.source).toBe(switchSvg(1, 1))
  await ui.press({ key: 'level-ultra' })
  for (const [level, color] of [['lite', 'success'], ['full', 'suggestion'], ['ultra', 'claude'], ['scout', 'autoAccept']]) {
    const button = await ui.find({ key: `level-${level}` })
    const text = button?.children[0] as any
    expect(text.props.color).toBe(color)
    expect(Boolean(text.props.bold)).toBe(level === 'ultra')
    expect(button?.props.dimColor).toBe(level === 'ultra' ? undefined : true)
  }
  await send()

  // 停用也等下条消息生效；再启用时恢复停用前的 ultra。
  await ui.press({ key: 'power' })
  expect((await track())?.source).toBe(switchSvg(2, -1, false))
  expect((await track())?.alt).toBe('下条消息生效: 停用')
  await send()
  expect((await track())?.alt).toBe('当前状态: 停用')
  await ui.press({ key: 'power' })
  expect(files[pendingPath]).toBe('ultra')
  expect(sent).toEqual([])

  // 收起后也会提示。
  await ui.press({ key: 'details' })
  expect(await waiting()).toBe(true)
  // 收起后用同样的斜纹背景：等待时不动，生效后流动，没有圆点。
  expect((await ui.find({ key: 'level' }))?.text).toBe('唱反调')
  expect((await track())?.source).toBe(chipSvg(2, false))
  expect(chipSvg(2, false)).not.toContain('@keyframes')
  await send()
  expect((await track())?.source).toBe(chipSvg(2, true))
  expect((await track())?.alt).toBe('当前状态: 唱反调')
  expect(chipSvg(2, true)).toContain('1.6s linear infinite')

  // 只有启用时才有滑块和流动斜纹；刚启用时直接出现，不从别处滑过来；支持减少动态效果。
  for (const level of [-1, 0, 1, 2, 3]) {
    expect(switchSvg(level, level).includes('1.6s linear infinite')).toBe(level >= 0)
    expect(switchSvg(level, level).includes('class="k"')).toBe(level >= 0)
    expect(switchSvg(level, level)).not.toContain('stroke')
    expect(switchSvg(level, level)).toContain('prefers-reduced-motion:reduce){.k,.m{animation:none}}')
  }
  expect(switchSvg(1, 1, false)).not.toContain('@keyframes m')
  expect(switchSvg(-1, 2)).not.toContain('@keyframes s')
  expect(switchSvg(0, 2)).toContain('@keyframes s')
  for (const svg of [switchSvg(-1, -1), switchSvg(2, -1), switchSvg(-1, 0)]) expect(svg).not.toContain('NaN')
  // 滑块比按钮左右各窄 1 像素。
  expect(switchSvg(0, 0)).toContain(`x="1" width="${(widths[0] ?? 0) + 18}"`)
  await ui.unmount()
})

test('11 种语言的文字和占位符齐全，未知语言显示英文', () => {
  expect(LANGUAGES).toEqual(['en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'vi'])
  const en = locale('en').t
  const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort()
  for (const language of LANGUAGES) {
    const { t, widths } = locale(language)
    expect(Object.keys(t)).toEqual(Object.keys(en))
    expect(widths.length).toBe(4)
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(t[key].trim().length > 0).toBe(true)
      expect(holes(t[key])).toEqual(holes(en[key]))
      // 悬停说明一行约 23 个汉字，其他文字按半个字算。
      if (key.startsWith('tip')) expect([...t[key]].reduce((n, c) => n + (c > '\u2e7f' ? 1 : 0.5), 0) <= 23).toBe(true)
    }
    const html = boardHtml([], 0, locale(language))
    expect(html).toContain(`<html lang="${language}"`)
    expect(html).toContain(`<title>2Cmd · ${t.board}</title>`)
    expect(html).not.toContain('undefined')
  }
  for (const language of [undefined, 'xx', 'toString', 3]) expect(locale(language).lang).toBe('en')
  expect(fill('{a} {b}', { a: 0 })).toBe('0 {b}')
})

for (const language of [undefined, ...LANGUAGES]) {
  test(`面板使用所选语言：${language ?? '默认英文'}`, { options: language ? { language } : {} }, async ($, on) => {
    mock.clock(on)
    mock.store(on)
    const { t, widths } = locale(language)
    const props = { hasSurvey: false, isWorking: false, maxRows: 12, bodyColumns: 100, scroll: { offset: 0, bodyRows: 12 }, view: {} }
    const ui = await $.ui.mount({ plugin: '2cmd', surface: 'desktop', component: 'AbovePrompt', props })
    expect((await ui.find({ key: 'level' }))?.text).toBe(t.modeOff)
    await ui.press({ key: 'details' })
    for (const [key, label] of [['power', t.turnOn], ['level-lite', t.lite], ['level-full', t.full], ['level-ultra', t.ultra], ['level-scout', t.scout], ['copy', t.copy], ['review', t.review], ['audit', t.audit], ['board', t.board], ['details', t.collapse]]) {
      expect((await ui.find({ key }))?.props.label).toBe(label)
    }
    const svgs = (await ui.findAll({ type: 'Svg' })).map(x => x.props)
    expect(svgs.find(x => String(x.alt).startsWith(t.current))?.width).toBe(switchWidth(widths))
    expect(svgs.find(x => String(x.alt).startsWith(t.cost))?.alt).toBe(`${t.cost} $0.00, ${t.tokens} 0, ${t.cache} –, ${t.time} 0s`)
    await ui.unmount()
  })
}

for (const isRepo of [true, false]) {
  test(`${isRepo ? '有数据时显示复用率' : '没读到已有函数时不显示复用率'}，命中率不算子任务`, { options: { language: 'zh-Hans' } }, async ($, on) => {
    mock.clock(on)
    mock.store(on)
    on('env.get', ($, e) => ({ value: e.name === 'HOME' ? '/home/u' : undefined }))
    on('session.id', () => ({ value: 's1' }))
    on('session.repo', () => ({ value: { root: '/repo' } }) as never)
    on('session.turns', () => ({ value: 2 }))
    on('session.usage', () => ({ value: { startedAt: 0, cost: { usd: 1 } } }) as never)
    on('fs.read', () => ({ deny: 'missing' }) as never)
    on('fs.write', () => ({ value: undefined }))
    on('fs.exists', () => ({ value: false }))
    on('fs.list', () => ({ value: [] }))
    on('process.run', ($, e) => ({ value: isRepo && e.argv.includes('-nE') ? { exitCode: 0, stdout: 'src/money.ts:1:export function toCents(x) {\n', stderr: '' } : { exitCode: 1, stdout: '', stderr: '' } }) as never)
    on('session.start', ($, e) => ({ cwd: e.cwd }))
    on('turn.complete', () => ({ text: '' }))
    on('tool.call', () => ({ result: {}, text: '' }) as never)
    await $.session.start({ cwd: '/repo', surface: null } as never)
    const content = 'export function a() { return toCents(1) }\nexport function b() { return 2 }\nexport function c() { return 3 }\n'
    await $.tool.call({ tool: 'Write', file_path: '/repo/src/new.ts', content } as never)
    const turn = (read: number, agentId?: string) =>
      $.turn.complete({ answer: '', durationMs: 1000, agentId, usage: { input_tokens: 100 - read, output_tokens: 5, cache_read_input_tokens: read, cache_creation_input_tokens: 0 } } as never)
    await turn(92)
    await turn(10, 'agent-1')
    const props = { hasSurvey: false, isWorking: false, maxRows: 12, bodyColumns: 100, scroll: { offset: 0, bodyRows: 12 }, view: {} }
    const ui = await $.ui.mount({ plugin: '2cmd', surface: 'desktop', component: 'AbovePrompt', props })
    await ui.press({ key: 'details' })
    const stats = (await ui.findAll({ type: 'Svg' })).find(x => String(x.props.alt).startsWith('花费'))?.props
    expect(stats?.alt).toBe(`花费 $1.00, Token 210, 缓存命中率 92%, AI 用时 1s${isRepo ? ', 复用率 25%' : ''}`)
    expect(stats?.source).toContain('>1 轮平均 92%<')
    expect(String(stats?.source).includes('>复用 1 · 新建 3<')).toBe(isRepo)
    await ui.unmount()
  })
}

test('终端里收起时面板贴着输入框：不留提示行，也不画悬停说明；展开后都在', { options: { language: 'zh-Hans' } }, async ($, on) => {
  mock.clock(on)
  mock.store(on)
  on('env.get', ($, e) => ({ value: e.name === 'HOME' ? '/home/u' : undefined }))
  on('session.id', () => ({ value: 's1' }))
  on('session.turns', () => ({ value: 1 }))
  on('session.usage', () => ({ value: { startedAt: 0, cost: { usd: 0 } } }) as never)
  on('fs.exists', () => ({ value: false }))
  on('fs.list', () => ({ value: [] }))
  on('process.run', () => ({ value: { exitCode: 1, stdout: '', stderr: '' } }) as never)
  on('fs.read', () => ({ deny: 'missing' }) as never)
  on('fs.write', () => ({ value: undefined }))
  const props = { hasSurvey: false, isWorking: false, maxRows: 12, bodyColumns: 100, scroll: { offset: 0, bodyRows: 12 }, view: {} }
  const ui = await $.ui.mount({ plugin: '2cmd', surface: 'terminal', component: 'AbovePrompt', props })
  const nodes = async () => {
    const all: any[] = []
    const walk = (list: any[] = []) => list.forEach(n => { if (n && typeof n === 'object') { all.push(n); walk(n.children) } })
    for (const box of await ui.findAll({ type: 'Box' })) { all.push(box); walk(box.children) }
    return all
  }
  let all = await nodes()
  expect(all.some(n => n.props?.key === 'tips')).toBe(false)
  expect(all.some(n => n.props?.display === 'none' && n.hover)).toBe(false)
  await ui.press({ key: 'details' })
  all = await nodes()
  expect(all.some(n => n.props?.key === 'tips')).toBe(true)
  expect(all.some(n => n.props?.display === 'none' && n.hover)).toBe(true)
})
