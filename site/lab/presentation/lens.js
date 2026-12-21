// The magnifying glass: a round window into the hidden layer, enlarged, with a rim, a handle,
// a shine and a ring that fills while it rests on something.
import { TAU } from '../../shared/core/math.js';

export const ZOOM = 1.6;

export function lensRadius(W, H) { return Math.max(48, Math.min(W, H) * 0.14); }

/**
 * @param c       context (CSS pixels)
 * @param inner   offscreen canvas of the hidden layer (same size as the screen, device pixels), or null for plain glass
 * @param x,y,R   lens centre and radius
 * @param o       { dpr, progress 0..1, ring colour, handle colour, t }
 */
export function drawLens(c, inner, x, y, R, o) {
  const { dpr = 1, progress = 0, tint = '#ffd23f', handle = '#e8552a' } = o;
  // handle (behind the glass)
  c.save(); c.translate(x, y); c.rotate(0.75);
  c.fillStyle = '#5a3a20'; c.beginPath(); c.roundRect(R * 0.92, -R * 0.13, R * 0.2, R * 0.26, R * 0.05); c.fill();
  c.fillStyle = handle; c.beginPath(); c.roundRect(R * 1.08, -R * 0.15, R * 0.95, R * 0.3, R * 0.15); c.fill();
  c.fillStyle = '#ffffff40'; c.beginPath(); c.roundRect(R * 1.15, -R * 0.12, R * 0.8, R * 0.08, R * 0.04); c.fill();
  c.restore();
  // magnified hidden layer
  c.save();
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip();
  if (inner) {
    c.fillStyle = '#000'; c.fillRect(x - R, y - R, R * 2, R * 2);
    const sw = (R * 2 / ZOOM) * dpr, sx = (x - R / ZOOM) * dpr, sy = (y - R / ZOOM) * dpr;
    c.drawImage(inner, sx, sy, sw, sw, x - R, y - R, R * 2, R * 2);
  } else { c.fillStyle = '#bfe6ff30'; c.fillRect(x - R, y - R, R * 2, R * 2); }
  // glass shine
  const g = c.createRadialGradient(x - R * 0.45, y - R * 0.5, R * 0.05, x - R * 0.3, y - R * 0.3, R * 1.1);
  g.addColorStop(0, '#ffffff55'); g.addColorStop(0.35, '#ffffff10'); g.addColorStop(1, '#00000030');
  c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
  c.restore();
  // rim
  c.lineWidth = R * 0.12; c.strokeStyle = '#2a2a3a'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
  c.lineWidth = R * 0.07; c.strokeStyle = '#c8ccd8'; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
  c.lineWidth = R * 0.04; c.strokeStyle = '#ffffffc0'; c.beginPath(); c.arc(x, y, R * 0.82, 3.6, 4.4); c.stroke();
  // dwell ring
  if (progress > 0) {
    c.lineCap = 'round'; c.lineWidth = R * 0.1; c.strokeStyle = tint;
    c.beginPath(); c.arc(x, y, R * 1.12, -Math.PI / 2, -Math.PI / 2 + TAU * progress); c.stroke(); c.lineCap = 'butt';
  }
}
