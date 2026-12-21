// The set of "hands" on screen, whatever drives them (camera wrist, palm, mouse, finger).
// Each pointer is smoothed, has a velocity, and disappears if not seen for a while.
// Games add their own per-pointer fields (e.g. luta's "armed" punch state).
import { follow } from '../core/math.js';

export class PointerSet {
  constructor({ timeoutMs = 450, rate = 16, instantRate = 40, now = () => performance.now() } = {}) {
    Object.assign(this, { timeoutMs, rate, instantRate, now });
    this.map = new Map();
  }

  /** Reports where pointer `id` is now (screen pixels). `extra` is merged in. */
  see(id, x, y, extra) {
    let p = this.map.get(id);
    if (!p) { p = { id, x, y, sx: x, sy: y, vx: 0, vy: 0 }; this.map.set(id, p); }
    p.x = x; p.y = y; p.seen = this.now();
    if (extra) Object.assign(p, extra);
    return p;
  }

  get(id) { return this.map.get(id); }
  remove(id) { this.map.delete(id); }
  list() { return [...this.map.values()]; }
  each(fn) { for (const p of this.map.values()) fn(p); }

  /** Smooths positions, computes velocity, drops stale pointers. */
  update(dt) {
    const now = this.now();
    for (const [id, p] of this.map) {
      if (now - p.seen > this.timeoutMs || p.gone) { this.map.delete(id); continue; }
      const k = follow(dt, p.instant ? this.instantRate : this.rate), px = p.sx, py = p.sy;
      p.sx += (p.x - p.sx) * k; p.sy += (p.y - p.sy) * k;
      p.vx = (p.sx - px) / dt; p.vy = (p.sy - py) / dt;
    }
  }
}
