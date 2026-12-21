// Physics. Outside: a playground and a window to space. Under the magnifier the forces appear
// as arrows with names (gravity, buoyancy, friction, action and reaction...).
import { createRng } from '../../../shared/core/random.js';
import { TAU, arrow, at, blob, cloud, ellipse, emoji, label, vgrad } from '../paint.js';

const WORDS = {
  pt: { gravity: 'gravidade', weight: 'peso', buoy: 'empuxo', friction: 'atrito', push: 'força', lift: 'reação', action: 'ação', pull: 'atração', m: '1 m', kg: '1 kg', fall: 'queda livre' },
  en: { gravity: 'gravity', weight: 'weight', buoy: 'buoyancy', friction: 'friction', push: 'force', lift: 'reaction', action: 'action', pull: 'attraction', m: '1 m', kg: '1 kg', fall: 'free fall' }
};

function playground(c, box, level) {
  const { x, y, w, h } = box, sp = x + w * 0.7;
  vgrad(c, x - w, y - h, w * 3, h * 1.7, ['#6ab8f0', '#bfe4ff']);
  cloud(c, x + w * 0.2, y + h * 0.12, h * 0.05); cloud(c, x + w * 0.55, y + h * 0.08, h * 0.04);
  vgrad(c, x - w, y + h * 0.62, w * 3, h * 1.4, ['#7ac85a', '#4a9a3a']);
  if (level >= 2) { for (const [i, col] of ['#ff4a4a', '#ff9a2a', '#ffe03a', '#4ad04a', '#3a8aff', '#8a5aff'].entries()) { c.strokeStyle = col + 'a0'; c.lineWidth = h * 0.012; c.beginPath(); c.arc(x + w * 0.4, y + h * 0.3, h * (0.2 - i * 0.012), Math.PI, TAU); c.stroke(); } }
  // apple tree
  c.fillStyle = '#7a4a26'; c.fillRect(x + w * 0.065, y + h * 0.35, w * 0.025, h * 0.3);
  for (const [u, v, r] of [[0.06, 0.25, 0.09], [0.11, 0.2, 0.1], [0.08, 0.32, 0.08], [0.13, 0.3, 0.07]]) blob(c, x + w * u, y + h * v, h * r, '#3a9a3a');
  emoji(c, '🍎', x + w * 0.1, y + h * 0.42, h * 0.05); emoji(c, '🍎', x + w * 0.05, y + h * 0.22, h * 0.035);
  // swing
  const [sx, sy] = at(box, 0.28, 0.3);
  c.strokeStyle = '#c83a3a'; c.lineWidth = h * 0.012; c.beginPath(); c.moveTo(sx - h * 0.12, y + h * 0.65); c.lineTo(sx - h * 0.06, sy); c.lineTo(sx + h * 0.06, sy); c.lineTo(sx + h * 0.12, y + h * 0.65); c.stroke();
  c.strokeStyle = '#444'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + h * 0.06, sy + h * 0.22); c.stroke();
  c.fillStyle = '#ffd23f'; c.fillRect(sx + h * 0.03, sy + h * 0.22, h * 0.07, h * 0.015);
  // slide
  const [lx, ly] = at(box, 0.55, 0.5);
  c.strokeStyle = '#2a6ad0'; c.lineWidth = h * 0.01; c.beginPath(); c.moveTo(lx - h * 0.1, y + h * 0.66); c.lineTo(lx - h * 0.1, ly - h * 0.1); c.stroke();
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(lx - h * 0.13, ly - h * 0.06 + i * h * 0.045); c.lineTo(lx - h * 0.07, ly - h * 0.06 + i * h * 0.045); c.stroke(); }
  c.strokeStyle = '#ff8a2a'; c.lineWidth = h * 0.02; c.beginPath(); c.moveTo(lx - h * 0.1, ly - h * 0.1); c.quadraticCurveTo(lx + h * 0.02, ly, lx + h * 0.12, y + h * 0.65); c.stroke();
  // pool with boat and stone
  ellipse(c, x + w * 0.18, y + h * 0.86, w * 0.13, h * 0.07, '#3aa0e0');
  emoji(c, '⛵', x + w * 0.16, y + h * 0.82, h * 0.07);
  // seesaw
  const [gx, gy] = at(box, 0.44, 0.78);
  c.fillStyle = '#8a5a3a'; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx - h * 0.03, gy + h * 0.06); c.lineTo(gx + h * 0.03, gy + h * 0.06); c.fill();
  c.save(); c.translate(gx, gy); c.rotate(-0.15); c.fillStyle = '#e8a03a'; c.fillRect(-h * 0.16, -h * 0.012, h * 0.32, h * 0.02); c.restore();
  emoji(c, '🐘', gx - h * 0.12, gy - h * 0.0, h * 0.05); emoji(c, '🐭', gx + h * 0.13, gy - h * 0.06, h * 0.035);
  // ruler and scale
  const [rx, ry] = at(box, 0.6, 0.8);
  c.fillStyle = '#ffe070'; c.fillRect(rx - h * 0.08, ry + h * 0.02, h * 0.16, h * 0.025);
  c.strokeStyle = '#6a5a20'; c.lineWidth = 1; for (let i = 0; i <= 16; i++) { c.beginPath(); c.moveTo(rx - h * 0.08 + i * h * 0.01, ry + h * 0.02); c.lineTo(rx - h * 0.08 + i * h * 0.01, ry + h * (i % 4 ? 0.028 : 0.035)); c.stroke(); }
  emoji(c, '⏱️', rx - h * 0.04, ry - h * 0.025, h * 0.04); emoji(c, '⚖️', rx + h * 0.04, ry - h * 0.025, h * 0.04);
  if (level >= 1) { const [mx, my] = at(box, 0.4, 0.38); emoji(c, '🧲', mx, my, h * 0.05); for (let i = 0; i < 3; i++) emoji(c, '📎', mx + h * (0.05 + i * 0.03), my + h * 0.01 * i, h * 0.022); }
  if (level >= 2) { const [dx, dy] = at(box, 0.07, 0.66); emoji(c, '🥁', dx, dy, h * 0.055); }
  // space window
  c.save(); c.beginPath(); c.roundRect(sp, y + h * 0.04, x + w - sp - h * 0.02, h * 0.92, h * 0.04); c.clip();
  vgrad(c, sp, y, w, h, ['#05041a', '#12104a']);
  const r = createRng(12); for (let i = 0; i < 80; i++) blob(c, sp + r.rnd(0, 0.3) * w, y + r.rnd(0, 1) * h, r.rnd(0.5, 1.5), '#fff', r.rnd(0.4, 1));
  blob(c, x + w * 0.88, y + h * 1.25, h * 0.45, '#3a7ae0'); ellipse(c, x + w * 0.83, y + h * 0.88, h * 0.1, h * 0.04, '#4ab04a');
  emoji(c, '🧑‍🚀', x + w * 0.8, y + h * 0.28, h * 0.08);
  for (const [dx, dy] of [[0.05, -0.04], [0.07, 0.05]]) blob(c, x + w * (0.8 + dx), y + h * (0.28 + dy), h * 0.012, '#6ac8ff');
  emoji(c, '🚀', x + w * 0.9, y + h * 0.62, h * 0.09);
  if (level >= 1) { ellipse(c, x + w * 0.8, y + h * 0.98, w * 0.2, h * 0.08, '#c8c8c8'); emoji(c, '🧑‍🚀', x + w * 0.8, y + h * 0.78, h * 0.05); c.strokeStyle = '#ffffff80'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x + w * 0.75, y + h * 0.92); c.quadraticCurveTo(x + w * 0.78, y + h * 0.7, x + w * 0.8, y + h * 0.75); c.stroke(); c.setLineDash([]); }
  c.restore();
  c.strokeStyle = '#d8dde4'; c.lineWidth = h * 0.012; c.beginPath(); c.roundRect(sp, y + h * 0.04, x + w - sp - h * 0.02, h * 0.92, h * 0.04); c.stroke();
}

