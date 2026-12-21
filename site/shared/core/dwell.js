// Dwell = "hold still over something to choose it", the click of camera games.
// Feed it, every frame, the id of whatever is under the pointer (or null). When the same id
// stays for `time` seconds it fires once; it fires again only after the pointer has left it.
export class Dwell {
  constructor(time = 1) { this.time = time; this.id = null; this.t = 0; this.spent = null; }

  /** Progress 0..1 on the current target (for a ring around the pointer). */
  get progress() { return this.id == null ? 0 : Math.min(1, this.t / this.time); }

  /** Returns the id when it fires, otherwise null. */
  update(dt, id, time = this.time) {
    this.time = time;
    if (id !== this.id) { this.id = id; this.t = 0; if (id !== this.spent) this.spent = null; }
    if (id == null || id === this.spent) { this.t = 0; return null; }
    this.t += dt;
    if (this.t < this.time) return null;
    this.spent = id; this.t = 0;
    return id;
  }

  /** Forget the last choice so the same target can fire again without leaving it. */
  reset() { this.id = null; this.t = 0; this.spent = null; }
}
