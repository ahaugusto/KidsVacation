// Hidden animals: outside, leaves, water and soil hide them; under the magnifier the cover
// turns see-through and the creature shows up.
import { createRng } from '../../../shared/core/random.js';
import { at, blob, cloud, ellipse, emoji, vgrad } from '../paint.js';

function background(c, box) {
  const { x, y, w, h } = box;
  vgrad(c, x - w, y - h, w * 3, h * 1.62, ['#7cc8f4', '#bfe6ff', '#e4f6ff']);
  blob(c, x + w * 0.9, y + h * 0.1, h * 0.07, '#ffe27a');
  // hills and meadow
  c.fillStyle = '#9fd47a'; c.beginPath(); c.moveTo(x - w, y + h * 0.62);
  for (let i = 0; i <= 20; i++) c.lineTo(x + w * i / 20, y + h * (0.55 + Math.sin(i * 0.7) * 0.03));
  c.lineTo(x + w * 2, y + h * 0.62); c.lineTo(x + w * 2, y + h * 2); c.lineTo(x - w, y + h * 2); c.fill();
  vgrad(c, x - w, y + h * 0.6, w * 3, h * 0.3, ['#7fc45a', '#5aa83f']);
  // soil band
  vgrad(c, x - w, y + h * 0.9, w * 3, h * 0.6, ['#8a5a32', '#5a3a1e']);
  const r = createRng(5);
  for (let i = 0; i < 40; i++) ellipse(c, x + r.rnd(-0.1, 1.1) * w, y + h * r.rnd(0.92, 1.05), h * r.rnd(0.005, 0.014), h * r.rnd(0.004, 0.01), '#a07850');
  // tree trunk
  c.fillStyle = '#7a4a26'; c.beginPath(); c.moveTo(x + w * 0.18, y + h * 0.9); c.lineTo(x + w * 0.2, y + h * 0.4); c.lineTo(x + w * 0.23, y + h * 0.4); c.lineTo(x + w * 0.25, y + h * 0.9); c.fill();
  // pond bed
  ellipse(c, x + w * 0.83, y + h * 0.84, w * 0.15, h * 0.085, '#3a7aa0');
}

/** What hides the animals. `see` = 0 (solid) .. 1 (almost transparent). */
function covers(c, box, see) {
  const { x, y, w, h } = box, a = 1 - see * 0.8, r = createRng(9);
  c.save(); c.globalAlpha = a;
  // canopy
  for (let i = 0; i < 26; i++) blob(c, x + w * r.rnd(0.04, 0.34), y + h * r.rnd(0.1, 0.52), h * r.rnd(0.07, 0.11), ['#2f8a3a', '#3fa048', '#287a32'][i % 3]);
  // bushes
  for (const [u, v, s] of [[0.47, 0.71, 1], [0.37, 0.67, 0.85]]) for (let i = 0; i < 7; i++) blob(c, x + w * (u + r.rnd(-0.05, 0.05) * s), y + h * (v + r.rnd(-0.04, 0.04) * s), h * r.rnd(0.05, 0.075) * s, ['#3f9a42', '#4fae4a'][i % 2]);
  // tall grass
  c.strokeStyle = '#4a9a2a'; c.lineWidth = h * 0.008; c.lineCap = 'round';
  for (let i = 0; i < 40; i++) { const gx = x + w * r.rnd(0.56, 0.69), gy = y + h * 0.68; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + h * r.rnd(-0.03, 0.03), gy - h * 0.08, gx + h * r.rnd(-0.04, 0.04), gy - h * r.rnd(0.12, 0.2)); c.stroke(); }
  // flower bed
  for (let i = 0; i < 9; i++) { const fx = x + w * r.rnd(0.24, 0.36), fy = y + h * r.rnd(0.76, 0.86); c.strokeStyle = '#3a8a2a'; c.beginPath(); c.moveTo(fx, fy + h * 0.06); c.lineTo(fx, fy); c.stroke(); emoji(c, ['🌼', '🌸', '🌷'][i % 3], fx, fy, h * 0.06); }
  // cloud (the sky slot)
  cloud(c, x + w * 0.55, y + h * 0.16, h * 0.08, '#ffffff');
  // pond surface
  ellipse(c, x + w * 0.83, y + h * 0.84, w * 0.15, h * 0.085, '#4aa8d8c0');
  c.restore();
  // soil top (always a bit visible so the band reads as ground)
  c.save(); c.globalAlpha = 1 - see * 0.65; vgrad(c, x - w, y + h * 0.9, w * 3, h * 0.12, ['#7a4a26', '#6a4020']); c.restore();
  // ripples and lily pads (never hide anything)
  for (const [u, v] of [[0.74, 0.8], [0.92, 0.88]]) ellipse(c, x + w * u, y + h * v, h * 0.035, h * 0.012, '#5aa84a');
}

export const ANIMALS_PAINTER = {
  paint(c, box, { mode, items }) {
    background(c, box);
    const inner = mode === 'inner';
    if (inner) {
      for (const it of items) {
        const [x, y] = at(box, it.u, it.v);
        if (it.zone === 'soil') { ellipse(c, x, y, box.h * 0.07, box.h * 0.035, '#3a2412'); }
        emoji(c, it.icon, x, y, box.h * (it.zone === 'soil' ? 0.06 : 0.085));
      }
    }
    covers(c, box, inner ? 1 : 0);
    if (inner) for (const it of items) if (it.zone === 'pond' || it.zone === 'soil') { const [x, y] = at(box, it.u, it.v); emoji(c, it.icon, x, y, box.h * (it.zone === 'soil' ? 0.06 : 0.085), 0.7); }
  }
};
