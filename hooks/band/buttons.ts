// The panel's three buttons before Board and Less. Shared by Claude Code and DSH.
// Every button but Copy puts one sentence in the message box; the person sends it.

export type ButtonKind = 'copy' | 'review' | 'audit' | 'tool' | 'prompt' | 'none'
export type PanelButton = { kind: ButtonKind; label?: string; text?: string }

/** Each host's skill commands; `tool` is the host's own code review, which DSH, Codex, ZCode and Antigravity do not have. */
export const COMMANDS = {
  claude: { review: '/2cmd:2cmd-review', audit: '/2cmd:2cmd-audit', tool: '/code-review' },
  dsh: { review: '/2cmd-review', audit: '/2cmd-audit' },
  codex: { review: '$2cmd:2cmd-review', audit: '$2cmd:2cmd-audit' },
  zcode: { review: '/2cmd-review', audit: '/2cmd-audit' },
  antigravity: { review: '/2cmd-review', audit: '/2cmd-audit' },
} as const
export type Host = keyof typeof COMMANDS

export const DEFAULT_BUTTONS: readonly PanelButton[] = [{ kind: 'copy' }, { kind: 'review' }, { kind: 'audit' }]
// The panel row has room for about this many characters per button.
export const MAX_LABEL = 8
export const MAX_TEXT = 4000

export const buttonKinds = (host: Host): ButtonKind[] => ['copy', 'review', 'audit', ...(host === 'claude' ? ['tool' as const] : []), 'prompt', 'none']

/** Anything stored or pasted comes back as three valid buttons; a broken one falls back to its default. */
export function normalizeButtons(value: unknown, host: Host): PanelButton[] {
  const list = Array.isArray(value) ? value : []
  return DEFAULT_BUTTONS.map((fallback, i) => {
    const item = list[i] as Partial<PanelButton> | undefined
    const kind = item?.kind
    if (kind === 'prompt') {
      const label = typeof item?.label === 'string' ? item.label.replace(/\s+/g, ' ').trim() : ''
      const text = typeof item?.text === 'string' ? item.text.trim() : ''
      return label && [...label].length <= MAX_LABEL && text && text.length <= MAX_TEXT ? { kind, label, text } : fallback
    }
    return typeof kind === 'string' && (buttonKinds(host) as string[]).includes(kind) ? { kind } : fallback
  })
}

/** The sentence a button puts in the box, or undefined for Copy and hidden buttons. */
export function buttonText(button: PanelButton, host: Host): string | undefined {
  if (button.kind === 'prompt') return button.text
  return (COMMANDS[host] as Record<string, string>)[button.kind]
}

/**
 * A command goes first with the draft after it, replacing a command already there, so pressing Audit after Review
 * does not stack them. Plain text goes at the cursor, so it returns undefined.
 */
export function commandDraft(text: string, draft: string): string | undefined {
  if (!text.startsWith('/')) return undefined
  const rest = draft.trim().replace(/^\/\S+\s*/, '')
  return rest ? `${text} ${rest}` : `${text} `
}
