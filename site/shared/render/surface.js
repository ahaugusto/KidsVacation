// A full-screen canvas that handles device pixel ratio and resizes.
// Games draw in CSS pixels; the surface scales for sharp output on phones and projectors.
export class Surface {
  constructor(canvas, onResize) {
    this.canvas = canvas; this.cx = canvas.getContext('2d'); this.onResize = onResize;
    this.resize = this.resize.bind(this);
    addEventListener('resize', this.resize);
    this.resize();
  }

  resize() {
    this.dpr = Math.min(devicePixelRatio || 1, 2); /* 3x phones: 2x looks the same, draws faster */ this.w = innerWidth; this.h = innerHeight;
    this.canvas.width = this.w * this.dpr; this.canvas.height = this.h * this.dpr;
    this.onResize?.(this);
  }

  /** Resets the transform to CSS pixels at the start of every frame. */
  begin() { this.cx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); return this.cx; }

  /** An offscreen canvas of the same size, for backgrounds drawn once. */
  layer(draw) {
    const c = document.createElement('canvas'); c.width = this.w * this.dpr; c.height = this.h * this.dpr;
    const b = c.getContext('2d'); b.scale(this.dpr, this.dpr); draw(b, this.w, this.h); return c;
  }
}
