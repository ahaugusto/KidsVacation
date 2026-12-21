// Names of countries and languages in the player's language, from the browser (Intl).
// Falls back to the English names in the data when the browser has no translation.
const cache = new Map();
function display(locale, type) {
  const k = locale + type;
  if (!cache.has(k)) { try { cache.set(k, new Intl.DisplayNames([locale], { type })); } catch { cache.set(k, null); } }
  return cache.get(k);
}

export function countryName(c, locale) {
  try { const n = display(locale, 'region')?.of(c.id); if (n && n !== c.id) return n; } catch { /* unknown code */ }
  return c.en;
}

/** ISO 639-3 codes from the data -> "português e guarani". */
export function languageList(codes, locale, and) {
  const d = display(locale, 'language'), names = [];
  for (const code of codes) {
    let n = code; try { n = d?.of(code) || code; } catch { /* unknown code */ }
    if (n !== code && !names.includes(n)) names.push(n);
  }
  if (!names.length) return '';
  return names.length === 1 ? names[0] : names.slice(0, -1).join(', ') + ' ' + and + ' ' + names[names.length - 1];
}

/** Joins names: "A, B e C". */
export function joinList(list, and) {
  return list.length <= 1 ? list.join('') : list.slice(0, -1).join(', ') + ' ' + and + ' ' + list[list.length - 1];
}
