// Pi cannot load the TypeScript packs in hooks/band/i18n, so it keeps only the mode names.
// test/names.test.js checks that they match.
export const MODE_NAMES = {
  "en": { off: "Off", hindsight: "Hindsight", reuse: "Reuse First", pushback: "Pushback", scout: "Scout" },
  "zh-Hans": { off: "停用", hindsight: "马后炮", reuse: "不造车", pushback: "唱反调", scout: "找对标" },
  "zh-Hant": { off: "停用", hindsight: "馬後炮", reuse: "不造輪子", pushback: "唱反調", scout: "找參考" },
  "ja": { off: "オフ", hindsight: "後出し", reuse: "再利用優先", pushback: "ツッコミ", scout: "参考探し" },
  "ko": { off: "꺼짐", hindsight: "뒷북", reuse: "재사용 우선", pushback: "딴지", scout: "참고 찾기" },
  "es": { off: "Inactivo", hindsight: "Repaso", reuse: "Reutilizar", pushback: "Réplica", scout: "Explorar" },
  "fr": { off: "Inactif", hindsight: "Après-coup", reuse: "Réutiliser", pushback: "Objection", scout: "Repérage" },
  "de": { off: "Aus", hindsight: "Rückblick", reuse: "Nachnutzen", pushback: "Einspruch", scout: "Vorbilder" },
  "pt": { off: "Inativo", hindsight: "Revisão", reuse: "Reusar", pushback: "Objeção", scout: "Explorar" },
  "ru": { off: "Выкл.", hindsight: "Итог", reuse: "Готовое", pushback: "Спор", scout: "Примеры" },
  "vi": { off: "Đã tắt", hindsight: "Góp ý sau", reuse: "Tái sử dụng", pushback: "Phản biện", scout: "Tham khảo" },
};

// An unknown or missing language falls back to English.
export const modeNames = (language) =>
  (Object.hasOwn(MODE_NAMES, String(language)) ? MODE_NAMES[language] : MODE_NAMES.en);
