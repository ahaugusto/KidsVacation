// Kitchen chemistry. Outside: a kitchen with the cake ingredients and a shelf of experiments.
// Under the magnifier ("particle lens"): what each thing is made of and what happens to it.
import { createRng } from '../../../shared/core/random.js';
import { ATOM, CO2, TAU, WATER, at, blob, ellipse, emoji, molecule, vgrad } from '../paint.js';

function kitchen(c, box) {
  const { x, y, w, h } = box;
  vgrad(c, x - w, y - h, w * 3, h * 3, ['#fff4e0', '#ffe8c8']);
  // tiles
  c.strokeStyle = '#f0d8b0'; c.lineWidth = 2;
  for (let i = -20; i < 40; i++) { c.beginPath(); c.moveTo(x + i * h * 0.08, y - h); c.lineTo(x + i * h * 0.08, y + h * 0.78); c.stroke(); }
  for (let j = -12; j < 10; j++) { c.beginPath(); c.moveTo(x - w, y + j * h * 0.08); c.lineTo(x + w * 2, y + j * h * 0.08); c.stroke(); }
  // shelf
  c.fillStyle = '#b07a48'; c.fillRect(x - w, y + h * 0.33, w * 3, h * 0.025);
  // counter
  vgrad(c, x - w, y + h * 0.78, w * 3, h * 0.05, ['#d8c0a0', '#b89870']);
  vgrad(c, x - w, y + h * 0.83, w * 3, h * 0.6, ['#8a5a3a', '#6a4028']);
  // oven
  const [ox, oy] = at(box, 0.87, 0.6);
  c.fillStyle = '#d8dde4'; c.beginPath(); c.roundRect(ox - h * 0.14, oy - h * 0.2, h * 0.28, h * 0.38, h * 0.02); c.fill();
  c.fillStyle = '#2a2a32'; c.beginPath(); c.roundRect(ox - h * 0.11, oy - h * 0.08, h * 0.22, h * 0.16, h * 0.015); c.fill();
  for (let i = 0; i < 3; i++) blob(c, ox - h * 0.07 + i * h * 0.07, oy - h * 0.15, h * 0.014, '#5a5a66');
  c.fillStyle = '#ff9a3a40'; c.fillRect(ox - h * 0.1, oy - h * 0.07, h * 0.2, h * 0.14);
}

function things(c, box, items) {
  const h = box.h;
  for (const it of items) {
    const [x, y] = at(box, it.u, it.v);
    if (it.id === 'oven') { emoji(c, '🎂', x, y + h * 0.01, h * 0.08); continue; }
    if (it.id === 'water') { emoji(c, '🧊', x - h * 0.06, y, h * 0.06); emoji(c, '💧', x, y, h * 0.06); emoji(c, '♨️', x + h * 0.065, y, h * 0.06); continue; }
    if (it.id === 'volcano') { emoji(c, '🌋', x, y, h * 0.08); continue; }
    if (it.id === 'salt') { emoji(c, '🧂', x - h * 0.03, y, h * 0.07); emoji(c, '🥛', x + h * 0.04, y, h * 0.06); continue; }
    if (it.id === 'flour') { c.fillStyle = '#f4ead8'; c.beginPath(); c.roundRect(x - h * 0.05, y - h * 0.06, h * 0.1, h * 0.13, h * 0.02); c.fill(); emoji(c, '🌾', x, y, h * 0.06); continue; }
    if (it.id === 'powder') { c.fillStyle = '#e83a3a'; c.beginPath(); c.roundRect(x - h * 0.04, y - h * 0.055, h * 0.08, h * 0.11, h * 0.012); c.fill(); c.fillStyle = '#fff'; c.fillRect(x - h * 0.04, y - h * 0.015, h * 0.08, h * 0.03); c.fillStyle = '#c8c8d0'; c.fillRect(x - h * 0.04, y - h * 0.062, h * 0.08, h * 0.012); emoji(c, '🧁', x, y, h * 0.026); continue; }
    emoji(c, it.icon, x, y, h * 0.075);
  }
}

