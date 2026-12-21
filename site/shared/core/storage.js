// Repository/Adapter: key-value persistence behind a namespace.
// Every game has its own namespace ('luta.', 'chuva.'...) and they all share 'jogos.'
// for what the whole site has in common (language, voice, speech rate, volumes).
export class MemoryBackend {
  #m = new Map();
  getItem(k) { return this.#m.has(k) ? this.#m.get(k) : null; }
  setItem(k, v) { this.#m.set(k, String(v)); }
  removeItem(k) { this.#m.delete(k); }
}

export function defaultBackend() {
  try { if (typeof localStorage !== 'undefined') return localStorage; } catch { /* private mode */ }
  return new MemoryBackend();
}

export class Storage {
  constructor(namespace, backend = defaultBackend()) { this.ns = namespace; this.backend = backend; }
  get(key, fallback) {
    try { const v = this.backend.getItem(this.ns + key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
  }
  set(key, value) { try { this.backend.setItem(this.ns + key, JSON.stringify(value)); } catch { /* quota/private */ } }
}

/** Storage for keys shared by every game on the site. Keep this list in docs/SDD.md §6. */
export const sharedStorage = backend => new Storage('jogos.', backend);
