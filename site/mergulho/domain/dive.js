// The rules of the diving game, with no drawing, sound or DOM: the domain model.
// The world is a 16 x 9 box (units, y down): sky above `surface`, sea below, letter blocks
// drifting near the `bottom`, the word canoe floating at the surface and a hungry shark patrolling.
//
//   menu ─ready()→ ready ─newGame()→ intro ─2.6s→ play ─word complete→ celebrate ─3.6s→ intro (next word)
//                                                  └ shark bite → eaten ─2.8s→ play | over ─1.5s→ 'again'
// Inside 'play' the diver has a mode:
//   surface ─dive()→ dive ─grab the next letter / out of air→ rise ─reach the surface→ surface (+ delivers the letter)
// Every meaningful moment is announced on the event bus; the presentation reacts. Unit-tested in tests/mergulho-dive.test.js.
import { StateMachine } from '../../shared/core/state-machine.js';
import { chunkAt, decoyLetters, pickWord } from './words.js';

export const WORLD = { w: 16, h: 9, surface: 2.7, bottom: 8.5, blockY: 7.75, edge: 0.9 };
export const MAX_LIVES = 3;
export const LEVELS = [ // air = seconds of breath under water
  { air: 16, swim: 4.2, shark: 1.5, chase: 0, sharks: 1, decoys: 1, drift: 0.35, tier: 0, reach: 1.1 },
  { air: 13, swim: 4.6, shark: 2.1, chase: 0.35, sharks: 1, decoys: 3, drift: 0.6, tier: 1, reach: 0.95 },
  { air: 11, swim: 5, shark: 2.6, chase: 0.6, sharks: 2, decoys: 5, drift: 0.85, tier: 2, reach: 0.85 }
];
/** Misses (wrong block, or a dive that came back empty) before the needed block starts to glow. */
export const HELP_AFTER = 2;
export const TIMES = { intro: 2.6, celebrate: 3.6, eaten: 2.8, again: 1.5, grace: 2.5, handDive: 0.35 };
export const REACH = { grab: 0.85, bite: 0.85 };

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clampTo = (v, a, b) => Math.max(a, Math.min(b, v));

