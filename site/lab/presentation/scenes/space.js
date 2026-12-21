// The Solar System: outside, a night sky where the planets are tiny dots; the magnifier is a
// telescope that shows each body in colour. Not to scale.
import { createRng } from '../../../shared/core/random.js';
import { TAU, at, blob, ellipse, emoji, vgrad } from '../paint.js';

function sky(c, box, bright) {
  const { x, y, w, h } = box, r = createRng(3);
  vgrad(c, x - w, y - h, w * 3, h * 3, bright ? ['#0a0830', '#14104a', '#0a0830'] : ['#05040f', '#0a0820', '#05040f']);
  for (let i = 0; i < 260; i++) blob(c, x + w * r.rnd(-0.3, 1.3), y + h * r.rnd(-0.2, 1.2), r.rnd(0.4, 1.6), '#ffffff', r.rnd(0.3, 1));
}

function planet(c, x, y, R, look) {
  if (look.rings) { c.strokeStyle = '#e8d098'; c.lineWidth = R * 0.22; c.beginPath(); c.ellipse(x, y, R * 2.1, R * 0.55, -0.25, Math.PI, TAU); c.stroke(); }
  const g = c.createRadialGradient(x - R * 0.4, y - R * 0.4, R * 0.1, x, y, R);
  g.addColorStop(0, look.c[0]); g.addColorStop(1, look.c[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip();
  if (look.bands) { for (let i = -3; i <= 3; i++) { c.fillStyle = i % 2 ? '#b8784a80' : '#f8e0c060'; c.fillRect(x - R, y + i * R * 0.26 - R * 0.07, R * 2, R * 0.14); } ellipse(c, x + R * 0.35, y + R * 0.3, R * 0.22, R * 0.12, '#c8503a'); }
  if (look.earth) { for (const [dx, dy, rx, ry] of [[-0.3, -0.2, 0.35, 0.25], [0.35, 0.2, 0.25, 0.4], [-0.1, 0.55, 0.3, 0.15]]) ellipse(c, x + dx * R, y + dy * R, rx * R, ry * R, '#4ab04a'); ellipse(c, x, y - R * 0.9, R * 0.5, R * 0.2, '#f4f8ff'); }
  if (look.craters) { const r = createRng(Math.round(R)); for (let i = 0; i < 6; i++) blob(c, x + r.rnd(-0.6, 0.6) * R, y + r.rnd(-0.6, 0.6) * R, R * r.rnd(0.08, 0.2), '#00000030'); }
  if (look.tilt) { c.strokeStyle = '#ffffff40'; c.lineWidth = R * 0.08; c.beginPath(); c.ellipse(x, y, R * 0.25, R * 1.3, 0, 0, TAU); c.stroke(); }
  // night side
  const n = c.createLinearGradient(x - R, y, x + R, y); n.addColorStop(0.55, '#00000000'); n.addColorStop(1, '#00000090');
  c.fillStyle = n; c.fillRect(x - R, y - R, R * 2, R * 2);
  c.restore();
  if (look.rings) { c.strokeStyle = '#f0dca8'; c.lineWidth = R * 0.22; c.beginPath(); c.ellipse(x, y, R * 2.1, R * 0.55, -0.25, 0, Math.PI); c.stroke(); }
}

function body(c, box, it) {
  const [x, y] = at(box, it.u, it.v), L = it.look, h = box.h;
  if (L.belt) { const r = createRng(11); for (let i = 0; i < 70; i++) blob(c, x + r.rnd(-0.06, 0.06) * box.w, y + r.rnd(-0.25, 0.25) * h, r.rnd(1, 3.5), '#b8a898'); return; }
  if (L.comet) { const g = c.createLinearGradient(x, y, x + h * 0.3, y - h * 0.12); g.addColorStop(0, '#c8f0ffe0'); g.addColorStop(1, '#c8f0ff00'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - h * 0.015); c.lineTo(x + h * 0.3, y - h * 0.16); c.lineTo(x + h * 0.32, y - h * 0.08); c.lineTo(x, y + h * 0.015); c.fill(); blob(c, x, y, h * 0.018, '#f4fbff'); return; }
  if (L.galaxy) { c.save(); c.translate(x, y); for (let i = 0; i < 300; i++) { const k = i / 300, a = k * TAU * 2.2 + (i % 2) * Math.PI; blob(c, Math.cos(a) * k * h * 0.09, Math.sin(a) * k * h * 0.045, 1.2, i % 7 ? '#d8d0ff' : '#ffd8f0', 0.8 - k * 0.5); } blob(c, 0, 0, h * 0.015, '#fff8e0'); c.restore(); return; }
  if (L.station) {
    c.save(); c.translate(x, y); c.rotate(-0.2); c.fillStyle = '#c8d0e0'; c.fillRect(-h * 0.05, -h * 0.006, h * 0.1, h * 0.012);
    for (const s of [-1, 1]) { c.fillStyle = '#2a4ad0'; c.fillRect(s * h * 0.035 - h * 0.012, -h * 0.03, h * 0.024, h * 0.06); }
    c.fillStyle = '#e8ecf4'; c.fillRect(-h * 0.012, -h * 0.012, h * 0.024, h * 0.024); c.restore();
    emoji(c, '🧑‍🚀', x + h * 0.05, y + h * 0.045, h * 0.045); return;
  }
  if (it.id === 'sun') {
    const R = h * L.size, g = c.createRadialGradient(x, y, R * 0.2, x, y, R * 1.6);
    g.addColorStop(0, '#fffbe0'); g.addColorStop(0.45, '#ffc030'); g.addColorStop(0.62, '#ff7a10'); g.addColorStop(1, '#ff7a1000');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, R * 1.6, 0, TAU); c.fill(); return;
  }
  planet(c, x, y, h * L.size, L);
}

export const SPACE_PAINTER = {
  paint(c, box, { mode, items }) {
    const inner = mode === 'inner';
    sky(c, box, inner);
    const sun = items.find(i => i.id === 'sun');
    if (inner) {
      // orbits
      const [sx, sy] = at(box, sun.u, sun.v);
      c.strokeStyle = '#ffffff22'; c.lineWidth = 1.5;
      for (const it of items) if (it.look.size && it.id !== 'sun' && it.id !== 'moon') { const [px] = at(box, it.u, it.v); c.beginPath(); c.ellipse(sx, sy, px - sx, (px - sx) * 0.18, 0, -0.5, 0.5); c.stroke(); }
      for (const it of items) body(c, box, it);
    } else {
      body(c, box, sun);
      for (const it of items) if (it !== sun) { const [x, y] = at(box, it.u, it.v); blob(c, x, y, Math.max(2, box.h * 0.006), '#fff8e8', 0.9); blob(c, x, y, box.h * 0.02, '#ffffff', 0.08); }
    }
  }
};
