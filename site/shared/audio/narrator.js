// Text-to-speech narrator.
// Natural voices come from our own TTS server (Kokoro-82M, server/narrador/) under /tts/:
// the text is cut into sentences, each one is fetched as an MP3 (cached forever by the
// server and the browser) and played in order. When the server is missing, slow or fails,
// the same text is read by the browser's Web Speech voice, so the games never go silent.
// Voice and rate are site-wide (jogos.voice.pt, jogos.voice.en, jogos.rate).
const GOOD = /natural|neural|online|google|premium|enhanced|siri/i;
export const isGoodVoice = v => (GOOD.test(v.name) ? 1 : 0);

/** Server voices offered per language, best first; the first one the server has is the default.
 *  az_* are Microsoft neural voices (Azure), listed only when the server reports them. */
export const NEURAL_VOICES = {
  pt: [['az_antonio', 'Antonio'], ['az_francisca', 'Francisca'], ['pf_dora', 'Dora'], ['pm_alex', 'Alex'], ['pm_santa', 'Santa']],
  en: [['af_heart', 'Heart'], ['az_andrew', 'Andrew'], ['az_ava', 'Ava'], ['af_bella', 'Bella'], ['am_michael', 'Michael'], ['bf_emma', 'Emma'], ['am_puck', 'Puck']]
};
const KOKORO_ONLY = id => !id.startsWith('az_');
const FAVORITE = /\bantonio\b/i;   // the family's favourite voice (Edge: "Microsoft Antonio Online (Natural)")
/** Server voices for a language; `have` is the server's list (until it answers, Kokoro only). */
export const neuralVoices = (lang, have) => (NEURAL_VOICES[lang] || []).filter(([id]) => (have ? have.includes(id) : KOKORO_ONLY(id))).map(([id, n]) => ({ name: `${n} (natural)`, id, neural: true, lang: lang === 'en' ? 'en-US' : 'pt-BR', localService: false }));

const FIRST_WAIT = 1800;   // ms to wait for the first sentence before falling back to the browser voice
const NEXT_WAIT = 9000;    // later sentences render while the first one plays
const MAX_FAILS = 3;       // consecutive failures before the server is left alone for this page

/** Pure ranking of browser voices, exported for tests. */
export function rankVoices(voices, lang) {
  const re = lang === 'en' ? /^en/i : /^pt/i, home = lang === 'en' ? /US/i : /BR/i;
  return voices.filter(v => re.test(v.lang))
    .sort((a, b) => isGoodVoice(b) - isGoodVoice(a) || home.test(b.lang) - home.test(a.lang) || b.localService - a.localService);
}

/** Drops emoji and squeezes spaces (some engines read emoji names aloud). */
export const cleanSpeech = s => String(s).replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

/** Cuts text into sentences short enough to render fast; very long ones are cut at commas. */
export function splitSentences(text, max = 220) {
  const out = [];
  for (const s of String(text).split(/(?<=[.!?…])\s+|\n+/).map(cleanSpeech)) {
    if (!s) continue;
    if (s.length <= max) { out.push(s); continue; }
    let cur = '';
    for (const piece of s.split(/(?<=[,;:])\s+/)) {
      if (cur && (cur + ' ' + piece).length > max) { out.push(cur); cur = piece; } else cur = cur ? cur + ' ' + piece : piece;
    }
    if (cur) out.push(cur);
  }
  return out;
}

/** Kokoro speed in steps of 0.05, like the server, so equal speeds share one cache entry. */
export const speedStep = r => Math.round(Math.min(1.6, Math.max(0.5, r)) * 20) / 20;

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const timeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

export class Narrator {
  /** fix(text) runs before speaking (e.g. swaps the written name for its pronunciation).
   *  tts: base URL of the voice server, or null to use only the browser voice. */
  constructor({ shared, i18n, enabled = () => true, pitch = 1.05, synth = globalThis.speechSynthesis, fix = s => s,
    tts = '/tts/', fetch = globalThis.fetch?.bind(globalThis), Audio = globalThis.Audio }) {
    Object.assign(this, { shared, i18n, enabled, pitch, synth, fix, tts, fetchFn: fetch, AudioCls: Audio });
    this.server = tts && fetch && Audio ? null : false;   // null = not known yet, then true/false
    this.fails = 0; this.job = 0; this.playing = false; this.waiters = []; this.cache = new Map();
    this.voicesFn = () => {};
    this.ready = this.server === null ? this.check() : Promise.resolve(false);
  }

  /** Asks the server if it is there; the voice list is refreshed when the answer comes. */
  async check() {
    try {
      const r = await timeout(this.fetchFn(this.tts + 'health', { cache: 'no-store' }), 4000);
      const h = r.ok ? await r.json() : {};
      this.server = !!h.ok;
      if (Array.isArray(h.voices)) this.serverVoices = h.voices;
    } catch { this.server = false; }
    this.voicesFn();
    return this.server;
  }

