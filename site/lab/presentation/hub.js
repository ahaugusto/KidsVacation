// The lab itself: six doors, one per place, with the player's character as the scientist.
import { drawAvatar } from '../../shared/avatar/index.js';
import { TAU, at, blob, emoji, label, shade, vgrad } from './paint.js';
import { FONT } from '../../shared/render/draw.js';

/** Door rectangles in screen pixels, in the order of the scenes. */
export function doorRects(box, n) {
  const cols = 3, rows = Math.ceil(n / cols), out = [];
  const gx = box.x + box.w * 0.24, gw = box.w * 0.74, gy = box.y + box.h * 0.2, gh = box.h * 0.76;
  const cw = gw / cols, ch = gh / rows;
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    out.push({ x: gx + c * cw + cw * 0.06, y: gy + r * ch + ch * 0.06, w: cw * 0.88, h: ch * 0.88 });
  }
  return out;
}

export const inRect = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

/** Static part (background, shelves). */
export function paintLab(c, box) {
  const { x, y, w, h } = box;
  vgrad(c, x - w, y - h, w * 3, h * 3, ['#1f3a5a', '#2a5078', '#1a3048']);
  // shelves with flasks
  c.fillStyle = '#3a6890'; for (const v of [0.18, 0.58]) c.fillRect(x - w, y + h * v, w * 0.26 + w, h * 0.015);
  for (const [u, v, e] of [[0.04, 0.13, '🧪'], [0.1, 0.13, '⚗️'], [0.16, 0.13, '🔬'], [0.05, 0.53, '🧫'], [0.12, 0.53, '🌱'], [0.19, 0.53, '🧲']]) { const [px, py] = at(box, u, v); emoji(c, e, px, py, h * 0.06); }
  // floor
  vgrad(c, x - w, y + h * 0.92, w * 3, h, ['#16263a', '#0e1a2a']);
}

export function paintTitle(c, box, title) { const [tx, ty] = at(box, 0.6, 0.09); label(c, title, tx, ty, box.h * 0.075, '#ffd23f', '#10203a'); }

/** A door: colour, big icon, name and how much of it has been explored. */
export function paintDoor(c, r, scene, name, prog, focus, t, h) {
  const lift = focus * 6, pulse = focus ? 1 + Math.sin(t * 8) * 0.02 : 1;
  c.save(); c.translate(r.x + r.w / 2, r.y + r.h / 2 - lift); c.scale(pulse, pulse); c.translate(-r.w / 2, -r.h / 2);
  c.fillStyle = '#00000050'; c.beginPath(); c.roundRect(4, 8, r.w, r.h, r.w * 0.08); c.fill();
  const g = c.createLinearGradient(0, 0, 0, r.h); g.addColorStop(0, shade(scene.color, 0.25)); g.addColorStop(1, shade(scene.color, -0.25));
  c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, r.w, r.h, r.w * 0.08); c.fill();
  c.lineWidth = focus ? 6 : 3; c.strokeStyle = focus ? '#ffd23f' : '#ffffff80'; c.stroke();
  // round window with the icon
  blob(c, r.w / 2, r.h * 0.38, Math.min(r.w, r.h) * 0.26, '#ffffff30');
  emoji(c, scene.icon, r.w / 2, r.h * 0.39, Math.min(r.w, r.h) * 0.32);
  c.font = `800 ${Math.min(r.h * 0.12, r.w * 0.1)}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff';
  c.fillText(name, r.w / 2, r.h * 0.7, r.w * 0.92);
  // progress bar and medal
  const bw = r.w * 0.5, bx = r.w * 0.08, by = r.h * 0.84, k = prog.total ? prog.found / prog.total : 0;
  c.fillStyle = '#00000040'; c.beginPath(); c.roundRect(bx, by, bw, r.h * 0.06, r.h * 0.03); c.fill();
  c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(bx, by, Math.max(r.h * 0.06, bw * k), r.h * 0.06, r.h * 0.03); c.fill();
  if (k >= 1) emoji(c, '🏅', r.w * 0.88, r.h * 0.12, r.h * 0.16);
  c.font = `800 ${r.h * 0.08}px ${FONT}`; c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(`⭐ ${prog.found}/${prog.total}`, bx + bw + r.w * 0.05, by + r.h * 0.03);
  if (focus) { c.strokeStyle = '#ffd23f'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.arc(r.w / 2, r.h * 0.39, Math.min(r.w, r.h) * 0.3, -Math.PI / 2, -Math.PI / 2 + TAU * focus); c.stroke(); }
  c.restore();
  void h;
}

/** The player's character in a lab coat, waving, next to the doors. */
export function paintScientist(c, box, avatar, t) {
  // the player's own character, made on the character page, is the scientist
  const [x, y] = at(box, 0.12, 0.93), size = box.h * 0.36;
  drawAvatar(c, avatar, { x, y, size, pose: Math.sin(t * 0.7) > 0.6 ? 'cheer' : 'stand', t });
}
