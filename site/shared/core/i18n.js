// Internationalisation. Each game passes its own dictionaries; the site-wide strings
// (pause, settings, camera errors...) live in shared/ui/strings.js and are merged in.
// Values may be functions: t('over', score, best).
export const LANGS = ['pt', 'en'];

/** ?lang= in the address wins, then the saved site-wide choice, then Portuguese. */
export function resolveLang(search, shared) {
  const q = new URLSearchParams(search).get('lang');
  const lang = LANGS.includes(q) ? q : LANGS.includes(shared.get('lang')) ? shared.get('lang') : 'pt';
  shared.set('lang', lang);
  return lang;
}

/**
 * Fills "{name}" with the player's name. With no name the token disappears together with
 * the comma or space before it: "Boa, {name}!" -> "Boa!". Works on strings and string lists.
 */
export function withName(v, name) {
  const one = s => (typeof s !== 'string' ? s : name ? s.replace(/\{name\}/g, name) : s.replace(/,?\s*\{name\}/g, ''));
  return Array.isArray(v) ? v.map(one) : one(v);
}

/** Escapes text that is about to be placed inside HTML. */
export const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export class I18n {
  /** `name` returns the player's name (optional, kept on the device only). */
  constructor(dicts, lang = 'pt', name = () => '') { this.dicts = dicts; this.lang = lang; this.name = name; this.listeners = new Set(); }

  t(key, ...args) {
    const v = this.dicts[this.lang]?.[key] ?? this.dicts.pt?.[key];
    return withName(typeof v === 'function' ? v(...args) : v ?? key, String(this.name() || '').trim());
  }

  /** Like t(), for innerHTML: the translations may hold markup, the player's name never does. */
  html(key, ...args) {
    const v = this.dicts[this.lang]?.[key] ?? this.dicts.pt?.[key];
    return withName(typeof v === 'function' ? v(...args) : v ?? key, escapeHtml(String(this.name() || '').trim()));
  }

  get locale() { return this.lang === 'en' ? 'en-US' : 'pt-BR'; }

  setLang(lang) {
    if (!LANGS.includes(lang) || lang === this.lang) return;
    this.lang = lang;
    for (const fn of this.listeners) fn(lang);
  }

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  /** Fills every [data-i] element under `root` with its translation. */
  apply(root = document) {
    root.documentElement && (root.documentElement.lang = this.locale === 'en-US' ? 'en' : 'pt-BR');
    for (const el of root.querySelectorAll('[data-i]')) el.innerHTML = this.html(el.dataset.i);
    for (const el of root.querySelectorAll('[data-i-label]')) el.setAttribute('aria-label', this.t(el.dataset.iLabel));
  }
}
