// Particle system + floating texts ("POW!"). Object pool not needed at this scale;
// arrays are filtered each frame.
import { TAU } from '../core/math.js';
import { FONT } from './draw.js';

export class Particles {
  constructor(rng) { this.rng = rng; this.list = []; this.texts = []; }

  emit(n, x, y, { c = '#ffd23f', sp = 200, life = 0.6, g = 600, up = 0.4 } = {}) {
    const r = this.rng;
    for (let i = 0; i < n; i++) this.list.push({ x, y, vx: r.rnd(-1, 1) * sp, vy: r.rnd(-1, up) * sp, life, max: life, c, r: r.rnd(3, 8), g });
  }

  text(x, y, s, c, life = 0.9) { this.texts.push({ x, y, s, c, life, max: life }); }

  clear() { this.list = []; this.texts = []; }

  update(dt) {
    for (const f of this.list) { f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt; }
    this.list = this.list.filter(f => f.life > 0);
    for (const s of this.texts) s.life -= dt;
    this.texts = this.texts.filter(s => s.life > 0);
  }

  /** `size` = base text size in px. */
  draw(cx, size, ink = '#1d1b33') {
    for (const f of this.list) { cx.globalAlpha = Math.max(0, f.life / f.max); cx.fillStyle = f.c; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, TAU); cx.fill(); }
    cx.globalAlpha = 1; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    for (const s of this.texts) {
      const k = 1 - s.life / s.max, sz = size * (0.8 + Math.min(k * 4, 1) * 0.5), y = s.y - size * 0.9 - k * 30;
      cx.globalAlpha = Math.min(1, s.life * 2.5); cx.font = `800 ${sz}px ${FONT}`;
      cx.lineWidth = 8; cx.strokeStyle = ink; cx.strokeText(s.s, s.x, y); cx.fillStyle = s.c; cx.fillText(s.s, s.x, y);
    }
    cx.globalAlpha = 1;
  }
}
