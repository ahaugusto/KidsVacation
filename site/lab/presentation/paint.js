// Drawing helpers shared by the lab's scenes (all drawn in code: no image files, nothing downloaded).
import { TAU } from '../../shared/core/math.js';
import { FONT } from '../../shared/render/draw.js';
import { topClear } from '../../shared/ui/mobile.js';

export { TAU, FONT };
export const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

/** The 16:9 box of a scene inside a W x H screen (contain, a little room for the top bar). */
export function fitBox(W, H) {
  // below the corner buttons and the HUD row, so the title and the 🔬 button are never covered
  const top = Math.max(Math.min(56, H * 0.08), topClear(W)), w = Math.min(W, (H - top) * 16 / 9), h = w * 9 / 16;
  return { x: (W - w) / 2, y: top + (H - top - h) / 2, w, h };
}
export const at = (box, u, v) => [box.x + u * box.w, box.y + v * box.h];

export function emoji(c, s, x, y, size, alpha = 1) {
  c.save(); c.globalAlpha *= alpha; c.font = `${size}px ${EMOJI}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); c.restore();
}

export function label(c, s, x, y, size, fill = '#fff', stroke = '#1d1b33') {
  c.save(); c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = size * 0.28; c.strokeStyle = stroke; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); c.restore();
}

export function vgrad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g; c.fillRect(x, y, w, h);
}

export function blob(c, x, y, r, fill, alpha = 1) { c.save(); c.globalAlpha *= alpha; c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }

export function ellipse(c, x, y, rx, ry, fill, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } }

export function cloud(c, x, y, s, fill = '#ffffffe0') {
  c.fillStyle = fill; c.beginPath();
  for (const [dx, dy, r] of [[-1, 0.1, 0.55], [-0.35, -0.3, 0.7], [0.4, -0.15, 0.6], [1, 0.12, 0.45], [0, 0.25, 0.6]]) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, TAU); }
  c.fill();
}

/** An arrow from (x1,y1) to (x2,y2) with an optional label at its middle. */
export function arrow(c, x1, y1, x2, y2, color, width, text, size) {
  const a = Math.atan2(y2 - y1, x2 - x1), hl = width * 3.2;
  c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = width; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - Math.cos(a) * hl * 0.8, y2 - Math.sin(a) * hl * 0.8); c.stroke();
  c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.45) * hl, y2 - Math.sin(a - 0.45) * hl); c.lineTo(x2 - Math.cos(a + 0.45) * hl, y2 - Math.sin(a + 0.45) * hl); c.closePath(); c.fill();
  c.restore();
  if (text) label(c, text, (x1 + x2) / 2 + Math.sin(a) * size * 0.9, (y1 + y2) / 2 - Math.cos(a) * size * 0.9, size, color, '#10203a');
}

/** A ball-and-stick molecule: atoms = [[dx, dy, r, colour], ...] around (x, y), bonds between consecutive pairs listed. */
export function molecule(c, x, y, s, atoms, bonds = []) {
  c.save(); c.strokeStyle = '#ffffffb0'; c.lineWidth = Math.max(1.5, s * 0.08);
  for (const [i, j] of bonds) { c.beginPath(); c.moveTo(x + atoms[i][0] * s, y + atoms[i][1] * s); c.lineTo(x + atoms[j][0] * s, y + atoms[j][1] * s); c.stroke(); }
  for (const [dx, dy, r, col] of atoms) {
    const px = x + dx * s, py = y + dy * s, g = c.createRadialGradient(px - r * s * 0.35, py - r * s * 0.35, r * s * 0.1, px, py, r * s);
    g.addColorStop(0, '#fff'); g.addColorStop(0.35, col); g.addColorStop(1, shade(col, -0.45));
    c.fillStyle = g; c.beginPath(); c.arc(px, py, r * s, 0, TAU); c.fill();
  }
  c.restore();
}

/** Lightens (k > 0) or darkens (k < 0) a #rrggbb colour. */
export function shade(hex, k) {
  const n = parseInt(hex.slice(1, 7), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// Atoms used by the chemistry lens (CPK-like colours).
export const ATOM = { C: '#4a4a52', O: '#ff4a3a', H: '#f4f4f4', N: '#4a6aff', Na: '#a86aff', Cl: '#3ad06a' };
export const WATER = [[[0, 0, 0.5, ATOM.O], [-0.62, 0.42, 0.3, ATOM.H], [0.62, 0.42, 0.3, ATOM.H]], [[0, 1], [0, 2]]];
export const CO2 = [[[0, 0, 0.45, ATOM.C], [-0.85, 0, 0.45, ATOM.O], [0.85, 0, 0.45, ATOM.O]], [[0, 1], [0, 2]]];
