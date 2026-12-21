// The robot's gauntlets: targets the player punches. Each one slides out from a shoulder
// to its spot, can shake (wrong), glow (the right answer after a miss) or be hit.
import { TAU, clamp, decay } from '../../shared/core/math.js';
import { rrect as rr, fitFont } from '../../shared/render/draw.js';
import { spot } from './layout.js';

export class Gauntlets {
  constructor() { this.list = []; }

  /** items: [{ label, val?, ok?, btn? }] */
  set(L, items) { this.list = items.map((o, i) => ({ ...o, slot: i, out: 0, to: 1, shake: 0, hit: 0, glow: 0, x: L.RX, y: L.RY, ...spot(L, i, items.length) })); }
  clear() { this.list = []; }
  relayout(L) { for (const g of this.list) Object.assign(g, spot(L, g.slot, this.list.length)); }
  byValue(v) { return this.list.find(g => g.val === v); }
  retract(except) { for (const g of this.list) if (g !== except) g.to = 0; }
  /** After a miss only the right one stays out, glowing. */
  showAnswer() { for (const g of this.list) { if (g.ok) g.glow = 1.8; g.to = g.ok ? 1 : 0; } }

  /** The fully-out gauntlet within reach of (x, y), nearest first. */
  at(L, x, y, k = 1) {
    let best = null, bd = 1e9;
    for (const g of this.list) { if (g.out < 0.85 || g.to === 0) continue; const d = Math.hypot(x - g.x, y - g.y); if (d < L.R * k && d < bd) { bd = d; best = g; } }
    return best;
  }
  /** True if (x, y) is near any gauntlet that is (partly) out — used to re-arm punches. */
  near(L, x, y) { return this.list.some(g => g.out > 0.3 && Math.hypot(x - g.x, y - g.y) < L.R * 1.45); }

  update(dt, L, robot, nowMs) {
    for (const g of this.list) {
      g.out += clamp(g.to - g.out, -dt * 4, dt * 3.2);
      g.shake = decay(g.shake, dt); g.hit = decay(g.hit, dt * 2); g.glow = decay(g.glow, dt);
      const bob = Math.sin(nowMs / 500 + g.slot * 1.7) * L.R * 0.08, side = g.tx < L.RX ? -1 : g.tx > L.RX ? 1 : 0;
      const sx = L.RX + side * 50 * L.U, sy = (robot ? robot.y(L) : L.RY) - 28 * L.U, e = 1 - Math.pow(1 - g.out, 3);
      g.x = sx + (g.tx - sx) * e + Math.sin(g.shake * 40) * g.shake * 20; g.y = sy + (g.ty + bob - sy) * e;
    }
  }

  draw(cx, L, robot, time) {
    if (!robot || robot.exploded) return;
    for (const g of this.list) {
      if (g.out < 0.08) continue;
      const side = g.tx < L.RX ? -1 : g.tx > L.RX ? 1 : 0, { x: sx, y: sy } = robot.shoulder(L, side);
      cx.strokeStyle = robot.col.dark; cx.lineWidth = 16 * L.U * 0.6 + 6; cx.lineCap = 'round';
      const mx = (sx + g.x) / 2, my = Math.min(sy, g.y) - Math.abs(g.x - sx) * 0.08 + 30;
      cx.beginPath(); cx.moveTo(sx, sy); cx.quadraticCurveTo(mx, my, g.x, g.y); cx.stroke();
      cx.strokeStyle = robot.col.body; cx.lineWidth = 4; cx.setLineDash([3, 12]); cx.stroke(); cx.setLineDash([]);
    }
    for (const g of this.list) this.#drawOne(cx, L, g, robot, time);
  }

  #drawOne(cx, L, g, robot, time) {
    if (g.out < 0.05) return;
    const s = L.R * (0.55 + 0.45 * g.out) * (1 + g.hit * 0.25), col = robot.col;
    cx.save(); cx.translate(g.x, g.y);
    if (g.glow > 0) { cx.fillStyle = `rgba(90,255,120,${0.35 + 0.25 * Math.sin(time * 14)})`; cx.beginPath(); cx.arc(0, 0, s * 1.35, 0, TAU); cx.fill(); }
    cx.save(); cx.rotate(Math.atan2(g.y - (robot.y(L) - 28 * L.U), g.x - L.RX));
    rr(cx, -s * 1.15, -s * 0.45, s * 0.5, s * 0.9, s * 0.12, col.dark);   // cuff
    rr(cx, -s * 0.8, -s * 0.85, s * 1.6, s * 1.7, s * 0.45, col.body); cx.lineWidth = 4; cx.strokeStyle = col.dark; cx.stroke();
    cx.fillStyle = col.light; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.arc(s * 0.62, -s * 0.6 + i * s * 0.4, s * 0.2, 0, TAU); cx.fill(); }   // knuckles
    cx.restore();
    cx.fillStyle = g.btn ? '#e8552a' : '#fff'; cx.beginPath(); cx.arc(0, 0, s * 0.72, 0, TAU); cx.fill(); cx.lineWidth = 5; cx.strokeStyle = col.acc; cx.stroke();
    cx.fillStyle = g.btn ? '#fff' : '#1d1b33'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    fitFont(cx, g.label, s * (g.btn ? 0.55 : 0.85), s * 1.25); cx.fillText(g.label, 0, s * 0.05);
    cx.restore();
  }
}
