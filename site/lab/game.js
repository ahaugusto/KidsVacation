// LabGame: the Discovery Lab. The child carries a magnifying glass (a raised hand, a finger or
// the mouse) through six places and holds it still over things to discover them.
// Rules (what is where, what was found) live in domain/explore.js and arrive here as events;
// this class turns them into pictures, cards, sounds and speech (Observer).
import { loadPlayer, onPlayerChange, pronounce, isRobot } from '../shared/avatar/index.js';
import { Dwell } from '../shared/core/dwell.js';
import { TAU } from '../shared/core/math.js';
import { SCENES, explain } from './content/index.js';
import { SOURCES } from './content/sources.js';
import { Exploration } from './domain/explore.js';
import { DiscoveryCard } from './presentation/card.js';
import { doorRects, inRect, paintDoor, paintLab, paintScientist, paintTitle } from './presentation/hub.js';
import { drawLens, lensRadius } from './presentation/lens.js';
import { at, blob, emoji, fitBox, label } from './presentation/paint.js';
import { ANIMALS_PAINTER } from './presentation/scenes/animals.js';
import { BIOMES_PAINTER } from './presentation/scenes/biomes.js';
import { BODY_PAINTER } from './presentation/scenes/body.js';
import { CHEMISTRY_PAINTER } from './presentation/scenes/chemistry.js';
import { PHYSICS_PAINTER } from './presentation/scenes/physics.js';
import { SPACE_PAINTER } from './presentation/scenes/space.js';
import { createSfx, createSong } from './presentation/sounds.js';

const PAINTERS = { body: BODY_PAINTER, animals: ANIMALS_PAINTER, space: SPACE_PAINTER, biomes: BIOMES_PAINTER, chemistry: CHEMISTRY_PAINTER, physics: PHYSICS_PAINTER };
const HINT_AFTER = [0, 20, 45];      // seconds without a discovery before sparkles show, by level
const SAY_HINT_AFTER = 40;
const KEY_STEP = 0.05;
const CARD_LINGER = 4;           // seconds the card stays after the magnifier leaves the thing
const LOCK_AT = 0.12;            // dwell progress at which the magnifier snaps onto the thing and holds still
const LOCK_HOLD = 1.5;           // seconds it stays there after the discovery, while the card opens
const LOCK_BREAK = 1.6;          // the hand must go this many lens radii away to pull the magnifier off

export class LabGame {
  constructor(ctx) {
    this.ctx = ctx;
    const { bus, rng, settings, store, audio } = ctx;
    this.ex = new Exploration({ bus, rng, scenes: SCENES, level: () => settings.get('level'), found: store.get('found', {}) });
    this.sfx = createSfx(audio);
    this.song = createSong(() => this.ex.scene?.id || 'hub');
    this.card = new DiscoveryCard();
    this.ui = new Dwell(0.9);
    this.player = loadPlayer();
    onPlayerChange(p => { this.player = p; this.rebuild(); });
    this.t = 0; this.since = 0; this.saidHint = false; this.active = null; this.mouse = null; this.lens = null;
    this.speech = null; this.lastItem = null; this.lock = null;
    this.#react(bus);
    this.#input();
  }

  // ---------- helpers ----------
  t_(...a) { return this.ctx.t(...a); }
  get lang() { return this.ctx.i18n.lang; }
  get level() { return this.ctx.settings.get('level'); }
  name(id) { return this.t_('sc_' + id); }
  say(text) { this.speech = (this.speech ? this.speech + ' ' : '') + text; }
  look() {
    const a = this.player.avatar;
    return { skin: isRobot(a) ? '#cf9468' : a.skin, hair: a.hairColor, eyes: a.eyes, shirt: a.shirt, bottom: a.bottomColor, shoes: a.shoes };
  }
  hud() {
    const s = this.ex.scene;
    if (s) { const p = this.ex.progress(s.id); this.ctx.hud('found', `⭐ ${p.found}/${p.total}`); } else this.ctx.hud('found', '🔬 ' + this.t_('lab'));
    this.ctx.hud('medals', '🏅 ' + SCENES.filter(sc => this.ex.isComplete(sc.id)).length + '/' + SCENES.length);
  }