// Particle views, one per `mol`.
const VIEWS = {
  starch(c, x, y, s) { for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) { const px = x - s * 1.6 + i * s * 0.8, py = y - s + k * s; c.strokeStyle = '#f4e8c8'; c.lineWidth = s * 0.08; c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; c.lineTo(px + Math.cos(a) * s * 0.3, py + Math.sin(a) * s * 0.3); } c.closePath(); c.stroke(); } },
  protein(c, x, y, s, t) { c.strokeStyle = '#ffd23f'; c.lineWidth = s * 0.12; c.beginPath(); for (let i = 0; i <= 50; i++) { const k = i / 50, a = k * TAU * 4; c.lineTo(x - s * 1.6 + k * s * 3.2, y + Math.sin(a + t) * s * 0.5 * (1 - k)); } c.stroke(); },
  crystal(c, x, y, s) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) blob(c, x - s * 1.2 + i * s * 0.8, y - s * 1.2 + j * s * 0.8, s * 0.25, '#f8f8ff'); c.strokeStyle = '#c8d8ff80'; c.lineWidth = 2; c.strokeRect(x - s * 1.4, y - s * 1.4, s * 2.8, s * 2.8); },
  fat(c, x, y, s) { for (let k = 0; k < 3; k++) { c.strokeStyle = '#ffe070'; c.lineWidth = s * 0.1; c.beginPath(); for (let i = 0; i < 9; i++) c.lineTo(x - s * 1.5 + i * s * 0.36, y - s * 0.8 + k * s * 0.8 + (i % 2 ? s * 0.18 : -s * 0.18)); c.stroke(); blob(c, x - s * 1.6, y - s * 0.8 + k * s * 0.8, s * 0.22, ATOM.O); } },
  water(c, x, y, s) { const r = createRng(2); for (let i = 0; i < 6; i++) molecule(c, x + r.rnd(-1.3, 1.3) * s, y + r.rnd(-1.1, 1.1) * s, s * 0.45, ...WATER); },
  co2(c, x, y, s, t) { for (let i = 0; i < 5; i++) { const py = y + s * 1.2 - ((t * 0.5 + i / 5) % 1) * s * 2.6; blob(c, x + Math.sin(i * 2.1) * s, py, s * 0.42, '#ffffff', 0.18); molecule(c, x + Math.sin(i * 2.1) * s, py, s * 0.28, ...CO2); } },
  bake(c, x, y, s) { ellipse(c, x, y, s * 1.7, s * 1.1, '#f0c070'); const r = createRng(4); for (let i = 0; i < 14; i++) blob(c, x + r.rnd(-1.3, 1.3) * s, y + r.rnd(-0.8, 0.8) * s, s * r.rnd(0.08, 0.22), '#c8903a'); },
  states(c, x, y, s) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) molecule(c, x - s * 2.1 + i * s * 0.45, y - s * 0.4 + j * s * 0.45, s * 0.2, ...WATER);
    const r = createRng(6); for (let i = 0; i < 6; i++) molecule(c, x + r.rnd(-0.5, 0.5) * s, y + r.rnd(-0.3, 0.6) * s, s * 0.2, ...WATER);
    for (let i = 0; i < 4; i++) molecule(c, x + s * 1.6 + r.rnd(-0.6, 0.6) * s, y + r.rnd(-1.2, 0.8) * s, s * 0.2, ...WATER);
  },
  fizz(c, x, y, s, t) { VIEWS.co2(c, x, y - s * 0.3, s, t * 1.6); ellipse(c, x, y + s * 1.1, s * 1.2, s * 0.3, '#ffffff40'); },
  dissolve(c, x, y, s) { const r = createRng(8); for (let i = 0; i < 6; i++) { blob(c, x + r.rnd(-1.4, 1.4) * s, y + r.rnd(-1.1, 1.1) * s, s * 0.2, ATOM.Na); blob(c, x + r.rnd(-1.4, 1.4) * s, y + r.rnd(-1.1, 1.1) * s, s * 0.26, ATOM.Cl); } for (let i = 0; i < 5; i++) molecule(c, x + r.rnd(-1.3, 1.3) * s, y + r.rnd(-1, 1) * s, s * 0.22, ...WATER); },
  flame(c, x, y, s, t) { ellipse(c, x, y + s * 0.4, s * 0.35, s * 0.7, '#ffb020'); ellipse(c, x, y + s * 0.6, s * 0.18, s * 0.35, '#6ab0ff'); molecule(c, x - s, y - s, s * 0.3, ...CO2); molecule(c, x + s, y - s * 0.9 - Math.sin(t) * s * 0.1, s * 0.35, ...WATER); }
};

export const CHEMISTRY_PAINTER = {
  paint(c, box, { mode, items, t = 0 }) {
    if (mode === 'outer') { kitchen(c, box); things(c, box, items); return; }
    const { x, y, w, h } = box;
    vgrad(c, x - w, y - h, w * 3, h * 3, ['#0a1840', '#102a5a']);
    c.save(); c.globalAlpha = 0.12; kitchen(c, box); things(c, box, items); c.restore();
    for (const it of items) { const [px, py] = at(box, it.u, it.v); blob(c, px, py, h * 0.12, '#ffffff', 0.06); VIEWS[it.mol]?.(c, px, py, h * 0.048, t); }
  }
};
