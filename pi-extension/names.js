// Pi cannot load the TypeScript packs in hooks/band/i18n, so it keeps only the mode names.
// test/names.test.js checks that they match.
export const MODE_NAMES = {
  "en": { off: "Off", lite: "Hindsight", full: "Reuse First", ultra: "Pushback" },
  "zh-Hans": { off: "停用", lite: "马后炮", full: "不造车", ultra: "唱反调" },
  "zh-Hant": { off: "停用", lite: "馬後炮", full: "不造輪子", ultra: "唱反調" },
  "ja": { off: "オフ", lite: "後出し", full: "再利用優先", ultra: "ツッコミ" },
  "ko": { off: "꺼짐", lite: "뒷북", full: "재사용 우선", ultra: "딴지" },
  "es": { off: "Inactivo", lite: "Repaso", full: "Reutilizar", ultra: "Réplica" },
  "fr": { off: "Inactif", lite: "Après-coup", full: "Réutiliser", ultra: "Objection" },
  "de": { off: "Aus", lite: "Rückblick", full: "Nachnutzen", ultra: "Einspruch" },
  "pt": { off: "Inativo", lite: "Revisão", full: "Reusar", ultra: "Objeção" },
  "ru": { off: "Выкл.", lite: "Итог", full: "Готовое", ultra: "Спор" },
  "vi": { off: "Đã tắt", lite: "Góp ý sau", full: "Tái sử dụng", ultra: "Phản biện" },
};

// An unknown or missing language falls back to English.
export const modeNames = (language) =>
  (Object.hasOwn(MODE_NAMES, String(language)) ? MODE_NAMES[language] : MODE_NAMES.en);
