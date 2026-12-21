// Game loop: requestAnimationFrame with a clamped dt, and pause that stops updates but keeps drawing.
export class GameLoop {
  constructor({ update, render, beforeUpdate, maxDt = 0.05 }) {
    Object.assign(this, { update, render, beforeUpdate, maxDt });
    this.paused = false;
    this.running = false;
    this.last = 0;
    this.frame = this.frame.bind(this);
  }

  start() { if (this.running) return; this.running = true; this.last = performance.now(); requestAnimationFrame(this.frame); }
  stop() { this.running = false; }
  /** Resets the clock so a long pause does not become one giant step. */
  resetClock() { this.last = performance.now(); }

  frame(now) {
    if (!this.running) return;
    const dt = Math.min(this.maxDt, (now - this.last) / 1000);
    this.last = now;
    this.beforeUpdate?.(now);
    if (!this.paused) this.update(dt, now / 1000);
    this.render(now / 1000);
    requestAnimationFrame(this.frame);
  }
}