function forces(c, box, items, lang) {
  const h = box.h, W = WORDS[lang] || WORDS.pt, lw = h * 0.008, fs = h * 0.028, Y = '#ffd23f', B = '#5ad0ff', R = '#ff6a5a', G = '#7aff8a';
  for (const it of items) {
    const [x, y] = at(box, it.u, it.v);
    switch (it.force) {
      case 'down': arrow(c, x, y + h * 0.02, x, y + h * 0.2, Y, lw, W.gravity, fs); break;
      case 'pendulum': c.strokeStyle = B; c.lineWidth = lw; c.setLineDash([6, 6]); c.beginPath(); c.arc(x, y - h * 0.22, h * 0.23, 0.9, 2.25); c.stroke(); c.setLineDash([]); arrow(c, x, y + h * 0.02, x, y + h * 0.14, Y, lw, W.gravity, fs); break;
      case 'lever': blob(c, x, y, h * 0.012, R); arrow(c, x - h * 0.12, y - h * 0.04, x - h * 0.12, y + h * 0.08, Y, lw, W.weight, fs); arrow(c, x + h * 0.13, y - h * 0.03, x + h * 0.13, y - h * 0.15, G, lw, '', fs); break;
      case 'friction': arrow(c, x - h * 0.02, y - h * 0.02, x + h * 0.08, y + h * 0.06, B, lw, '', fs); arrow(c, x + h * 0.04, y + h * 0.05, x - h * 0.04, y - h * 0.01, R, lw, W.friction, fs); break;
      case 'float': arrow(c, x, y + h * 0.08, x, y - h * 0.08, B, lw, W.buoy, fs); arrow(c, x + h * 0.04, y - h * 0.06, x + h * 0.04, y + h * 0.06, Y, lw, W.weight, fs); break;
      case 'ruler': label(c, W.m + ' · ' + W.kg + ' · 1 s', x, y - h * 0.08, fs, G); break;
      case 'magnet': for (let i = 0; i < 3; i++) { c.strokeStyle = R + 'a0'; c.lineWidth = lw * 0.7; c.beginPath(); c.arc(x + h * 0.03, y, h * (0.04 + i * 0.025), -1, 1); c.stroke(); } label(c, W.pull, x + h * 0.08, y - h * 0.06, fs, R); break;
      case 'orbit': c.strokeStyle = B; c.lineWidth = lw; c.setLineDash([6, 6]); c.beginPath(); c.arc(x + h * 0.15, y + h * 0.8, h * 0.6, -2.3, -1.3); c.stroke(); c.setLineDash([]); arrow(c, x, y + h * 0.05, x + h * 0.06, y + h * 0.17, Y, lw, W.fall, fs); break;
      case 'thrust': arrow(c, x, y + h * 0.06, x, y + h * 0.2, R, lw, W.action, fs); arrow(c, x, y - h * 0.05, x, y - h * 0.2, G, lw, W.lift, fs); emoji(c, '🔥', x, y + h * 0.07, h * 0.04); break;
      case 'moon': arrow(c, x + h * 0.06, y - h * 0.08, x + h * 0.06, y - h * 0.03, Y, lw, '1/6', fs); break;
      case 'light': arrow(c, x - h * 0.15, y - h * 0.05, x, y + h * 0.02, '#ffffff', lw, '', fs); break;
      case 'sound': for (let i = 1; i <= 3; i++) { c.strokeStyle = '#ffffffc0'; c.lineWidth = lw * 0.7; c.beginPath(); c.arc(x, y, h * 0.03 * i + h * 0.02, -0.8, 0.8); c.stroke(); } break;
      default: break;
    }
  }
}

export const PHYSICS_PAINTER = {
  paint(c, box, { mode, items, level, lang }) {
    playground(c, box, level);
    if (mode !== 'inner') return;
    c.fillStyle = '#0a1a3a70'; c.fillRect(box.x - box.w, box.y - box.h, box.w * 3, box.h * 3);
    forces(c, box, items, lang);
  }
};