  get available() { return !!this.synth || this.server !== false; }
  get neuralOn() { return this.server !== false; }
  browserVoices() { return this.synth ? rankVoices(this.synth.getVoices(), this.i18n.lang) : []; }
  /** Server voices, then the browser's; a browser "Antonio" natural voice (Microsoft Edge) goes first. */
  voices() {
    const browser = this.browserVoices(), top = browser.filter(v => FAVORITE.test(v.name) && isGoodVoice(v));
    return [...top, ...(this.neuralOn ? neuralVoices(this.i18n.lang, this.serverVoices) : []), ...browser.filter(v => !top.includes(v))];
  }
  chosen() { const vs = this.voices(), name = this.shared.get('voice.' + this.i18n.lang, ''); return vs.find(v => v.name === name) || vs[0]; }
  choose(name) { this.shared.set('voice.' + this.i18n.lang, name); }
  get rate() { return this.shared.get('rate', 1); }
  set rate(v) { this.shared.set('rate', v); }
  onVoicesChanged(fn) { this.voicesFn = fn; if (this.synth) this.synth.onvoiceschanged = fn; }

  /** True while anything is being read (natural or browser voice). */
  get speaking() {
    if (this.playing) return true;
    try { return !!(this.synth?.speaking || this.synth?.pending); } catch { return false; }
  }

  /** Runs fn when the current speech ends (now, if nothing is being said). */
  after(fn) { if (this.speaking) this.waiters.push(fn); else fn(); }

  say(text, rate = 1) {
    if (!this.enabled()) return;
    this.stop();
    const t = cleanSpeech(this.fix(String(text ?? '')));
    if (!t) return;
    const v = this.chosen(), r = rate * this.rate, job = this.job;
    if (v?.neural && this.neuralOn) this.#sayNeural(t, r, v, job);
    else this.#sayBrowser(t, r, v && !v.neural ? v : this.browserVoices()[0], job);
  }

  #sayBrowser(text, rate, voice, job) {
    if (!this.synth) return this.#done(job);
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.i18n.locale;
      if (voice) u.voice = voice;
      u.rate = rate; u.pitch = this.pitch;
      u.onend = u.onerror = () => this.#done(job);
      this.synth.speak(u);
    } catch { this.#done(job); }
  }

  url(voice, rate, text) { return `${this.tts}say?v=${voice.id}&s=${speedStep(rate)}&t=${encodeURIComponent(text)}`; }

  /** Fetches one sentence as an object URL (kept for the page's life, at most 80). */
  #clip(url) {
    if (!this.cache.has(url)) {
      const p = this.fetchFn(url).then(r => { if (!r.ok) throw new Error('tts ' + r.status); return r.blob(); }).then(b => URL.createObjectURL(b));
      p.catch(() => this.cache.delete(url));
      this.cache.set(url, p);
      if (this.cache.size > 80) { const [k, old] = this.cache.entries().next().value; this.cache.delete(k); old.then(u => URL.revokeObjectURL(u), () => {}); }
    }
    return this.cache.get(url);
  }

  async #sayNeural(text, rate, voice, job) {
    const parts = splitSentences(text), clips = parts.map(s => this.#clip(this.url(voice, rate, s)));
    this.playing = true;
    for (let i = 0; i < parts.length; i++) {
      let src;
      try { src = await timeout(clips[i], i ? NEXT_WAIT : FIRST_WAIT); this.fails = 0; } catch {
        if (job !== this.job) return;
        if (++this.fails >= MAX_FAILS) { this.server = false; this.voicesFn(); }
        this.playing = false;
        return this.#sayBrowser(parts.slice(i).join(' '), rate, this.browserVoices()[0], job);
      }
      if (job !== this.job) return;
      if (!(await this.#play(src, job))) return;
    }
    this.#done(job);
  }

  /** Plays one clip to the end; false if it was stopped meanwhile. */
  #play(src, job) {
    const el = this.el();
    return new Promise(res => {
      el.onended = el.onerror = () => res(job === this.job);
      el.src = src;
      const p = el.play();
      if (p?.catch) p.catch(() => res(job === this.job));
    });
  }

  el() { return (this.audioEl ||= new this.AudioCls()); }

  #done(job) {
    if (job !== this.job) return;
    this.playing = false;
    const w = this.waiters; this.waiters = [];
    for (const fn of w) { try { fn(); } catch { /* ignore */ } }
  }

  /** Must be called once from a click on iOS/Safari so later speech and audio are allowed. */
  prime() {
    if (this.server !== false && this.AudioCls) { try { const el = this.el(); el.src = SILENCE; el.play()?.catch?.(() => {}); } catch { /* ignore */ } }
    if (this.synth) { try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; this.synth.speak(u); } catch { /* ignore */ } }
  }

  stop() {
    this.job++; this.playing = false; this.waiters = [];
    try { if (this.audioEl) { this.audioEl.onended = this.audioEl.onerror = null; this.audioEl.pause(); } } catch { /* ignore */ }
    try { this.synth?.cancel(); } catch { /* ignore */ }
  }
}
