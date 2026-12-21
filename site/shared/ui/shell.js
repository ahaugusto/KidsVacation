// The shell = every game's common screens: HUD, message, start card, settings, pause.
// Builder: the HTML is generated from the game's manifest, so a new game declares its
// options instead of copying ~100 lines of markup. The shell is a View: it shows state
// and reports what the player asked for through an EventBus; GameApp decides what happens.
import { EventBus } from '../core/events.js';
import { drawHead, loadPlayer, onPlayerChange } from '../avatar/index.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function selectHtml(f) {
  const opts = f.options.map(([value, label]) => `<option value="${esc(value)}" data-i="${label}"></option>`).join('');
  return `<label><span data-i="${f.label}"></span> <select data-setting="${f.key}"${f.number ? ' data-num' : ''}>${opts}</select></label>`;
}
const rangeHtml = (key, label, { min, max, step }, cls = '') =>
  `<label class="${cls}"><span data-i="${label}"></span> <input data-setting="${key}" data-num type="range" min="${min}" max="${max}" step="${step}"></label>`;
const checkHtml = (key, label) => `<label><input data-setting="${key}" type="checkbox"> <span data-i="${label}"></span></label>`;
const fieldHtml = f => (f.type === 'range' ? rangeHtml(f.key, f.label, f) : f.type === 'check' ? checkHtml(f.key, f.label) : selectHtml(f));

export function shellHtml(m) {
  const how = mode => `<ol data-how="${mode}"${mode === 'hands' ? ' hidden' : ''}>${(m.howTo?.[mode] || []).map(k => `<li data-i="${k}"></li>`).join('')}</ol>`;
  return `
<canvas class="stage" data-ref="stage"></canvas>
<a class="home" data-ref="home" href="../" data-i-label="gamesMenu">🏠</a>
<button class="snd spk" type="button" data-ref="speakB" data-i-label="speakBtn">🗣️</button>
<button class="snd mus" type="button" data-ref="musicB" data-i-label="musicBtn">🎵</button>
<div class="hud">${(m.hud || []).map(id => `<span class="pill" data-hud="${id}"></span>`).join('')}</div>
<canvas class="cam" data-ref="cam" width="320" height="240"></canvas>
<div class="msg" data-ref="msg" aria-live="polite"></div>
<button class="alt round pauseB" data-ref="pauseB" data-i-label="pause">⏸</button>
<button class="alt round" data-ref="gear" data-i-label="settings">⚙</button>

<div class="panel" data-ref="pause" hidden>
  <div class="card small">
    <h1 data-i="paused"></h1>
    <div class="row center"><button data-ref="resume" data-i="resume"></button><button class="alt" data-ref="pauseSettings" data-i="settings"></button></div>
    ${rangeHtml('music', 'music', { min: 0, max: 1, step: 0.05 }, 'center')}
    ${rangeHtml('sfx', 'sfx', { min: 0, max: 1, step: 0.05 }, 'center')}
    <p class="note" data-ref="restartNote" data-i="restartNote" hidden></p>
    <p><a class="back" href="../" data-i="back"></a></p>
  </div>
</div>

<div class="panel" data-ref="start">
  <div class="card">
    <div class="row end" role="radiogroup" data-i-label="langLabel">
      <button class="mode" type="button" role="radio" data-lang="pt">🇧🇷 Português</button>
      <button class="mode" type="button" role="radio" data-lang="en">🇺🇸 English</button>
    </div>
    <a class="who" data-ref="who" href="../personagem/?back=../${esc(m.id)}/"><canvas data-ref="whoFace" width="128" height="128" aria-hidden="true"></canvas><span><b data-ref="whoName"></b><small data-ref="whoEdit"></small></span></a>
    <h1 data-i="title"></h1>
    <p class="sub" data-i="sub"></p>
    <p data-i="intro"></p>
    <div class="row" role="radiogroup">
      <button class="mode" type="button" role="radio" data-mode="body" data-i="mBody"></button>
      <button class="mode" type="button" role="radio" data-mode="hands" data-i="mHands"></button>
    </div>
    ${how('body')}${how('hands')}
    ${(m.startFields || []).map(fieldHtml).join('')}
    <div class="row"><button data-ref="camBtn" data-i="cam"></button><button class="alt" data-ref="mouseBtn" data-i="mouse"></button></div>
    <details>
      <summary data-i="settings"></summary>
      <label><span data-i="voice"></span> <select data-ref="voice"></select> <button class="alt small" type="button" data-ref="test" data-i="test"></button></label>
      ${rangeHtml('rate', 'rate', { min: 0.6, max: 1.3, step: 0.05 })}
      ${rangeHtml('music', 'music', { min: 0, max: 1, step: 0.05 })}
      ${rangeHtml('sfx', 'sfx', { min: 0, max: 1, step: 0.05 })}
      ${(m.settingsFields || []).map(fieldHtml).join('')}
      ${selectHtml({ key: 'facing', label: 'camera', options: [['user', 'front'], ['environment', 'rear']] })}
      ${rangeHtml('sens', m.sensLabel || 'reach', m.sensRange || { min: 0.6, max: 1.6, step: 0.1 })}
      ${checkHtml('speak', 'speak')}${checkHtml('inv', 'inv')}${checkHtml('prev', 'prev')}
    </details>
    <p class="status" data-ref="status"></p>
    <p><a class="back" href="../" data-i="back"></a></p>
  </div>
</div>`;
}