  /** Redraws the cached pictures of the current place (outside and under the magnifier). */
  rebuild() {
    const surf = this.ctx.surface; if (!surf?.w) return;
    this.box = fitBox(surf.w, surf.h);
    const s = this.ex.scene;
    if (!s) { this.outer = surf.layer(b => paintLab(b, this.box)); this.inner = null; this.doors = doorRects(this.box, SCENES.length); return; }
    const o = { items: this.ex.items, layer: this.ex.layer, level: this.level, lang: this.lang, look: this.look() };
    this.outer = surf.layer(b => PAINTERS[s.id].paint(b, this.box, { ...o, mode: 'outer' }));
    this.inner = surf.layer(b => PAINTERS[s.id].paint(b, this.box, { ...o, mode: 'inner' }));
  }

  /** Round buttons in a place: back to the lab, and the body's layers. */
  buttons() {
    const b = this.box, r = b.h * 0.065, out = [{ id: 'home', icon: '🔬', x: b.x + r * 1.3, y: b.y + r * 1.4, r }];
    (this.ex.scene?.layers || []).forEach((l, i) => out.push({ id: 'layer:' + l.id, layer: l.id, icon: l.icon, x: b.x + r * 1.3, y: b.y + b.h * 0.3 + i * r * 2.5, r }));
    return out;
  }

  buttonAt(x, y) { return this.buttons().find(bt => Math.hypot(x - bt.x, y - bt.y) < bt.r * 1.15) || null; }

  press(id) {
    if (id === 'home') { this.sfx.door(); this.card.hide(); this.ex.leave(); return; }
    if (id.startsWith('layer:')) this.ex.setLayer(id.slice(6));
    if (id.startsWith('door:')) { this.sfx.door(); this.ex.enter(SCENES[+id.slice(5)].id); }
  }

  /** The hand that holds the magnifier: the mouse/keyboard if used, else the highest hand (a raised hand), with a little stickiness. */
  pickHand() {
    const ps = this.ctx.pointers.list(); if (!ps.length) return null;
    const m = ps.find(p => p.id === 'm'); if (m) return m;
    let cur = ps.find(p => p.id === this.active);
    const top = ps.reduce((a, p) => (p.sy < a.sy ? p : a));
    if (!cur || (top !== cur && top.sy < cur.sy - this.ctx.surface.h * 0.12)) cur = top;
    this.active = cur.id;
    return cur;
  }