export class Dive {
  /**
   * @param {{ bus, rng, config: () => ({ level: number, lang: string, breath: 'face'|'hand' }), best?: number }} deps
   * level 3 = adventure (one level harder every 2 words).
   */
  constructor({ bus, rng, config, best = 0 }) {
    Object.assign(this, { bus, rng, config, best });
    this.lives = MAX_LIVES; this.score = 0; this.words = 0;
    this.entry = null; this.canoe = []; this.blocks = []; this.sharks = []; this.recent = [];
    this.diver = this.#newDiver();
    this.target = null; this.mouthOpen = false; this.bite = null; this.nextId = 1; this.misses = 0;
    this.fsm = new StateMachine({
      menu: {}, ready: {},
      intro: { duration: TIMES.intro, done: () => { this.fsm.go('play'); this.#emit('go'); } },
      play: { update: dt => this.#play(dt) },
      eaten: { duration: TIMES.eaten, update: dt => this.#moveBlocks(dt), done: () => this.#afterBite() },
      celebrate: { duration: TIMES.celebrate, update: dt => this.#moveBlocks(dt), done: () => this.#nextWord() },
      over: { duration: TIMES.again, done: () => this.#emit('again') }
    }, 'menu');
  }

  get state() { return this.fsm.name; }
  get elapsed() { return this.fsm.elapsed; }
  get level() { const { level } = this.config(); return level === 3 ? Math.min(2, Math.floor(this.words / 2)) : level; }
  get L() { return LEVELS[this.level]; }
  /** The letter the canoe needs next ('' when the word is done). */
  get needed() { return this.entry ? this.entry.word[this.canoe.length] || '' : ''; }
  /** The needed block glows: always on the easy level, after HELP_AFTER misses on the others. */
  get help() { return this.level === 0 || this.misses >= HELP_AFTER; }

  #miss() {
    this.misses++;
    if (this.misses === HELP_AFTER && this.level > 0) this.#emit('help', { needed: this.needed });
  }

  #emit(type, payload = {}) { this.bus.emit(type, { ...payload, dive: this }); }
  #newDiver() { return { x: WORLD.w / 2 - 2, y: WORLD.surface, mode: 'surface', air: 1, carry: null, dir: 1, grace: 0, handT: 0, swim: 0 }; }

  // ---------- commands ----------
  ready() { this.fsm.go('ready'); this.#emit('ready'); }

  newGame() {
    Object.assign(this, { lives: MAX_LIVES, score: 0, words: 0, recent: [] });
    this.#emit('score');
    this.#nextWord();
  }

  /** Where the player's hand points, in world units (null = no hand seen). */
  setTarget(p) { this.target = p ? { x: clampTo(p.x, WORLD.edge, WORLD.w - WORLD.edge), y: p.y } : null; }

  /** Breath held: go under. Only from the surface during play. */
  dive() {
    const d = this.diver;
    if (this.state !== 'play' || d.mode !== 'surface') return false;
    d.mode = 'dive'; d.y = WORLD.surface + 0.45; d.air = 1;
    this.#emit('dive');
    return true;
  }

  /** Mouth open under water: the air leaks out in bubbles. */
  setMouthOpen(open) {
    const was = this.mouthOpen; this.mouthOpen = !!open;
    if (this.mouthOpen && !was && this.diver.mode === 'dive') this.#emit('leak');
  }

  update(dt) { this.fsm.update(dt); }

  // ---------- flow ----------
  #nextWord() {
    const { lang } = this.config(), L = this.L;
    this.entry = pickWord(this.rng, lang, L.tier, this.recent);
    this.recent = [...this.recent.slice(-4), this.entry.word];
    this.canoe = []; this.misses = 0;
    const letters = [...this.entry.word, ...decoyLetters(this.rng, this.entry.word, L.decoys)];
    const slot = (WORLD.w - 2) / letters.length, xs = this.rng.shuffle(letters.map((_, i) => 1 + slot * (i + 0.5)));
    this.blocks = letters.map((letter, i) => this.#block(letter, xs[i]));
    this.sharks = Array.from({ length: L.sharks }, (_, i) => ({
      x: i ? 2 : WORLD.w - 2, y: WORLD.surface + 2.3 + i * 1.6, ty: WORLD.surface + 2.3 + i * 1.6, dir: i ? 1 : -1, turnIn: 4, hungry: 0
    }));
    Object.assign(this.diver, this.#newDiver());
    this.fsm.go('intro');
    this.#emit('word', { entry: this.entry });
  }

  #block(letter, x) {
    const r = this.rng;
    return { id: this.nextId++, letter, x, y: WORLD.blockY + r.rnd(-0.35, 0.35), baseY: WORLD.blockY + r.rnd(-0.35, 0.35), vx: r.rnd(0.5, 1) * this.L.drift * (r.chance(0.5) ? 1 : -1), phase: r.rnd(0, 6), cool: 0 };
  }

  #play(dt) {
    this.#moveBlocks(dt);
    this.#moveSharks(dt);
    this.#moveDiver(dt);
  }

  #moveBlocks(dt) {
    const t = this.fsm.elapsed;
    for (const b of this.blocks) {
      b.x += b.vx * dt;
      if (b.x < 0.8 || b.x > WORLD.w - 0.8) { b.vx = -b.vx; b.x = clampTo(b.x, 0.8, WORLD.w - 0.8); }
      b.y = b.baseY + Math.sin(t * 1.3 + b.phase) * 0.22;
      b.cool = Math.max(0, b.cool - dt);
    }
  }

  #moveSharks(dt) {
    const d = this.diver, L = this.L, under = d.mode !== 'surface';
    for (const s of this.sharks) {
      const near = under && d.grace <= 0 && Math.abs(d.y - s.y) < 2.2 && Math.sign(d.x - s.x) === s.dir && Math.abs(d.x - s.x) < 4.5;
      s.hungry = near ? Math.min(1, s.hungry + dt * 2) : Math.max(0, s.hungry - dt);
      const speed = L.shark * (1 + L.chase * s.hungry);
      s.x += s.dir * speed * dt;
      if ((s.x < 0.6 && s.dir < 0) || (s.x > WORLD.w - 0.6 && s.dir > 0)) { s.dir = -s.dir; this.#emit('turn', { shark: s }); }
      s.turnIn -= dt;
      if (s.turnIn <= 0) { s.turnIn = this.rng.rnd(3, 6); s.ty = this.rng.rnd(WORLD.surface + 1.4, WORLD.bottom - 0.9); }
      const ty = near && L.chase ? d.y : s.ty;
      s.y += clampTo(ty - s.y, -1, 1) * dt * (0.8 + L.chase);
      s.y = clampTo(s.y, WORLD.surface + 1.1, WORLD.bottom - 0.4);
    }
  }

  /** The shark's mouth, in world units. */
  mouth(s) { return { x: s.x + s.dir * 1.15, y: s.y + 0.1 }; }

  #moveDiver(dt) {
    const d = this.diver, L = this.L, T = this.target, { breath } = this.config();
    d.grace = Math.max(0, d.grace - dt);
    if (d.mode === 'surface') {
      d.air = Math.min(1, d.air + dt * 0.6);
      d.y = WORLD.surface;
      if (T) { const dx = T.x - d.x; d.x += clampTo(dx, -L.swim * dt, L.swim * dt); if (Math.abs(dx) > 0.05) d.dir = Math.sign(dx); }
      // without the breath camera, pointing down into the water is the dive
      if (breath !== 'face' && T && T.y > WORLD.surface + 0.9) { d.handT += dt; if (d.handT >= TIMES.handDive) { d.handT = 0; this.dive(); } } else d.handT = 0;
      return;
    }
    // under water: the breath runs out (faster with the mouth open)
    d.air = Math.max(0, d.air - dt / L.air * (this.mouthOpen && d.mode === 'dive' ? 3 : 1));
    if (d.mode === 'dive') {
      if (T) {
        const tx = T.x, ty = clampTo(T.y, WORLD.surface - 0.5, WORLD.bottom - 0.2), dx = tx - d.x, dy = ty - d.y, len = Math.hypot(dx, dy), step = Math.min(len, L.swim * dt);
        if (len > 0.01) { d.x += dx / len * step; d.y += dy / len * step; if (Math.abs(dx) > 0.05) d.dir = Math.sign(dx); }
        d.swim = len > 0.15 ? 1 : 0;
      } else { d.y = Math.min(WORLD.bottom - 0.2, d.y + dt * 0.6); d.swim = 0; }
      if (d.y <= WORLD.surface + 0.2) { d.mode = 'surface'; d.y = WORLD.surface; this.#miss(); this.#emit('surfaced', { empty: true }); return; }
      if (d.air <= 0) { d.mode = 'rise'; this.#emit('noAir'); }
      else this.#tryGrab();
    } else { // rise: straight up, a little steering
      d.y -= dt * 3.4; d.swim = 1;
      if (T) d.x += clampTo(T.x - d.x, -1.5 * dt, 1.5 * dt);
      if (d.y <= WORLD.surface) { d.y = WORLD.surface; d.mode = 'surface'; this.#surface(); return; }
    }
    this.#checkBite();
  }

  #tryGrab() {
    const d = this.diver, hand = { x: d.x + d.dir * 0.5, y: d.y };
    for (const b of this.blocks) {
      if (Math.min(dist(hand, b), dist(d, b)) > (this.L.reach ?? REACH.grab) || b.cool > 0) continue;
      if (b.letter === this.needed) {
        this.blocks = this.blocks.filter(o => o !== b);
        d.carry = b; d.mode = 'rise';
        this.#emit('grab', { block: b });
      } else {
        b.cool = 1.4; b.vx = (b.x >= d.x ? 1 : -1) * Math.max(Math.abs(b.vx), 0.6) * 2.2;
        this.#emit('wrongBlock', { block: b, needed: this.needed });
        this.#miss();
      }
      return;
    }
  }

  #checkBite() {
    const d = this.diver;
    if (d.grace > 0) return;
    for (const s of this.sharks) {
      const m = this.mouth(s);
      if (dist(m, d) > REACH.bite && dist(s, d) > REACH.bite * 0.8) continue;
      this.lives--;
      this.bite = { shark: s, from: { x: s.x, y: s.y }, at: { x: d.x, y: d.y }, carry: d.carry };
      if (d.carry) { this.blocks.push(this.#block(d.carry.letter, this.rng.rnd(2, WORLD.w - 2))); d.carry = null; }
      this.fsm.go('eaten');
      this.#emit('eaten', { shark: s, lives: this.lives });
      this.#emit('score');
      return;
    }
  }

  #afterBite() {
    const s = this.bite?.shark;
    if (s) { s.x = this.bite.at.x - s.dir * 1.1; s.y = this.bite.at.y; s.turnIn = 0; }
    this.bite = null;
    if (this.lives <= 0) return this.#gameOver();
    Object.assign(this.diver, this.#newDiver(), { grace: TIMES.grace });
    this.fsm.go('play');
    this.#emit('respawn');
  }

  #surface() {
    const d = this.diver, b = d.carry;
    if (!b) { this.#miss(); this.#emit('surfaced', { empty: true }); return; }
    d.carry = null; this.misses = 0;
    const i = this.canoe.length, c = chunkAt(this.entry, i);
    this.canoe.push(b.letter);
    this.score++;
    const done = this.canoe.length === this.entry.word.length;
    // the chunks completed so far, for "BA com LA: BALA"
    const joined = c?.closes ? this.entry.chunks.slice(0, c.index + 1) : null;
    this.#emit('letter', { letter: b.letter, index: i, chunk: c?.closes ? c.chunk : null, chunkIndex: c?.index, joined, done });
    this.#emit('score');
    if (done) {
      this.words++; this.score += 5;
      this.fsm.go('celebrate');
      this.#emit('complete', { entry: this.entry });
      this.#emit('score');
    }
  }

  #gameOver() {
    this.best = Math.max(this.best, this.score);
    this.fsm.go('over');
    this.#emit('over', { score: this.score, words: this.words, best: this.best });
  }
}
