// The tools section of an app's own 2Cmd page (T3 Code, Paseo): which agents are on this Mac and have 2Cmd, and an
// install that opens the tool's own commands in a new Terminal window, where the person sees them and can answer.
// Orca does the same through its own CLI (orca-enhanced/data.mjs).
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { TOOLS, toolStates } from '../orca/tools.mjs'

const ORCA = JSON.parse(readFileSync(new URL('../orca/strings.json', import.meta.url), 'utf8'))
const KEYS = ['tools', 'hasIt', 'install', 'notFound', 'unknown', 'installTip', 'settings']
const MORE = {
  en: { sub: 'Add 2Cmd to your coding agents. Start a new session of a tool after adding it.', started: 'The install is running in Terminal. Then start a new session of that tool.', failed: 'Could not open Terminal.' },
  'zh-Hans': { sub: '给编程智能体装上 2Cmd，装好后新开一个该工具的会话即可生效。', started: '已在“终端”里开始安装，装好后新开一个该工具的会话即可。', failed: '没能打开“终端”。' },
  'zh-Hant': { sub: '為程式設計智能體裝上 2Cmd，裝好後新開一個該工具的工作階段即可生效。', started: '已在「終端機」裡開始安裝，裝好後新開一個該工具的工作階段即可。', failed: '沒能開啟「終端機」。' },
  ja: { sub: 'コーディングエージェントに 2Cmd を追加します。追加後、そのツールの新しいセッションで有効になります。', started: 'ターミナルでインストールを始めました。その後、そのツールの新しいセッションを始めてください。', failed: 'ターミナルを開けませんでした。' },
  ko: { sub: '코딩 에이전트에 2Cmd를 추가합니다. 추가한 뒤 그 도구의 새 세션부터 적용됩니다.', started: '터미널에서 설치를 시작했습니다. 그다음 그 도구의 새 세션을 시작하세요.', failed: '터미널을 열지 못했습니다.' },
  es: { sub: 'Añade 2Cmd a tus agentes de código. Tras añadirlo, inicia una nueva sesión de la herramienta.', started: 'La instalación se ejecuta en Terminal. Luego inicia una nueva sesión de esa herramienta.', failed: 'No se pudo abrir Terminal.' },
  fr: { sub: 'Ajoutez 2Cmd à vos agents de code. Ensuite, ouvrez une nouvelle session de l’outil.', started: 'L’installation tourne dans Terminal. Ensuite, ouvrez une nouvelle session de cet outil.', failed: 'Impossible d’ouvrir Terminal.' },
  de: { sub: 'Füge 2Cmd deinen Coding-Agenten hinzu. Starte danach eine neue Sitzung des Tools.', started: 'Die Installation läuft im Terminal. Starte danach eine neue Sitzung des Tools.', failed: 'Terminal ließ sich nicht öffnen.' },
  pt: { sub: 'Adicione o 2Cmd aos seus agentes de código. Depois, inicie uma nova sessão da ferramenta.', started: 'A instalação está rodando no Terminal. Depois inicie uma nova sessão dessa ferramenta.', failed: 'Não foi possível abrir o Terminal.' },
  ru: { sub: 'Добавьте 2Cmd в своих агентов для кода. После этого начните новую сессию инструмента.', started: 'Установка идёт в Терминале. Затем начните новую сессию этого инструмента.', failed: 'Не удалось открыть Терминал.' },
  vi: { sub: 'Thêm 2Cmd vào các tác tử lập trình của bạn. Sau khi thêm, hãy mở một phiên mới của công cụ đó.', started: 'Đang cài trong Terminal. Sau đó mở một phiên mới của công cụ đó.', failed: 'Không mở được Terminal.' },
}

/** The tools section's texts in one of the panel's language packs. */
export const toolTexts = pack => ({ ...Object.fromEntries(KEYS.map(key => [key, (ORCA[pack] ?? ORCA.en)[key]])), ...(MORE[pack] ?? MORE.en) })

// Orca's own agent icons (orca-enhanced/icons/NOTICE). An SVG goes in as markup, so a one-colour mark follows the text colour.
const icon = (file) => {
  if (!file) return null
  const data = readFileSync(new URL(`../orca-enhanced/icons/${file}`, import.meta.url))
  return file.endsWith('.svg') ? data.toString('utf8') : `data:image/png;base64,${data.toString('base64')}`
}

/** Each tool with whether it is on this Mac, whether 2Cmd is in it, and its icon. */
export const tools = async () => (await toolStates()).map(t => ({ ...t, icon: icon(t.icon) }))

/** Opens a new Terminal window running the tool's own install commands in the person's login shell. */
export function install(id) {
  const tool = TOOLS.find(t => t.id === id)
  if (!tool || tool.install.includes("'")) return Promise.resolve(false) // the commands are ours, quoted below
  const file = join(mkdtempSync(join(tmpdir(), '2cmd-install-')), `${tool.id}.command`)
  writeFileSync(file, `#!/bin/sh\nclear\necho '2Cmd → ${tool.name}'\necho '$ ${tool.install}'\nexec "\${SHELL:-/bin/zsh}" -lc '${tool.install}; echo; echo Done. 完成。'\n`, { mode: 0o700 })
  return new Promise(resolve => execFile('/usr/bin/open', ['-a', 'Terminal', file], { timeout: 10000 }, error => resolve(!error)))
}
