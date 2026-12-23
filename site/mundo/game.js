// MundoGame: connects the trip rules (domain/Journey) to the map, the explorer and the voice.
// Input becomes movement: a raised hand is a joystick around the middle of the screen,
// a tap or drag walks to that point, arrow keys walk too. Journey events become speech,
// sound and animation (Observer), like the other games.
import { TAU, clamp, follow } from '../shared/core/math.js';
import { FONT, fitFont } from '../shared/render/draw.js';
import { topClear } from '../shared/ui/mobile.js';
import { COUNTRIES, Q } from './data/world.js';
import { ATLAS } from './data/atlas.js';
import { CountryIndex, MAP, buildCountries, clampToMap, oceanAt } from './domain/geo.js';
import { Journey } from './domain/journey.js';
import { sayForeign } from './presentation/foreign-voice.js';
import { MapView } from './presentation/map-view.js';
import { countryName, joinList, languageList } from './presentation/names.js';
import { drawBoat, drawHull, drawPlayer } from './presentation/player.js';
import { createSfx, createSong } from './presentation/sounds.js';
import { VisitView } from './presentation/visit-view.js';

const SPEEDS = [0.17, 0.28, 0.42];      // map units per second at full stick
const DEAD = 0.2;                        // joystick dead zone (fraction of half the screen)
const START = 'BR';
const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] };
const latinOnly = s => s.replace(/[^\p{Script=Latin}\p{P}\s]/gu, '').replace(/\s+/g, ' ').trim();

export class MundoGame {
  constructor(ctx) {
    this.ctx = ctx;
    this.countries = buildCountries(COUNTRIES, Q);
    this.index = new CountryIndex(this.countries);
    this.map = new MapView(this.countries);
    this.journey = new Journey({ bus: ctx.bus, rng: ctx.rng, store: ctx.store, index: this.index });
    this.sfx = createSfx(ctx.audio);
    this.song = createSong(() => this.journey.scene === 'visit');
    const home = this.index.get(START);
    this.p = { x: home.label[0], y: home.label[1], vx: 0, vy: 0, facing: 1, walk: 0, moving: false, sea: false };
    this.cam = { x: this.p.x, y: this.p.y, s: 300 };
    this.keys = new Set();
    this.target = null; this.press = false; this.mouse = null;
    this.visit = null; this.trans = 0; this.queue = [];
    this.stick = null; this.enterBtn = null; this.hint = false; this.banner = null;
    this.avatar = ctx.player?.().avatar;
    this.#react(ctx.bus);
    this.#bindInput();
  }

  // ---------- helpers ----------
  t(...a) { return this.ctx.t(...a); }
  name(c) { return c.id === 'AQ' && this.ctx.i18n.lang === 'pt' ? 'Antártida' : countryName(c, this.ctx.i18n.locale); }
  speaking() { return !!this.ctx.narrator?.speaking; }
  /** Says it now (cutting what is being said). */
  say(s) { this.queue = []; this.ctx.say(s); }
  /** Says it after what is being said now. */
  sayAfter(s) { this.queue.push(s); }
  hud() {
    this.ctx.hud('passport', '🛂 ' + this.t('passport', this.journey.stamps.size));
    const on = this.journey.quest || this.journey.stars > 0;
    this.ctx.hud('stars', on ? '⭐ ' + this.journey.stars : '');
    const pill = this.ctx.shell.root.querySelector('[data-hud="stars"]'); if (pill) pill.hidden = !on;
  }

  card(c, topic) {
    const T = this.t('topics'), lang = this.ctx.i18n.lang, rich = ATLAS[c.id];
    if (rich) {
      const f = rich.f.find(x => x[0] === topic);
      return { topic, emoji: f[1], title: T[topic], text: lang === 'en' ? f[3] : f[2], hello: topic === 'lang' && rich.hello.l ? rich.hello.w : null };
    }
    const and = this.t('and');
    if (topic === 'where') {
      const nbs = joinList(c.nb.map(id => this.index.get(id)).filter(Boolean).map(n => this.name(n)), and);
      return { topic, emoji: '🧭', title: T.where, text: this.t('whereText', this.t('contIn')[c.cont], nbs) };
    }
    if (topic === 'capital') return { topic, emoji: '🏙️', title: T.capital, text: this.t('capText', c.cap) };
    const langs = languageList(c.langs, this.ctx.i18n.locale, and);
    return { topic, emoji: '🗣️', title: T.lang, text: langs ? this.t('langText', langs) : '—' };
  }

