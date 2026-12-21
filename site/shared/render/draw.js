// Small drawing helpers shared by all games.
import { TAU } from '../core/math.js';

export const FONT = '"Baloo 2",system-ui,sans-serif';

export function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } }

/** Sets a bold font of `size`, shrunk so `text` fits in `maxW`. Returns the final size. */
export function fitFont(c, text, size, maxW, weight = 800) {
  c.font = `${weight} ${size}px ${FONT}`;
  const w = c.measureText(text).width;
  if (w > maxW) { size *= maxW / w; c.font = `${weight} ${size}px ${FONT}`; }
  return size;
}

/** A full-screen colour flash (hit, explosion). */
export function flashScreen(c, w, h, rgba) { c.fillStyle = rgba; c.fillRect(-50, -50, w + 100, h + 100); }