  // ---------- reactions to the rules ----------
  #react(bus) {
    const { flash, particles } = this.ctx;
    bus.on('enter', ({ scene }) => {
      this.rebuild(); this.card.hide(); this.since = 0; this.saidHint = false; this.ui.reset(); this.lock = null;
      flash(this.name(scene.id), 1600); this.say(this.t_('enter_' + scene.id)); this.hud();
    });
    bus.on('hub', () => { this.lock = null; this.rebuild(); this.ui.reset(); flash(this.t_('lab'), 1200); this.hud(); });
    bus.on('layer', ({ layer }) => { this.lock = null; this.rebuild(); this.sfx.layer(); this.card.hide(); const n = this.t_('ly_' + layer); flash(n, 1200); this.say(this.t_('layerSay', n)); });
    bus.on('discover', ({ item, first }) => {
      const [x, y] = at(this.box, item.u, item.v), tx = item[this.lang] || item.pt;
      this.since = 0; this.saidHint = false;
      if (this.lock?.item === item) this.lock.until = this.t + LOCK_HOLD;
      if (first) { this.sfx.discover(); particles.emit(22, x, y, { c: '#ffd23f', sp: 260, life: 0.8, g: 120, up: 1 }); particles.text(x, y, '⭐', '#ffd23f'); }
      else this.sfx.again();
      this.ctx.store.set('found', this.ex.save());
      this.showCard(item, x); this.cardAt = { x, y }; this.away = 0;
      this.say(tx.n + '. ' + explain(item, this.lang, this.level));
      this.hud();
    });
    bus.on('complete', ({ scene }) => {
      setTimeout(this.sfx.medal, 900);
      const [x, y] = at(this.box, 0.5, 0.4);
      for (const c of ['#ffd23f', '#ff6a9a', '#5ad0ff', '#7aff8a']) particles.emit(25, x, y, { c, sp: 520, life: 1.4, g: 300, up: 1 });
      this.ctx.flash('🏅 ' + this.name(scene.id), 3000);
      this.say(this.t_('complete', this.name(scene.id)));
    });
    bus.on('all', () => { this.ctx.flash('🏆', 4000); this.say(this.t_('allDone')); });
  }

  showCard(item, x) {
    const tx = item[this.lang] || item.pt, s = this.ex.scene, inner = this.inner, dpr = this.ctx.surface.dpr, [ix, iy] = at(this.box, item.u, item.v);
    const R = this.box.h * 0.16;
    this.card.show({
      title: tx.n, tag: tx.tag, text: explain(item, this.lang, this.level),
      note: s.id === 'space' ? this.t_('notScale') : s.pool ? this.t_('newAnimals') : '',
      sourceLabel: this.t_('source'), sources: SOURCES[s.id] || [], closeLabel: this.t_('close'),
      side: x > this.ctx.surface.w * 0.62 ? 'left' : 'right', inset: this.box.x + this.box.h * 0.15, color: s.color,
      picture: (c, w, h) => {
        c.fillStyle = '#10203a'; c.fillRect(0, 0, w, h);
        const sw = R * 3, sh = R * 2;
        c.drawImage(inner, (ix - sw / 2) * dpr, (iy - sh / 2) * dpr, sw * dpr, sh * dpr, 0, 0, w, h);
        c.fillStyle = '#ffffffd0'; c.beginPath(); c.arc(34, 34, 26, 0, TAU); c.fill();
        c.font = '30px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(item.icon, 34, 36);
      }
    });
  }

  // ---------- input: mouse/finger glide, keyboard arrows ----------
  #input() {
    const stage = this.ctx.shell.ref.stage;
    stage.addEventListener('pointermove', e => { if (this.ctx.controller() === 'mouse' && !this.ctx.isPaused()) this.mouse = { x: e.clientX, y: e.clientY }; });
    addEventListener('keydown', e => {
      if (!this.ctx.controller() || this.ctx.isPaused() || e.target.closest?.('input,select,textarea')) return;
      const { w, h } = this.ctx.surface, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (d) { e.preventDefault(); const m = this.mouse || { x: w / 2, y: h / 2 }; this.mouse = { x: Math.max(0, Math.min(w, m.x + d[0] * w * KEY_STEP)), y: Math.max(0, Math.min(h, m.y + d[1] * h * KEY_STEP * 1.6)) }; }
      if (e.key === 'Enter' && this.mouse) { e.preventDefault(); this.pointerDown(this.mouse.x, this.mouse.y); }
      if (e.key === 'Backspace' && this.ex.scene) { e.preventDefault(); this.press('home'); }
    });
  }

  /** Where the magnifier is: on the hand, or held still on a thing while its ring fills (and a moment after). */
  #follow(dt) {
    const H = this.hand, k = this.lock;
    if (k && this.ex.scene) {
      const R = lensRadius(this.ctx.surface.w, this.ctx.surface.h);
      const pulled = !H || Math.hypot(H.x - k.x, H.y - k.y) > R * LOCK_BREAK;
      const done = k.until ? this.t > k.until : false;
      if (pulled || done) this.lock = null;
    } else this.lock = null;
    if (this.lock) {
      const L = this.lens || { x: this.lock.x, y: this.lock.y }, e = 1 - Math.exp(-dt * 16);
      this.lens = { x: L.x + (this.lock.x - L.x) * e, y: L.y + (this.lock.y - L.y) * e };
    } else this.lens = H ? { ...H } : null;
  }

  /** A pointing hand (for buttons and doors), fingertip at x, y, with the "hold still" ring. */
  #pointer(cx, x, y, size, progress) {
    blob(cx, x, y, size * 0.2, '#ffffff', 0.85);
    cx.strokeStyle = '#10203a'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, size * 0.2, 0, TAU); cx.stroke();
    cx.save(); cx.shadowColor = '#000a'; cx.shadowBlur = 8; emoji(cx, '👆', x + size * 0.08, y + size * 0.5, size); cx.restore();
    if (progress > 0) { cx.strokeStyle = '#e8552a'; cx.lineWidth = Math.max(4, size * 0.08); cx.lineCap = 'round'; cx.beginPath(); cx.arc(x, y, size * 0.32, -Math.PI / 2, -Math.PI / 2 + TAU * progress); cx.stroke(); cx.lineCap = 'butt'; }
  }

  /** The area of each found thing, as a path: a circle around it, or the whole column of a biome. */
  #areas() {
    const box = this.box, f = this.ex.found[this.ex.scene.id], R = lensRadius(this.ctx.surface.w, this.ctx.surface.h), out = [];
    for (const it of this.ex.here) {
      if (!f.has(it.id)) continue;
      const [x, y] = at(box, it.u, it.v);
      const circle = o => { const [ox, oy] = at(box, o.u, o.v); return { x: ox, y: oy, r: Math.max((o.r || 0.04) * box.w * 1.5, R * 0.55) }; };
      if (it.band != null && it.v < 0.6) {
        // a biome clears its whole column, except a special plant or animal of it not found yet
        const n = this.ex.here.filter(o => o.band != null && o.v < 0.6).length, w = box.w / n;
        const holes = this.ex.here.filter(o => o.band === it.band && o !== it && !f.has(o.id)).map(circle);
        out.push({ rect: [box.x + w * it.band, box.y, w, box.h], holes, x, y });
      } else if (!(it.band != null && f.has(this.ex.here.find(o => o.band === it.band && o.v < 0.6)?.id))) out.push(circle(it));
    }
    return out;
  }

  /** Explored places stay clear and bright; only what is still unexplored keeps the shade or mist. */
  #reveal(cx, time) {
    if (this.ex.scene.layers && this.ex.layer === this.ex.scene.layers[0].id) return;   // body skin: nothing hidden
    const { w: W, h: H } = this.ctx.surface, areas = this.#areas(); if (!areas.length) return;
    for (const a of areas) {   // one at a time, so overlapping circles never cancel out
      cx.save(); cx.beginPath();
      if (a.rect) { cx.rect(...a.rect); for (const o of a.holes) { cx.moveTo(o.x + o.r, o.y); cx.arc(o.x, o.y, o.r, 0, TAU); } } else cx.arc(a.x, a.y, a.r, 0, TAU);
      cx.clip('evenodd'); cx.drawImage(this.inner, 0, 0, W, H); cx.restore();
    }
    const k = 0.55 + Math.sin(time * 2) * 0.15;
    cx.save(); cx.strokeStyle = `rgba(255,210,63,${k})`; cx.lineWidth = Math.max(3, this.box.h * 0.006); cx.shadowColor = '#ffd23f'; cx.shadowBlur = 12;
    for (const a of areas) { cx.beginPath(); if (a.rect) cx.rect(...a.rect); else cx.arc(a.x, a.y, a.r, 0, TAU); cx.stroke(); }
    cx.restore();
  }

  // ---------- GameApp hooks ----------
  idle() { this.rebuild(); this.hud(); }
  resize() { this.rebuild(); }
  onLangChange() { this.rebuild(); this.hud(); }
  previewSfx(kind) { (kind === 'button' ? this.sfx.button : this.sfx.discover)(); }
  ready() {
    this.card.hide(); this.ex.leave(); this.rebuild(); this.hud();
    this.ctx.flash('', 1);
    this.say(this.t_('greet') + (this.ctx.controller() === 'mouse' ? ' ' + this.t_('tapGreet') : ''));
  }
  onCameraLost() { this.ctx.flash(this.t_('showHand'), 1800); }
  onResume() { this.ui.reset(); this.lock = null; }

  pointerDown(x, y) {
    this.mouse = { x, y };
    this.ctx.pointers.see('m', x, y, { instant: true });
    if (!this.ex.scene) { const i = this.doors.findIndex(r => inRect(r, x, y)); if (i >= 0) this.press('door:' + i); return; }
    const bt = this.buttonAt(x, y); if (bt) { this.press(bt.id); return; }
    this.ex.tap((x - this.box.x) / this.box.w, (y - this.box.y) / this.box.h);
  }

  update(dt) {
    this.t += dt; this.since += dt; this.card.update(dt);
    if (this.mouse && this.ctx.controller() === 'mouse') this.ctx.pointers.see('m', this.mouse.x, this.mouse.y);
    if (this.mouse && this.ctx.controller() === 'cam' && this.ctx.pointers.get('m')) this.ctx.pointers.see('m', this.mouse.x, this.mouse.y);
    const h = this.pickHand();
    this.hand = h ? { x: h.sx, y: h.sy } : null;
    this.#follow(dt);
    // the card goes away a few seconds after the magnifier moves on, so it never hides the next find
    if (this.card.open && this.lens && this.cardAt) {
      const far = Math.hypot(this.lens.x - this.cardAt.x, this.lens.y - this.cardAt.y) > lensRadius(this.ctx.surface.w, this.ctx.surface.h) * 1.6;
      this.away = far ? this.away + dt : 0;
      if (this.away > CARD_LINGER) this.card.hide();
    }
    const L = this.lens;
    if (!this.ex.scene) {
      const i = L ? this.doors.findIndex(r => inRect(r, L.x, L.y)) : -1;
      const fired = this.ui.update(dt, i >= 0 ? 'door:' + i : null);
      if (fired) this.press(fired);
    } else {
      const bt = L && !this.lock ? this.buttonAt(L.x, L.y) : null;
      const fired = this.ui.update(dt, bt && !(bt.layer && bt.layer === this.ex.layer) ? bt.id : null);
      const aim = this.lock ? { u: this.lock.item.u, v: this.lock.item.v } : L && !bt ? { u: (L.x - this.box.x) / this.box.w, v: (L.y - this.box.y) / this.box.h } : null;
      this.ex.update(dt, aim);
      // once the ring starts to fill, the magnifier snaps onto the thing and stays still (shaky hands are fine)
      if (!this.lock && !bt && this.ex.current && this.ex.focus >= LOCK_AT) {
        const [x, y] = at(this.box, this.ex.current.u, this.ex.current.v);
        this.lock = { item: this.ex.current, x, y, until: 0 };
      }
      if (fired) this.press(fired);
      if (this.ex.current && this.ex.current !== this.lastItem) this.sfx.focus();
      this.lastItem = this.ex.current;
      const missing = this.ex.missing().length;
      if (missing && this.since > SAY_HINT_AFTER && !this.saidHint) { this.saidHint = true; this.say(this.t_('hint', missing)); }
    }
    if (this.speech) { this.ctx.say(pronounce(this.speech, this.player)); this.speech = null; }
  }

  render(cx, time) {
    const { w: W, h: H, dpr } = this.ctx.surface, box = this.box, s = this.ex.scene, L = this.lens;
    cx.fillStyle = '#0e1a2a'; cx.fillRect(0, 0, W, H);
    cx.drawImage(this.outer, 0, 0, W, H);
    if (!s) {
      paintTitle(cx, box, this.t_('title'));
      SCENES.forEach((sc, i) => paintDoor(cx, this.doors[i], sc, this.name(sc.id), this.ex.progress(sc.id), this.ui.id === 'door:' + i ? this.ui.progress : 0, time, box.h));
      paintScientist(cx, box, this.player.avatar, time);
    } else {
      this.#reveal(cx, time);
      this.#marks(cx, time);
      for (const bt of this.buttons()) {
        const on = bt.layer && bt.layer === this.ex.layer, f = this.ui.id === bt.id ? this.ui.progress : 0;
        blob(cx, bt.x, bt.y + 4, bt.r, '#00000050'); blob(cx, bt.x, bt.y, bt.r, on ? '#ffd23f' : '#ffffffe0');
        emoji(cx, bt.icon, bt.x, bt.y + 2, bt.r * 1.05);
        if (f) { cx.strokeStyle = '#e8552a'; cx.lineWidth = 6; cx.lineCap = 'round'; cx.beginPath(); cx.arc(bt.x, bt.y, bt.r + 6, -Math.PI / 2, -Math.PI / 2 + TAU * f); cx.stroke(); }
      }
    }
    this.ctx.particles.draw(cx, Math.max(24, H * 0.05));
    if (L) {
      const R = lensRadius(W, H), bt = s && !this.lock ? this.buttonAt(L.x, L.y) : null;
      if (!s) this.#pointer(cx, L.x, L.y, R * 0.9, 0);   // the door itself shows the ring
      else if (bt) this.#pointer(cx, L.x, L.y, R * 0.9, this.ui.id === bt.id ? this.ui.progress : 0);
      else drawLens(cx, this.inner, L.x, L.y, R, { dpr, progress: this.ex.focus });
    }
  }

  /** Found things get a star and their name; hints sparkle on what is still hidden. */
  #marks(cx, time) {
    const box = this.box, f = this.ex.found[this.ex.scene.id], hint = this.since >= (HINT_AFTER[this.level] ?? 0);
    for (const it of this.ex.here) {
      const [x, y] = at(box, it.u, it.v);
      if (f.has(it.id)) {
        label(cx, '★', x + box.h * 0.035, y - box.h * 0.035, box.h * 0.035, '#ffd23f', '#10203a');
        label(cx, (it[this.lang] || it.pt).n, x, y + box.h * 0.055, box.h * 0.026, '#ffffff', '#10203a');
      } else if (hint) {
        const k = (Math.sin(time * 3 + it.u * 20) + 1) / 2;
        blob(cx, x, y, box.h * (0.012 + k * 0.012), '#ffffff', 0.35 + k * 0.5);
        cx.strokeStyle = `rgba(255,255,255,${0.3 + k * 0.4})`; cx.lineWidth = 2;
        cx.beginPath(); cx.moveTo(x - box.h * 0.03 * k, y); cx.lineTo(x + box.h * 0.03 * k, y); cx.moveTo(x, y - box.h * 0.03 * k); cx.lineTo(x, y + box.h * 0.03 * k); cx.stroke();
      }
    }
  }
}
