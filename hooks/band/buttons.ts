// The panel's three buttons before Board and Less. Shared by Claude Code, DSH, Codex and ZCode.
// Every button but Copy puts one sentence in the message box; the person sends it.

export type ButtonKind = 'fix' | 'commit' | 'push' | 'copy' | 'review' | 'audit' | 'tool' | 'prompt' | 'none'
export type PanelButton = { kind: ButtonKind; label?: string; text?: string }

/** Each host's skill commands; `tool` is the host's own code review, which DSH, Codex, ZCode, Antigravity and WorkBuddy do not have. */
export const COMMANDS = {
  claude: { fix: '/2cmd:2cmd-review fix', commit: '/2cmd:2cmd-review commit', push: '/2cmd:2cmd-review push', review: '/2cmd:2cmd-review', audit: '/2cmd:2cmd-audit', tool: '/code-review' },
  dsh: { fix: '/2cmd-review fix', commit: '/2cmd-review commit', push: '/2cmd-review push', review: '/2cmd-review', audit: '/2cmd-audit' },
  codex: { fix: '$2cmd:2cmd-review fix', commit: '$2cmd:2cmd-review commit', push: '$2cmd:2cmd-review push', review: '$2cmd:2cmd-review', audit: '$2cmd:2cmd-audit' },
  zcode: { fix: '/2cmd-review fix', commit: '/2cmd-review commit', push: '/2cmd-review push', review: '/2cmd-review', audit: '/2cmd-audit' },
  antigravity: { fix: '/2cmd-review fix', commit: '/2cmd-review commit', push: '/2cmd-review push', review: '/2cmd-review', audit: '/2cmd-audit' },
  workbuddy: { fix: '/2cmd-review fix', commit: '/2cmd-review commit', push: '/2cmd-review push', review: '/2cmd-review', audit: '/2cmd-audit' },
} as const
export type Host = keyof typeof COMMANDS

// Review and fix, then also commit, then also push: what people do after every change.
export const DEFAULT_BUTTONS: readonly PanelButton[] = [{ kind: 'fix' }, { kind: 'commit' }, { kind: 'push' }]
// The panel row has room for about this many characters per button.
export const MAX_LABEL = 8
export const MAX_TEXT = 4000

export const buttonKinds = (host: Host): ButtonKind[] => ['fix', 'commit', 'push', 'copy', 'review', 'audit', ...(host === 'claude' ? ['tool' as const] : []), 'prompt', 'none']

/** Anything stored or pasted comes back as three valid buttons; a broken one falls back to its default. */
export function normalizeButtons(value: unknown, host: Host): PanelButton[] {
  const list = Array.isArray(value) ? value : []
  // The defaults before 2026-12-02, saved untouched along with other settings, mean "not customized": show today's.
  if (list.map(item => item?.kind).join() === 'copy,review,audit' && list.every(item => Object.keys(item).length === 1)) return [...DEFAULT_BUTTONS]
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

// A command already in the box, with the fix/commit/push word a review button adds after it.
export const REPLACED = /^\/\S+(?:(?<=2cmd-review)\s+(?:fix|commit|push)(?=\s|$))?\s*/

/**
 * A command goes first with the draft after it, replacing a command already there, so pressing Audit after Review
 * does not stack them. Plain text goes at the cursor, so it returns undefined.
 */
export function commandDraft(text: string, draft: string): string | undefined {
  if (!text.startsWith('/')) return undefined
  const rest = draft.trim().replace(REPLACED, '')
  return rest ? `${text} ${rest}` : `${text} `
}
