// DiveGame: connects the rules (domain/Dive) and the breath (domain/BreathSensor) to what the
// child sees and hears. The Dive emits events; the reactions below turn each one into animation,
// sound and speech (Observer). Input: pointers (camera wrists/palms, mouse, finger) steer the
// diver; the face (mouth open / closed) is the breath.
import { clamp, lerp, TAU } from '../shared/core/math.js';
import { FONT, fitFont } from '../shared/render/draw.js';
import { BreathSensor } from './domain/breath.js';
import { Dive, WORLD } from './domain/dive.js';
import { letterName, sayChunk, sayWord } from './domain/words.js';
import { drawDiver } from './presentation/diver.js';
import { computeLayout } from './presentation/layout.js';
import { drawBlock, drawCanoe, drawDeep, drawWaves, drawWordCard, paintSea } from './presentation/scene.js';
import { drawShark } from './presentation/shark.js';
import { createSfx, createSong } from './presentation/sounds.js';

const GO = [{ x: 5.2, y: 5.4 }, { x: 10.8, y: 5.4 }];
const ease = k => k * k * (3 - 2 * k);

export class DiveGame {
  constructor(ctx) {
    this.ctx = ctx;
    const { bus, rng, settings, store, i18n } = ctx;
    this.dive = new Dive({ bus, rng, best: store.get('best', 0), config: () => ({ level: settings.get('level'), lang: i18n.lang, breath: this.breathMode() }) });
    this.breath = new BreathSensor();
    this.sfx = createSfx(ctx.audio, rng);
    this.song = createSong(() => this.tension());
    this.L = computeLayout(innerWidth, innerHeight);
    this.bubbles = []; this.pop = []; this.go = null; this.goT = 0; this.face = null; this.faceAt = 0; this.lastHint = 0;
    this.lead = null; this.warnT = 0; this.sail = 0; this.player = ctx.player?.() || {};
    this.#react(bus);
    settings.onChange('breath', () => { if (ctx.app.camera.video) ctx.app.tracker.load(); this.breath.reset(); });
    // the mouse/finger steers the diver while it moves, not only on taps
    ctx.shell.ref.stage.addEventListener('pointermove', e => { if (ctx.controller() === 'mouse' && !ctx.isPaused()) ctx.pointers.see('m', e.clientX, e.clientY, { mouse: true }); });
  }

  // ---------- helpers ----------
  t(...a) { return this.ctx.t(...a); }
  get lang() { return this.ctx.i18n.lang; }
  breathMode() { return this.ctx.controller() === 'cam' ? this.ctx.settings.get('breath') : 'hand'; }
  tension() { const d = this.dive; return d.state === 'play' && d.diver.mode !== 'surface' ? Math.max(0, ...d.sharks.map(s => s.hungry)) : 0; }
  hud() {
    const d = this.dive, lives = Math.max(0, d.lives);
    this.ctx.hud('score', '⭐ ' + d.score); this.ctx.hud('words', '🛶 ' + d.words); this.ctx.hud('lives', '♥'.repeat(lives) + '♡'.repeat(3 - lives));
  }
  say(s) { this.ctx.say(s); }
  /** Only the easy level names the next letter; the others ask the child to work it out. */
  needText() { return this.dive.help ? this.t('need', this.dive.needed) : this.t('needAny'); }
  /** The same, to be said aloud (letters by their names: "Pegue a letra bê"). */
  needSpeech() { return this.dive.help ? this.t('need', letterName(this.lang, this.dive.needed)) : this.t('needAny'); }
  showGo(label) { this.go = { label, hold: [0, 0] }; this.ctx.flash(this.ctx.controller() === 'mouse' ? this.t('tapGo') : this.t('grabGo'), 99e6); }
  bubble(x, y, n = 1, big = 0) { for (let i = 0; i < n; i++) this.bubbles.push({ x: x + this.ctx.rng.rnd(-0.15, 0.15), y, r: this.ctx.rng.rnd(0.05, 0.12 + big), vy: this.ctx.rng.rnd(1, 2.2), ph: this.ctx.rng.rnd(0, 6) }); }