export class Shell extends EventBus {
  constructor({ root = document.body, manifest, i18n, settings, narrator }) {
    super();
    Object.assign(this, { root, manifest, i18n, settings, narrator });
    root.insertAdjacentHTML('afterbegin', shellHtml(manifest));
    this.ref = Object.fromEntries([...root.querySelectorAll('[data-ref]')].map(el => [el.dataset.ref, el]));
    this.#bindSettings();
    this.#bindButtons();
    const sync = () => this.showSound();
    settings.onChange('speak', sync); settings.onChange('musicOff', sync); sync();
    this.setMode(settings.get('mode'));
    this.applyLang();
    narrator.onVoicesChanged(() => this.fillVoices());
    this.showPlayer();
    onPlayerChange(p => { settings.set('player', p.name); this.showPlayer(p); });
    addEventListener('pageshow', () => { const p = loadPlayer(); settings.set('player', p.name); this.showPlayer(p); });
  }

  /** The child's character and name on the start card, with a link to change them. */
  showPlayer(p = loadPlayer()) {
    const c = this.ref.whoFace.getContext('2d');
    c.clearRect(0, 0, 128, 128); drawHead(c, p.avatar, { x: 64, y: 70, size: 84 });
    this.ref.whoName.textContent = p.name || '';
    this.ref.whoEdit.textContent = this.i18n.t(p.made ? 'editChar' : 'makeChar');
  }

  // ---------- view updates ----------
  applyLang() {
    const t = this.i18n.t.bind(this.i18n);
    this.i18n.apply(document);
    document.title = t('title');
    for (const b of this.root.querySelectorAll('[data-lang]')) b.setAttribute('aria-checked', b.dataset.lang === this.i18n.lang);
    this.fillVoices();
    if (this.ref.whoEdit) this.showPlayer();
  }

  fillVoices() {
    const sel = this.ref.voice, vs = this.narrator.voices(), cur = this.narrator.chosen()?.name, saved = this.narrator.shared.get('voice.' + this.i18n.lang, '');
    sel.textContent = '';
    sel.append(new Option(vs.length ? this.i18n.t('auto') : this.i18n.t('noVoice'), ''));
    for (const v of vs) { const o = new Option(v.name + (v.name && /natural|neural|online|google|premium|enhanced|siri/i.test(v.name) ? ' ★' : ''), v.name); o.selected = !!saved && v.name === cur; sel.append(o); }
  }

