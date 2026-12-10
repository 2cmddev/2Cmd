// Builds board.js and bundle.json from the Claude plugin, so dsh/ can be installed on its own: node dsh/build.mjs
// Run it after changing the board, the language packs, the rules or the review and audit skills.
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
import { pathToFileURL } from 'node:url'
import { SETTINGS } from './settings-text.mjs'

const LANGUAGES = ['en', 'zh-Hans', 'zh-Hant', 'ja', 'ko', 'es', 'fr', 'de', 'pt', 'ru', 'vi']
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

// The board's own notes name Claude Code and its /cost command, which would be wrong here.
const NOTES = {
  en: ['recorded in DeepSeek Harness', 'Recorded in DeepSeek Harness, main chats only. Cost is an estimate at public API prices, not a bill. Sessions without a known price show – and are left out of totals. Stopped replies may cost more than shown.'],
  'zh-Hans': ['数据来自 DeepSeek Harness', '数据由 DeepSeek Harness 中的面板记录，只算主对话。花费按公开的 API 价格估算，不是账单。查不到价格的会话显示 –，不计入合计。被停止的回复，实际花费可能更高。'],
  'zh-Hant': ['資料來自 DeepSeek Harness', '資料由 DeepSeek Harness 中的面板記錄，只算主對話。花費按公開的 API 價格估算，不是帳單。查不到價格的對話顯示 –，不計入合計。被停止的回覆，實際花費可能更高。'],
  ja: ['DeepSeek Harness で記録', 'DeepSeek Harness で記録（メインの会話のみ）。コストは公開 API 料金による推定で、請求額ではありません。料金が不明なセッションは – と表示し、合計に含めません。停止した応答の実際のコストはこれより高い場合があります。'],
  ko: ['DeepSeek Harness에서 기록', 'DeepSeek Harness에서 기록하며 메인 대화만 포함합니다. 비용은 공개 API 요금으로 추정한 값이며 청구액이 아닙니다. 요금을 알 수 없는 세션은 –로 표시하고 합계에서 제외합니다. 중지된 답변의 실제 비용은 더 높을 수 있습니다.'],
  es: ['registrado en DeepSeek Harness', 'Datos de DeepSeek Harness, solo de los chats principales. El coste es una estimación con precios públicos de API, no una factura. Las sesiones sin precio conocido muestran – y no cuentan en los totales. Las respuestas detenidas pueden costar más de lo mostrado.'],
  fr: ['enregistré dans DeepSeek Harness', 'Données de DeepSeek Harness, discussions principales uniquement. Le coût est une estimation aux tarifs API publics, pas une facture. Les sessions sans tarif connu affichent – et ne comptent pas dans les totaux. Les réponses interrompues peuvent coûter plus que le montant affiché.'],
  de: ['in DeepSeek Harness aufgezeichnet', 'Daten aus DeepSeek Harness, nur Hauptchats. Die Kosten sind eine Schätzung nach öffentlichen API-Preisen, keine Rechnung. Sitzungen ohne bekannten Preis zeigen – und zählen nicht zur Summe. Gestoppte Antworten können mehr kosten als angezeigt.'],
  pt: ['registrado no DeepSeek Harness', 'Dados do DeepSeek Harness, só das conversas principais. O custo é uma estimativa pelos preços públicos de API, não uma fatura. Sessões sem preço conhecido mostram – e não entram nos totais. Respostas interrompidas podem custar mais do que o exibido.'],
  ru: ['записано в DeepSeek Harness', 'Данные DeepSeek Harness, только основные чаты. Стоимость — оценка по открытым ценам API, а не счёт. Сессии без известной цены отмечены знаком – и не входят в итоги. Прерванные ответы могут стоить больше, чем показано.'],
  vi: ['ghi lại trong DeepSeek Harness', 'Dữ liệu từ DeepSeek Harness, chỉ gồm các cuộc trò chuyện chính. Chi phí là ước tính theo giá API công khai, không phải hóa đơn. Phiên không rõ giá hiện – và không được tính vào tổng. Câu trả lời bị dừng có thể tốn nhiều hơn số hiển thị.'],
}

export async function build() {
  const strings = {}
  for (const language of LANGUAGES) {
    const pack = Object.values(await import(new URL(`../hooks/band/i18n/${language}.ts`, import.meta.url))).find(value => typeof value?.hindsight === 'string')
    const [measured, footer] = NOTES[language]
    // btnHow and btnDone tell Claude Code users how to paste the buttons command; DSH has a settings page instead.
    const { btnHow, btnDone, ...shared } = pack
    strings[language] = { ...shared, ...SETTINGS[language], measured, footer }
  }
  const { get2CmdInstructions } = createRequire(import.meta.url)('../hooks/2cmd-instructions.js')
  const rules = Object.fromEntries(['hindsight', 'reuse', 'pushback', 'scout', 'hifi'].map(mode => [mode, get2CmdInstructions(mode)]))
  const skills = Object.fromEntries(['review', 'audit'].map(id => [id, read(`skills/2cmd-${id}/SKILL.md`).replace(/^---[\s\S]*?---\s*/, '')]))

  const plain = file => stripTypeScriptTypes(read(`hooks/band/${file}.ts`)).replace(/^import .*\n/gm, '')
  const fill = "const fill = (text, values) => text.replace(/\\{(\\w+)\\}/g, (whole, key) => String(values[key] ?? whole))\n"
  const board = `// Built by build.mjs from hooks/band/buttons.ts, board.ts and logo.ts. Do not edit.\n${fill}${plain('logo')}${plain('buttons')}${plain('board')}`.replace(/[ \t]+$/gm, '')
  return { 'bundle.json': JSON.stringify({ strings, rules, skills }, null, 1) + '\n', 'board.js': board }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const [file, text] of Object.entries(await build())) writeFileSync(new URL(file, import.meta.url), text)
}