  intro(c) {
    const conts = this.t('conts');
    return { topic: null, emoji: c.flag, title: this.name(c), text: [conts[c.cont], c.cap].filter(Boolean).join(' · ') + '\n' + (this.ctx.controller() === 'cam' ? this.t('exploreHint') : this.t('exploreTap')) };
  }

  // ---------- reactions to the rules ----------
  #react(bus) {
    bus.on('arrive', ({ country }) => {
      if (this.journey.scene !== 'map') return;
      this.sfx.arrive(); this.banner = { c: country, t: 0 };
      if (!this.speaking()) this.ctx.say(this.name(country));
    });
    bus.on('leave', () => { this.banner = null; });
    bus.on('missionDone', ({ target }) => {
      this.sfx.win(); this.hint = false;
      this.ctx.particles.text(this.ctx.surface.w / 2, this.ctx.surface.h * 0.4, '🎯 ⭐', '#ffd23f', 2);
      this.pendingSay = this.t('missionDone', this.name(target));
      this.hud();
    });
    bus.on('enter', ({ country, topics }) => {
      this.sfx.enter(); this.trans = 1; this.banner = null;
      this.ctx.store.set('pos', [this.p.x, this.p.y]);
      const rich = ATLAS[country.id];
      this.visit = new VisitView(country, topics, rich ? t => rich.f.find(f => f[0] === t)?.[1] : undefined);
      this.visit.layout(this.ctx.surface.w, this.ctx.surface.h);
      this.say(this.pendingSay || this.t('welcome', this.name(country))); this.pendingSay = null;
    });
    bus.on('missionWrong', ({ country }) => this.sayAfter(this.t('missionWrong', this.name(country))));
    bus.on('fact', ({ country, topic }) => {
      const k = this.card(country, topic); this.visit.card = k; this.visit.fade = 0.4; this.sfx.pop();
      let speech = k.title + '. ' + k.text;
      const hello = topic === 'lang' && ATLAS[country.id]?.hello;
      if (hello?.l) speech += ' ' + this.t('helloIs', latinOnly(hello.w));
      this.say(speech);
      if (hello?.l && this.ctx.i18n.locale.slice(0, 2) !== hello.l.slice(0, 2)) {
        const foreign = () => sayForeign(hello.w, hello.l, { enabled: () => this.ctx.settings.get('speak') });
        this.ctx.narrator?.after ? this.ctx.narrator.after(foreign) : foreign();
      }
    });
    bus.on('stamp', ({ country }) => {
      setTimeout(() => { if (this.visit) { this.visit.stampT = 2.4; this.sfx.stamp(); } }, 500);
      this.sayAfter(this.t('stamp', this.name(country)));
      this.hud();
    });
    bus.on('exit', () => { this.sfx.exit(); this.visit = null; this.trans = 1; this.target = null; this.hud(); });
    bus.on('mission', ({ target }) => {
      this.hint = false; this.sfx.mission();
      const s = this.t('mission', ATLAS[target.id].clue[this.ctx.i18n.lang] || ATLAS[target.id].clue.pt);
      this.journey.scene === 'map' ? this.say(s) : this.sayAfter(s);
    });
    bus.on('hint', ({ target }) => { this.hint = true; this.say(this.t('hint', this.t('contIn')[target.cont])); });
  }

  // ---------- input ----------
  #bindInput() {
    addEventListener('keydown', e => {
      if (e.target.closest?.('input,select,textarea')) return;
      const k = KEYS[e.key] ? e.key : KEYS[e.key?.toLowerCase()] ? e.key.toLowerCase() : null;
      if (k) { this.keys.add(k); this.target = null; e.preventDefault(); }
      if (e.key === 'Enter' && !this.ctx.isPaused()) this.journey.scene === 'map' ? this.journey.enter() : this.journey.exit();
    });
    addEventListener('keyup', e => { this.keys.delete(e.key); this.keys.delete(e.key?.toLowerCase()); });
    addEventListener('blur', () => this.keys.clear());
    const stage = this.ctx.shell.ref.stage;
    stage.addEventListener('pointermove', e => {
      this.mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null;
      if (this.press && this.journey.scene === 'map') this.target = this.toMap(e.clientX, e.clientY);
    });
    addEventListener('pointerup', () => { this.press = false; });
    stage.addEventListener('pointerleave', () => { this.mouse = null; });
  }

  toMap(x, y) { const { w, h } = this.ctx.surface; return clampToMap(this.cam.x + (x - w / 2) / this.cam.s, this.cam.y + (y - h / 2) / this.cam.s); }
  toScreen(x, y) { const { w, h } = this.ctx.surface; return [w / 2 + (x - this.cam.x) * this.cam.s, h / 2 + (y - this.cam.y) * this.cam.s]; }

  /** Camera hands that count: in body mode a hand resting low is ignored, so lowering both hands stops. */
  hands() {
    const h = this.ctx.surface.h, body = this.ctx.settings.get('mode') === 'body';
    return this.ctx.pointers.list().filter(p => p.id !== 'm' && (!body || p.sy < h * 0.8));
  }

  pointerDown(x, y) {
    this.ctx.audio.unlock();
    if (this.journey.scene === 'visit') {
      const b = this.visit?.at(x, y);
      if (b) { b.pop = 1; b.dwell = 0; b.latched = true; this.#openBubble(b); }
      return;
    }
    const e = this.enterBtn;
    if (e && x > e.x && x < e.x + e.w && y > e.y && y < e.y + e.h) { this.journey.enter(); return; }
    this.press = true; this.target = this.toMap(x, y);
  }

  #openBubble(b) { if (b.topic === 'exit') this.journey.exit(); else this.journey.open(b.topic); }

  // ---------- GameApp hooks ----------
  idle() { this.hud(); this.avatar = this.ctx.player?.().avatar; }
  resize(s) {
    this.cam.s = Math.max(s.w, s.h) * 2.1 / 5.47;
    this.visit?.layout(s.w, s.h);
  }
  ready() {
    this.avatar = this.ctx.player?.().avatar;
    const pos = this.ctx.store.get('pos', null), home = this.index.get(START);
    [this.p.x, this.p.y] = pos ? clampToMap(pos[0], pos[1]) : home.label;
    this.cam.x = this.p.x; this.cam.y = this.p.y;
    this.journey.reset(); this.visit = null; this.target = null; this.queue = []; this.hint = false;
    this.journey.walk(0, this.p.x, this.p.y, true); // finds where we are...
    this.journey.armed = false;                      // ...without going in before the explorer moves
    this.ctx.flash(this.t('start') + '\n' + (this.ctx.controller() === 'cam' ? this.t('startCam') : this.t('startTap')), 2500);
    this.say(this.t('start'));
    if (this.ctx.settings.get('play') === 'quest') setTimeout(() => { this.journey.startQuest(true); this.hud(); }, 1800);
    this.hud();
  }
  previewSfx(kind) { (kind === 'button' ? this.sfx.button : this.sfx.pop)(); }
  onCameraLost(mode) { this.ctx.flash(mode === 'hands' ? this.t('showHands') : this.t('cantSee'), 1600); }
  onResume() { this.keys.clear(); }
  onLangChange() { this.hud(); }

  update(dt, time) {
    this.time = time;
    this.trans = Math.max(0, this.trans - dt * 2.2);
    if (this.queue.length && !this.speaking()) this.ctx.say(this.queue.shift());
    if (this.journey.scene === 'visit') return this.#updateVisit(dt);
    this.#updateMap(dt);
  }

  #updateVisit(dt) {
    const pts = this.hands().map(p => ({ x: p.sx, y: p.sy }));
    if (this.mouse) pts.push(this.mouse);
    const b = this.visit.update(dt, pts);
    if (b) this.#openBubble(b);
  }

  #updateMap(dt) {
    const { w, h } = this.ctx.surface, p = this.p, j = this.journey;
    let dx = 0, dy = 0, mag = 0;
    // 1) camera hand as joystick: the hand farthest from the middle wins
    this.stick = null;
    for (const hd of this.hands()) {
      const ux = (hd.sx - w / 2) / (Math.min(w, h) / 2), uy = (hd.sy - h / 2) / (Math.min(w, h) / 2), m = Math.hypot(ux, uy);
      if (m > DEAD && m > mag) { mag = m; dx = ux / m; dy = uy / m; this.stick = { x: hd.sx, y: hd.sy }; }
    }
    if (mag) { mag = clamp((mag - DEAD) / 0.6, 0.25, 1); this.target = null; }
    // 2) keys
    if (!mag && this.keys.size) { for (const k of this.keys) { dx += KEYS[k][0]; dy += KEYS[k][1]; } const m = Math.hypot(dx, dy); if (m) { dx /= m; dy /= m; mag = 1; } }
    // 3) tap / drag target
    if (!mag && this.target) {
      const tx = this.target[0] - p.x, ty = this.target[1] - p.y, m = Math.hypot(tx, ty);
      if (m < 0.006) this.target = null; else { dx = tx / m; dy = ty / m; mag = clamp(m * this.cam.s / 60, 0.3, 1); }
    }
    const v = SPEEDS[this.ctx.settings.get('speed')] ?? SPEEDS[1];
    const k = follow(dt, 10);
    p.vx += (dx * mag * v - p.vx) * k; p.vy += (dy * mag * v - p.vy) * k;
    const sp = Math.hypot(p.vx, p.vy);
    p.moving = sp > v * 0.08;
    if (p.moving) {
      [p.x, p.y] = clampToMap(p.x + p.vx * dt, p.y + p.vy * dt);
      if (Math.abs(p.vx) > v * 0.05) p.facing = p.vx > 0 ? 1 : -1;
      const before = p.walk; p.walk = (p.walk + dt * (1.5 + sp / v * 1.6)) % 1;
      if (!p.sea && (before < 0.5) !== (p.walk < 0.5)) this.sfx.step();
    }
    const kc = follow(dt, 3.5);
    this.cam.x += (p.x - this.cam.x) * kc; this.cam.y += (p.y - this.cam.y) * kc;
    // keep the empty space around the map off the screen when the map is tall enough
    const half = h / 2 / this.cam.s;
    if (MAP.maxY - MAP.minY > half * 2) this.cam.y = clamp(this.cam.y, MAP.minY + half, MAP.maxY - half);
    j.walk(dt, p.x, p.y, p.moving);
    const sea = !j.here;
    if (sea && !p.sea && p.moving) this.sfx.splash();
    p.sea = sea;
    if (this.banner) this.banner.t += dt;
  }

  // ---------- drawing ----------
  render(cx, time) {
    const { w: W, h: H } = this.ctx.surface;
    if (this.journey.scene === 'visit' && this.visit) {
      this.visit.draw(cx, { time, t: (...a) => this.t(...a), name: c => this.name(c), seen: this.journey.seenTopics(this.visit.country.id), intro: this.intro(this.visit.country) });
      this.#drawPlayerInVisit(cx, W, H, time);
    } else this.#renderMap(cx, W, H, time);
    this.#drawHands(cx, W, H);
    this.ctx.particles.draw(cx, Math.min(W, H) * 0.06);
    if (this.trans) { cx.fillStyle = `rgba(255,255,255,${this.trans})`; cx.fillRect(0, 0, W, H); }
  }

  #renderMap(cx, W, H, time) {
    const j = this.journey, p = this.p, target = j.missionTarget;
    this.map.draw(cx, W, H, this.cam, {
      time, here: j.here, target: this.hint ? target : null, stamps: j.stamps,
      name: c => this.name(c), ocean: id => this.t('oceans')[id]
    });
    // tap target marker
    if (this.target) { const [tx, ty] = this.toScreen(...this.target); cx.strokeStyle = 'rgba(255,255,255,.9)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(tx, ty, 10 + Math.sin(time * 8) * 3, 0, TAU); cx.stroke(); }
    // the explorer
    const [sx, sy] = this.toScreen(p.x, p.y), size = clamp(Math.min(W, H) * 0.12, 60, 120);
    const prog = j.enterProgress;
    if (prog > 0) {
      cx.fillStyle = 'rgba(255,255,255,.25)'; cx.beginPath(); cx.arc(sx, sy - size * 0.5, size * 0.75, 0, TAU); cx.fill();
      cx.strokeStyle = '#ffd23f'; cx.lineWidth = size * 0.1; cx.lineCap = 'round';
      cx.beginPath(); cx.arc(sx, sy - size * 0.5, size * 0.75, -Math.PI / 2, -Math.PI / 2 + TAU * prog); cx.stroke();
    }
    if (p.sea) { drawBoat(cx, sx, sy, size, { facing: p.facing, time }); drawPlayer(cx, this.avatar, sx, sy - size * 0.2, size * 0.85, { facing: p.facing, pose: 'boat', time }); drawHull(cx, sx, sy, size, { facing: p.facing, time }); }
    else drawPlayer(cx, this.avatar, sx, sy, size, { facing: p.facing, pose: p.moving ? 'walk' : 'stand', time });
    // joystick arrow
    if (this.stick && p.moving) {
      const a = Math.atan2(p.vy, p.vx), r0 = size * 0.9, r1 = size * 1.4, y0 = sy - size * 0.5;
      cx.strokeStyle = 'rgba(255,255,255,.85)'; cx.fillStyle = 'rgba(255,255,255,.85)'; cx.lineWidth = size * 0.08;
      cx.beginPath(); cx.moveTo(sx + Math.cos(a) * r0, y0 + Math.sin(a) * r0); cx.lineTo(sx + Math.cos(a) * r1, y0 + Math.sin(a) * r1); cx.stroke();
      cx.beginPath(); cx.moveTo(sx + Math.cos(a) * (r1 + size * 0.2), y0 + Math.sin(a) * (r1 + size * 0.2)); cx.lineTo(sx + Math.cos(a + 2.5) * size * 0.25 + Math.cos(a) * r1, y0 + Math.sin(a + 2.5) * size * 0.25 + Math.sin(a) * r1); cx.lineTo(sx + Math.cos(a - 2.5) * size * 0.25 + Math.cos(a) * r1, y0 + Math.sin(a - 2.5) * size * 0.25 + Math.sin(a) * r1); cx.fill();
    }
    this.#drawBanner(cx, W, H, time);
    this.#drawMission(cx, W, H, time);
    this.map.drawMini(cx, W, H, this.cam, p, { stamps: j.stamps, target, hint: this.hint, time });
  }

  #drawBanner(cx, W, H) {
    const j = this.journey, c = j.here, p = this.p;
    this.enterBtn = null;
    const clear = topClear(W); // the banner starts under the corner buttons and the HUD
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    if (!c) {
      if (!p.sea) return;
      const s = '🌊 ' + this.t('oceans')[oceanAt(p.x, p.y)];
      const fs = fitFont(cx, s, Math.min(40, W * 0.05), W * 0.6), top = clear + fs * 0.7;
      cx.lineWidth = fs * 0.25; cx.strokeStyle = 'rgba(10,30,60,.8)'; cx.fillStyle = '#fff'; cx.strokeText(s, W / 2, top); cx.fillText(s, W / 2, top);
      return;
    }
    const title = c.flag + ' ' + this.name(c) + (ATLAS[c.id] && !j.stamps.has(c.id) ? ' ⭐' : j.stamps.has(c.id) ? ' ✅' : '');
    const fs = fitFont(cx, title, Math.min(52, Math.max(28, W * 0.065), H * 0.09), W * 0.7), top = clear + fs * 0.75 + 4, bw = Math.min(W * 0.8, cx.measureText(title).width + fs * 1.4);
    const sub = this.ctx.controller() === 'mouse' ? null : this.t('stayToEnter');
    const bh = fs * (sub ? 2.2 : 1.5);
    cx.fillStyle = 'rgba(255,253,245,.95)'; cx.beginPath(); cx.roundRect(W / 2 - bw / 2, top - fs * 0.75, bw, bh, 20); cx.fill();
    cx.strokeStyle = '#ffb703'; cx.lineWidth = 4; cx.stroke();
    cx.fillStyle = '#1d1b33'; fitFont(cx, title, fs, bw - fs); cx.fillText(title, W / 2, top);
    if (sub) { cx.font = `700 ${fs * 0.5}px ${FONT}`; cx.fillStyle = '#5a5a8a'; cx.fillText(sub, W / 2, top + fs * 0.85); }
    // big "go in" button (tap / mouse)
    const ew = Math.max(140, fs * 4), eh = fs * 1.3, ex = W / 2 - ew / 2, ey = top - fs * 0.75 + bh + 10;
    cx.fillStyle = '#e8552a'; cx.beginPath(); cx.roundRect(ex, ey, ew, eh, 16); cx.fill();
    cx.fillStyle = '#fff'; cx.font = `800 ${fs * 0.65}px ${FONT}`; cx.fillText('🚪 ' + this.t('enterBtn'), W / 2, ey + eh / 2);
    this.enterBtn = { x: ex, y: ey, w: ew, h: eh };
  }

  #drawMission(cx, W, H, time) {
    const target = this.journey.missionTarget; if (!target) return;
    const clue = ATLAS[target.id].clue[this.ctx.i18n.lang] || ATLAS[target.id].clue.pt, s = this.t('missionShort') + clue;
    const fs = Math.min(30, Math.max(16, W * 0.025));
    cx.font = `800 ${fs}px ${FONT}`; cx.textAlign = 'left'; cx.textBaseline = 'top';
    const mw = Math.min(W * 0.62, 760), x = W - mw - 14;
    const lines = [], words = s.split(' '); let line = '';
    for (const wd of words) { const tl = line ? line + ' ' + wd : wd; if (cx.measureText(tl).width > mw - 28 && line) { lines.push(line); line = wd; } else line = tl; }
    lines.push(line);
    const mh = lines.length * fs * 1.25 + 20, y = H - mh - 14;
    cx.fillStyle = 'rgba(29,27,51,.85)'; cx.beginPath(); cx.roundRect(x, y, mw, mh, 16); cx.fill();
    cx.fillStyle = '#ffd23f'; lines.forEach((l, i) => cx.fillText(l, x + 14, y + 10 + i * fs * 1.25));
    if (!this.hint) return;
    // compass arrow toward the target
    const [tx, ty] = this.toScreen(...target.label), [px, py] = this.toScreen(this.p.x, this.p.y);
    const on = tx > 40 && tx < W - 40 && ty > 40 && ty < H - 40;
    cx.save(); cx.fillStyle = '#ffd23f'; cx.strokeStyle = '#1d1b33'; cx.lineWidth = 3;
    if (on) { cx.translate(tx, ty - 50 - Math.abs(Math.sin(time * 5)) * 16); cx.rotate(Math.PI / 2); }
    else { const a = Math.atan2(ty - py, tx - px), r = Math.min(W, H) * 0.3; cx.translate(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); cx.rotate(a); }
    cx.beginPath(); cx.moveTo(28, 0); cx.lineTo(-16, -20); cx.lineTo(-6, 0); cx.lineTo(-16, 20); cx.closePath(); cx.fill(); cx.stroke();
    cx.restore();
  }

  #drawPlayerInVisit(cx, W, H, time) {
    const L = this.visit.L; if (!L) return;
    const size = clamp(Math.min(W, H) * 0.16, 70, 150);
    drawPlayer(cx, this.avatar, L.land ? L.A.x + L.A.w - size * 0.6 : W - size * 0.7, L.land ? H - 16 : L.C.y - 8, size, { facing: -1, pose: 'hello', time });
  }

  #drawHands(cx) {
    cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const active = new Set(this.hands());
    for (const p of this.ctx.pointers.list()) {
      if (p.id === 'm') continue;
      const on = active.has(p), r = on ? 34 : 24;
      cx.globalAlpha = on ? 0.95 : 0.35;
      cx.fillStyle = 'rgba(255,255,255,.85)'; cx.beginPath(); cx.arc(p.sx, p.sy, r, 0, TAU); cx.fill();
      cx.font = `${r * 1.2}px ${FONT}`; cx.fillText('✋', p.sx, p.sy);
    }
    cx.globalAlpha = 1;
  }
}
