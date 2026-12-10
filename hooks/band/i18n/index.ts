import { en } from './en'
import { zhHans } from './zh-Hans'
import { zhHant } from './zh-Hant'
import { ja } from './ja'
import { ko } from './ko'
import { es } from './es'
import { fr } from './fr'
import { de } from './de'
import { pt } from './pt'
import { ru } from './ru'
import { vi } from './vi'
import type { Strings } from './en'

export type { Strings }
export type Locale = { lang: string; t: Strings; widths: number[] }

// widths: pixel widths of hindsight, reuse, pushback, scout and hifi at the desktop's 14px system font.
// shortcut: measured once, a new label or a desktop font change needs measuring again.
const LOCALES: Record<string, Omit<Locale, 'lang'>> = {
  en: { t: en, widths: [62, 72, 63, 38, 36] },
  "zh-Hans": { t: zhHans, widths: [42, 42, 42, 42, 42] },
  "zh-Hant": { t: zhHant, widths: [42, 56, 42, 42, 42] },
  ja: { t: ja, widths: [42, 70, 56, 56, 70] },
  ko: { t: ko, widths: [24, 64, 24, 52, 56] },
  es: { t: es, widths: [48, 60, 47, 53, 55] },
  fr: { t: fr, widths: [76, 60, 62, 62, 59] },
  de: { t: de, widths: [62, 78, 64, 59, 52] },
  pt: { t: pt, widths: [50, 45, 54, 53, 55] },
  ru: { t: ru, widths: [32, 53, 35, 64, 44] },
  vi: { t: vi, widths: [65, 74, 64, 71, 56] },
}

export const LANGUAGES = Object.keys(LOCALES)

// An unknown or missing language falls back to English.
export function locale(language: unknown): Locale {
  const lang = LANGUAGES.find(l => l === language) ?? 'en'
  return { lang, ...(LOCALES[lang] ?? { t: en, widths: [] }) }
}

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole))
