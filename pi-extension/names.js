// Pi cannot load the TypeScript packs in hooks/band/i18n, so it keeps only the mode names.
// test/names.test.js checks that they match.
export const MODE_NAMES = {
  "en": { off: "Off", hindsight: "Hindsight", reuse: "Reuse First", pushback: "Pushback", scout: "Scout", hifi: "Hi-Fi" },
  "zh-Hans": { off: "停用", hindsight: "马后炮", reuse: "不造车", pushback: "唱反调", scout: "找对标", hifi: "高保真" },
  "zh-Hant": { off: "停用", hindsight: "馬後炮", reuse: "不造輪子", pushback: "唱反調", scout: "找參考", hifi: "高保真" },
  "ja": { off: "オフ", hindsight: "後出し", reuse: "再利用優先", pushback: "ツッコミ", scout: "参考探し", hifi: "ハイファイ" },
  "ko": { off: "꺼짐", hindsight: "뒷북", reuse: "재사용 우선", pushback: "딴지", scout: "참고 찾기", hifi: "하이파이" },
  "es": { off: "Inactivo", hindsight: "Repaso", reuse: "Reutilizar", pushback: "Réplica", scout: "Explorar", hifi: "Maqueta" },
  "fr": { off: "Inactif", hindsight: "Après-coup", reuse: "Réutiliser", pushback: "Objection", scout: "Repérage", hifi: "Maquette" },
  "de": { off: "Aus", hindsight: "Rückblick", reuse: "Nachnutzen", pushback: "Einspruch", scout: "Vorbilder", hifi: "Entwurf" },
  "pt": { off: "Inativo", hindsight: "Revisão", reuse: "Reusar", pushback: "Objeção", scout: "Explorar", hifi: "Maquete" },
  "ru": { off: "Выкл.", hindsight: "Итог", reuse: "Готовое", pushback: "Спор", scout: "Примеры", hifi: "Макет" },
  "vi": { off: "Đã tắt", hindsight: "Góp ý sau", reuse: "Tái sử dụng", pushback: "Phản biện", scout: "Tham khảo", hifi: "Bản mẫu" },
};

// An unknown or missing language falls back to English.
export const modeNames = (language) =>
  (Object.hasOwn(MODE_NAMES, String(language)) ? MODE_NAMES[language] : MODE_NAMES.en);