  setMode(mode) {
    for (const b of this.root.querySelectorAll('[data-mode]')) b.setAttribute('aria-checked', b.dataset.mode === mode);
    for (const ol of this.root.querySelectorAll('[data-how]')) ol.hidden = ol.dataset.how !== mode;
  }

  hud(id, text) { const el = this.root.querySelector(`[data-hud="${id}"]`); if (el) el.textContent = text; }

  flash(text, ms = 1400) {
    this.ref.msg.textContent = text; clearTimeout(this.msgT);
    this.msgT = setTimeout(() => (this.ref.msg.textContent = ''), ms);
  }

  status(text) { this.ref.status.textContent = text; }

  /** view: 'none' | 'start' | 'pause' | 'settings' (settings = start card opened while paused). */
  show(view) {
    this.ref.start.hidden = !(view === 'start' || view === 'settings');
    this.ref.pause.hidden = view !== 'pause';
    this.ref.pauseB.textContent = view === 'none' ? '⏸' : '▶';
  }

  /** The always-visible narration and music buttons show a red stripe when off. */
  showSound() {
    const speak = !!this.settings.get('speak'), music = !this.settings.get('musicOff');
    this.ref.speakB.classList.toggle('off', !speak); this.ref.speakB.setAttribute('aria-pressed', speak);
    this.ref.musicB.classList.toggle('off', !music); this.ref.musicB.setAttribute('aria-pressed', music);
  }

  showControls(on = true) { this.ref.gear.classList.toggle('on', on); this.ref.pauseB.classList.toggle('on', on); }
  setRestartNote(on) { this.ref.restartNote.hidden = !on; }

  // ---------- wiring ----------
  #bindSettings() {
    const s = this.settings;
    for (const el of this.root.querySelectorAll('[data-setting]')) {
      const key = el.dataset.setting, num = 'num' in el.dataset;
      const read = () => (el.type === 'checkbox' ? el.checked : num ? +el.value : el.type === 'text' ? el.value.trim() : el.value);
      const write = v => { if (el.type === 'checkbox') el.checked = !!v; else el.value = v; };
      write(s.get(key));
      el.addEventListener(el.type === 'range' ? 'input' : 'change', () => s.set(key, read()));
      s.onChange(key, write); // keeps duplicates (music in pause + settings) in step
    }
  }

  #bindButtons() {
    const r = this.ref, on = (el, fn) => el.addEventListener('click', fn);
    for (const b of this.root.querySelectorAll('[data-lang]')) on(b, () => this.emit('lang', b.dataset.lang));
    for (const b of this.root.querySelectorAll('[data-mode]')) on(b, () => this.emit('mode', b.dataset.mode));
    on(r.camBtn, () => this.emit('play', 'cam'));
    on(r.mouseBtn, () => this.emit('play', 'mouse'));
    on(r.pauseB, () => this.emit('togglePause'));
    on(r.gear, () => this.emit('openSettings'));
    on(r.speakB, () => { this.settings.set('speak', !this.settings.get('speak')); r.speakB.blur(); });
    on(r.musicB, () => { this.settings.set('musicOff', !this.settings.get('musicOff')); r.musicB.blur(); });
    on(r.resume, () => this.emit('resume'));
    on(r.pauseSettings, () => this.emit('openSettings'));
    on(r.test, () => this.emit('testVoice'));
    r.voice.addEventListener('change', e => this.emit('voice', e.target.value));
    // a click on the dark backdrop around a card resumes
    on(r.start, e => { if (e.target === r.start) this.emit('backdrop'); });
    on(r.pause, e => { if (e.target === r.pause) this.emit('resume'); });
    addEventListener('keydown', e => {
      if (e.target.closest?.('input,select,textarea')) return;
      if (['p', 'P', 'Escape', ' '].includes(e.key)) { e.preventDefault(); this.emit('togglePause'); }
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.emit('hidden'); });
  }
}