  /** Narration for a letter that lands in the canoe: "B", then "B com A: BA", then "BA com LA: BALA". */
  letterSpeech({ letter, chunk, joined, done }) {
    const lang = this.lang, and = this.t('and');
    let s = letterName(lang, letter);
    if (chunk && chunk.length > 1) s = this.t('join', [...chunk].map(c => letterName(lang, c)).join(and), sayChunk(lang, chunk));
    if (joined?.length > 1) s += '. ' + this.t('join', joined.map(c => sayChunk(lang, c)).join(and), sayWord(lang, joined.join('')));
    if (done) s += '. ' + this.t('complete', sayWord(lang, this.dive.entry.word)) + ' ' + this.ctx.rng.pick(this.t('praise'));
    return s;
  }
  letterBanner({ chunk, joined }) {
    if (!chunk) return '';
    let s = chunk.length > 1 ? `${[...chunk].join(' + ')} = ${chunk}` : chunk;
    if (joined?.length > 1) s += `\n${joined.join(' + ')} = ${joined.join('')}`;
    return s;
  }

  // ---------- reactions to the rules ----------
  #react(bus) {
    const { flash, rng } = this.ctx;
    bus.on('ready', () => { this.showGo(this.t('go')); this.bubbles = []; });
    bus.on('score', () => this.hud());
    bus.on('word', ({ entry }) => {
      this.go = null; this.pop = []; this.sail = 0; this.player = this.ctx.player?.() || {};
      const w = sayWord(this.lang, entry.word);
      flash(entry.emoji + (this.dive.level === 0 ? ' ' + entry.word : ''), 2400); this.say(this.t('word', w));
    });
    bus.on('go', () => {
      const m = this.breathMode(), ctrl = this.ctx.controller();
      const hint = ctrl === 'mouse' ? this.t('tapDive') : m === 'face' ? this.t('breathe') : this.t('pointDown');
      flash(this.needText() + '\n' + hint, 3200); this.say(hint);
    });
    bus.on('dive', () => { const d = this.dive.diver; this.sfx.splash(); this.bubble(d.x, d.y, 10, 0.08); this.ctx.particles.emit(16, this.L.sx(d.x), this.L.surfaceY, { c: '#e9fdff', sp: 260, life: 0.6 }); });
    bus.on('leak', () => { flash(this.t('leak'), 1200); this.sfx.bubbles(4); });
    bus.on('grab', ({ block }) => { this.sfx.pop(); this.sfx.rise(); this.ctx.particles.emit(12, this.L.sx(block.x), this.L.sy(block.y), { c: '#ffd47a', sp: 200, life: 0.5, g: -100 }); this.say(letterName(this.lang, block.letter)); });
    bus.on('wrongBlock', ({ block, needed }) => {
      this.sfx.bonk(); this.ctx.particles.text(this.L.sx(block.x), this.L.sy(block.y), '✗', '#ff8a8a');
      this.say(this.dive.help ? this.t('wrongBlock', letterName(this.lang, block.letter), letterName(this.lang, needed)) : this.t('wrongAny', letterName(this.lang, block.letter)));
    });
    bus.on('noAir', () => { flash(this.t('noAir'), 1500); this.sfx.bubbles(6); });
    bus.on('surfaced', ({ empty }) => { if (empty) { this.sfx.splash(); if (this.dive.state === 'play') { flash(this.needText(), 1500); if (!this.justHelped) this.say(this.needSpeech()); this.justHelped = false; } } });
    bus.on('help', ({ needed }) => { this.sfx.join(); this.justHelped = true; this.say(this.t('help', letterName(this.lang, needed))); });
    bus.on('letter', p => {
      this.sfx.ding(p.index); if (p.chunk) setTimeout(this.sfx.join, 350);
      this.pop[p.index] = 1;
      const banner = this.letterBanner(p);
      if (banner) flash(banner, 2600);
      this.say(this.letterSpeech(p));
      if (!p.done) setTimeout(() => { if (this.dive.state === 'play' && this.dive.diver.mode === 'surface') this.ctx.flash((banner ? banner + '\n' : '') + this.needText(), 1800); }, 2600);
    });
    bus.on('complete', () => {
      this.sfx.word();
      for (let i = 0; i < 4; i++) setTimeout(() => this.ctx.particles.emit(30, rng.rnd(0, this.L.W), this.L.H * 0.15, { c: rng.pick(['#ffd23f', '#ff5c8a', '#5af0a0', '#7af', '#fff']), sp: 380, life: 1.4 }), i * 250);
    });
    bus.on('eaten', () => {
      this.sfx.warn(); setTimeout(this.sfx.chomp, 600); setTimeout(this.sfx.gulp, 900); setTimeout(this.sfx.burp, 2000);
      setTimeout(() => flash(this.t('eaten'), 1200), 600); setTimeout(() => this.say(this.t('eatenSay')), 700);
      setTimeout(() => flash(this.t('burp'), 800), 2000);
    });
    bus.on('respawn', () => { flash(this.t('respawn'), 1600); this.sfx.splash(); });
    bus.on('over', ({ score, words, best }) => {
      this.ctx.store.set('best', best); this.sfx.over();
      const s = this.t('over', score, words, best); this.ctx.flash(s, 99e6); this.say(s.split('\n')[0]);
    });
    bus.on('again', () => this.showGo(this.t('again')));
  }

  // ---------- GameApp hooks ----------
  idle() { this.hud(); }
  resize(surface) { this.L = computeLayout(surface.w, surface.h); this.bg = null; }
  ready() { this.ctx.flash('', 1); this.breath.reset(); this.dive.ready(); }
  previewSfx(kind) { (kind === 'button' ? this.sfx.button : this.sfx.pop)(); }
  onCameraLost(mode) { this.ctx.flash(mode === 'hands' ? this.t('showHands') : this.t('cantSee'), 1600); }
  onResume({ restart }) { if (!restart && this.dive.state === 'play' && this.dive.diver.mode === 'surface') this.ctx.flash(this.needText(), 1500); }
  onTrack(res) { if ('face' in (res.extra || {})) { this.face = res.extra.face; if (this.face) this.faceAt = performance.now(); } }

  /** Mouse / finger: tap GO, or tap the sea to dive toward that spot. */
  pointerDown(x, y) {
    this.ctx.pointers.see('m', x, y, { mouse: true });
    const L = this.L, wx = L.wx(x), wy = L.wy(y);
    if (this.go) { const g = GO.find(b => Math.hypot(b.x - wx, b.y - wy) < 1.3); if (g) this.#pressGo(g); return; }
    this.dive.setTarget({ x: wx, y: wy });
    if (wy > WORLD.surface + 0.4) this.dive.dive();
  }

  #pressGo(g) {
    this.sfx.pop(); this.ctx.particles.emit(20, this.L.sx(g.x), this.L.sy(g.y), { c: '#e9fdff', sp: 300, life: 0.6 });
    this.go = null; this.ctx.flash('', 1); this.dive.newGame();
  }

  /** The hand that steers: the one that moved most lately (with a little stickiness). */
  #leadPointer(dt) {
    const list = this.ctx.pointers.list();
    if (!list.length) { this.lead = null; return null; }
    for (const p of list) p.act = lerp(p.act || 0, Math.hypot(p.vx || 0, p.vy || 0), clamp(dt * 3, 0, 1));
    const cur = list.find(p => p.id === this.lead);
    const best = list.reduce((a, b) => ((b.act || 0) > (a.act || 0) ? b : a));
    if (!cur || (best.act || 0) > (cur.act || 0) * 1.6 + 30) this.lead = best.id;
    return list.find(p => p.id === this.lead);
  }

  update(dt) {
    const d = this.dive, L = this.L, ctrl = this.ctx.controller(), dv = d.diver;
    const p = this.#leadPointer(dt);
    // GO bubbles: touch one with a hand for a moment
    if (this.go) {
      for (const h of this.ctx.pointers.list()) {
        if (h.mouse) continue;
        GO.forEach((g, i) => { if (Math.hypot(L.wx(h.sx) - g.x, L.wy(h.sy) - g.y) < 1.2) { this.go.hold[i] += dt; if (this.go.hold[i] > 0.35) this.#pressGo(g); } });
        if (!this.go) break;
      }
    }
    d.setTarget(p ? { x: L.wx(p.sx), y: L.wy(p.sy) } : ctrl === 'mouse' ? d.target : null);
    // breath from the face
    if (this.breathMode() === 'face' && ctrl === 'cam') {
      const fresh = performance.now() - this.faceAt < 400 ? this.face : null;
      const ev = this.breath.update(dt, fresh);
      if (d.state === 'play') {
        if (ev === 'dive' && dv.mode === 'surface') d.dive();
        d.setMouthOpen(dv.mode === 'dive' && this.breath.leaking);
        if (!fresh && dv.mode === 'surface' && performance.now() - this.lastHint > 4000) { this.lastHint = performance.now(); this.ctx.flash(this.t('showFace'), 1600); }
      }
    } else d.setMouthOpen(false);
    d.update(dt);
    // bubbles: a trickle from the diver, a stream when the mouth is open
    if (d.state === 'play' && dv.mode !== 'surface' && this.ctx.rng.chance(dt * (d.mouthOpen ? 18 : 2.5))) this.bubble(dv.x + dv.dir * 0.4, dv.y - 0.2, d.mouthOpen ? 2 : 1);
    for (const b of this.bubbles) { b.y -= b.vy * dt; b.x += Math.sin(b.ph + b.y * 3) * dt * 0.3; }
    this.bubbles = this.bubbles.filter(b => b.y > WORLD.surface);
    // low air warning
    this.warnT -= dt;
    if (d.state === 'play' && dv.mode === 'dive' && dv.air < 0.3 && this.warnT <= 0) { this.warnT = 0.5; this.sfx.warn(); }
    this.pop = this.pop.map(k => Math.max(0, (k || 0) - dt * 1.5));
    this.sail = d.state === 'celebrate' ? clamp((d.elapsed - 1.6) / 2, 0, 1) : 0;
  }

  // ---------- drawing ----------
  render(cx, time) {
    const d = this.dive, L = this.L, rng = this.ctx.rng;
    this.bg ||= this.ctx.surface.layer((b, W, H) => paintSea(b, W, H, L, rng));
    cx.drawImage(this.bg, 0, 0, L.W, L.H);
    drawDeep(cx, L, time);
    const needed = d.needed, showBlocks = !['menu', 'ready', 'over'].includes(d.state) || d.state === 'over';
    if (showBlocks) for (const b of d.blocks) drawBlock(cx, L, b.x, b.y, b.letter, { glow: b.letter === needed && d.help ? 0.6 + Math.sin(time * 5) * 0.4 : 0, tilt: Math.sin(time + b.phase) * 0.08, alpha: b.cool > 0 ? 0.6 : 1 });
    for (const b of this.bubbles) { cx.strokeStyle = '#e9fdffcc'; cx.lineWidth = 2; cx.beginPath(); cx.arc(L.sx(b.x), L.sy(b.y), b.r * L.s, 0, TAU); cx.stroke(); }
    this.#drawSharks(cx, time);
    const atSurface = d.diver.mode === 'surface' && d.state !== 'eaten';
    if (!atSurface) this.#drawDiver(cx, time);
    drawWaves(cx, L, time);
    drawCanoe(cx, L, time, { entry: d.entry, canoe: d.canoe, needed, sail: this.sail, pop: this.pop });
    if (atSurface) this.#drawDiver(cx, time);
    drawWordCard(cx, L, d.entry, d.state === 'celebrate');
    if (d.state === 'play') this.#drawMeters(cx, time);
    if (this.go) this.#drawGo(cx, time);
    this.ctx.particles.draw(cx, L.R);
    this.#drawHands(cx, time);
  }

  #drawSharks(cx, time) {
    const d = this.dive, L = this.L, bite = d.state === 'eaten' ? d.bite : null, e = d.elapsed;
    for (const s of d.sharks) {
      if (bite && bite.shark === s) {
        const k = ease(clamp(e / 0.45, 0, 1)), to = { x: bite.at.x - s.dir * 1.0, y: bite.at.y };
        const jaw = e < 0.45 ? k : e < 0.65 ? 1 : e < 0.75 ? 1 - (e - 0.65) / 0.1 : e < 2.0 ? Math.abs(Math.sin((e - 0.75) * 9)) * 0.22 : e < 2.35 ? 0.55 : 0;
        const bulge = e < 0.7 ? 0 : e < 2.0 ? 1 : Math.max(0, 1 - (e - 2.0) / 0.4);
        drawShark(cx, L, { x: lerp(bite.from.x, to.x, k), y: lerp(bite.from.y, to.y, k), dir: s.dir }, { t: time, jaw, bulge, hungry: 1, wiggle: e > 0.75 && e < 2.0 ? 1 : 0 });
        if (e > 2.0 && e < 2.5 && this.ctx.rng.chance(0.5)) this.bubble(to.x + s.dir * 1.3, to.y - 0.1, 2, 0.1);
      } else drawShark(cx, L, s, { t: time, hungry: s.hungry, jaw: s.hungry * 0.35 });
    }
  }

  #drawDiver(cx, time) {
    const d = this.dive, L = this.L, dv = d.diver, carry = dv.carry;
    if (['menu', 'ready'].includes(d.state) && !this.go) return;
    const base = { avatar: this.player?.avatar, t: time, dir: dv.dir, inhale: this.breath.inhale, leaking: d.mouthOpen };
    if (d.state === 'eaten' && d.bite) {
      const e = d.elapsed, b = d.bite, s = b.shark;
      if (e > 0.72) return;
      const k = clamp((e - 0.4) / 0.32, 0, 1), m = { x: b.at.x + s.dir * 0.2, y: b.at.y + 0.1 };
      drawDiver(cx, L, { ...base, x: lerp(b.at.x, m.x, k), y: lerp(b.at.y, m.y, k), dir: -s.dir, pose: 'eaten', scale: 1 - k * 0.85, spin: k * 2 });
      return;
    }
    const under = dv.mode !== 'surface';
    const blink = dv.grace > 0 && Math.floor(time * 8) % 2 ? 0.45 : 1;
    const hand = drawDiver(cx, L, { ...base, x: dv.x, y: under ? dv.y : WORLD.surface, pose: d.state === 'celebrate' ? 'cheer' : under ? 'swim' : 'float', alpha: blink });
    if (carry) drawBlock(cx, L, hand.x, hand.y, carry.letter, { size: 0.75, glow: 0.5 });
  }

  #drawMeters(cx, time) {
    const d = this.dive, L = this.L, dv = d.diver, s = L.s;
    if (dv.mode !== 'surface') {
      // air ring around the diver + bar
      const x = L.sx(dv.x), y = L.sy(dv.y) - s * 0.95, a = dv.air, c = a > 0.5 ? '#5af0a0' : a > 0.25 ? '#ffd23f' : '#ff5a5a';
      cx.lineWidth = s * 0.1; cx.strokeStyle = '#0006'; cx.beginPath(); cx.arc(x, y, s * 0.28, 0, TAU); cx.stroke();
      cx.strokeStyle = c; cx.beginPath(); cx.arc(x, y, s * 0.28, -Math.PI / 2, -Math.PI / 2 + TAU * a); cx.stroke();
      cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = `800 ${s * 0.26}px ${FONT}`; cx.fillText(a < 0.25 && Math.floor(time * 4) % 2 ? '!' : '🫧', x, y);
    } else if (this.breathMode() === 'face') {
      // breathe-in ring above the head: fills while the mouth is open
      const x = L.sx(dv.x), y = L.sy(WORLD.surface) - s * 1.55, k = this.breath.inhale, full = k >= this.breath.o.full;
      cx.fillStyle = '#ffffffd0'; cx.beginPath(); cx.arc(x, y, s * 0.42, 0, TAU); cx.fill();
      cx.lineWidth = s * 0.11; cx.strokeStyle = full ? '#5af0a0' : '#3aa0ff'; cx.beginPath(); cx.arc(x, y, s * 0.42, -Math.PI / 2, -Math.PI / 2 + TAU * k); cx.stroke();
      cx.font = `${s * 0.45}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText(full ? '😶' : this.breath.open ? '😮' : '😗', x, y + s * 0.03);
      if (!this.breath.seen) { cx.font = `800 ${s * 0.22}px ${FONT}`; cx.fillStyle = '#ff5a5a'; cx.fillText('?', x + s * 0.4, y - s * 0.35); }
    }
  }

  #drawGo(cx, time) {
    const L = this.L, s = L.s;
    GO.forEach((g, i) => {
      const x = L.sx(g.x), y = L.sy(g.y + Math.sin(time * 2 + i) * 0.12), r = s * (1 + (this.go.hold[i] || 0) * 0.5);
      const gr = cx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      gr.addColorStop(0, '#ffffffee'); gr.addColorStop(1, '#7fdcffaa');
      cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill();
      cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.stroke();
      cx.fillStyle = '#0a4f78'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; fitFont(cx, this.go.label, r * 0.6, r * 1.6); cx.fillText(this.go.label, x, y);
    });
  }

  /** Where each hand points: a glowing ring; the leading hand is bigger. */
  #drawHands(cx, time) {
    const s = this.L.s;
    for (const p of this.ctx.pointers.list()) {
      if (p.mouse && this.ctx.controller() === 'mouse' && !this.go) continue;
      const lead = p.id === this.lead, r = s * (lead ? 0.32 : 0.22);
      cx.strokeStyle = lead ? '#ffd23f' : '#ffffffaa'; cx.lineWidth = lead ? 5 : 3;
      cx.beginPath(); cx.arc(p.sx, p.sy, r + Math.sin(time * 6) * 2, 0, TAU); cx.stroke();
      cx.font = `${r * 1.2}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('✋', p.sx, p.sy);
    }
  }
}

