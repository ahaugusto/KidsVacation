// Forests and biomes side by side. Outside: a misty panorama in shadow. Under the magnifier:
// colour, plants and animals of each biome.
import { createRng } from '../../../shared/core/random.js';
import { bandsAt } from '../../content/biomes.js';
import { blob, cloud, ellipse, emoji, shade, vgrad } from '../paint.js';

function tree(c, kind, x, gy, s, r, vivid) {
  const trunk = vivid ? '#6a4024' : '#2a3038', leaf = col => (vivid ? col : '#3a4450');
  c.fillStyle = trunk;
  switch (kind) {
    case 'rain':
      c.fillRect(x - s * 0.05, gy - s * 0.75, s * 0.1, s * 0.75);
      for (let i = 0; i < 6; i++) blob(c, x + r.rnd(-0.32, 0.32) * s, gy - s * r.rnd(0.7, 1.05), s * r.rnd(0.26, 0.38), leaf(['#1f7a2a', '#2f9a3a', '#287f30'][i % 3]));
      break;
    case 'twisted':
      c.strokeStyle = trunk; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(x, gy); c.quadraticCurveTo(x + s * 0.2, gy - s * 0.35, x - s * 0.05, gy - s * 0.6); c.stroke();
      blob(c, x - s * 0.05, gy - s * 0.68, s * 0.2, leaf('#7aa84a')); blob(c, x + s * 0.12, gy - s * 0.6, s * 0.14, leaf('#8ab85a'));
      break;
    case 'dry':
      c.strokeStyle = vivid ? '#b8a898' : '#3a4048'; c.lineWidth = s * 0.05;
      c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - s * 0.5); c.moveTo(x, gy - s * 0.3); c.lineTo(x - s * 0.2, gy - s * 0.6); c.moveTo(x, gy - s * 0.4); c.lineTo(x + s * 0.18, gy - s * 0.65); c.stroke();
      break;
    case 'few': if (r.chance(0.5)) { c.fillRect(x - s * 0.03, gy - s * 0.5, s * 0.06, s * 0.5); blob(c, x, gy - s * 0.55, s * 0.18, leaf('#4a8a3a')); } break;
    case 'autumn':
      c.fillRect(x - s * 0.04, gy - s * 0.7, s * 0.08, s * 0.7);
      for (let i = 0; i < 4; i++) blob(c, x + r.rnd(-0.2, 0.2) * s, gy - s * r.rnd(0.7, 0.95), s * r.rnd(0.17, 0.24), leaf(['#e8a020', '#d8502a', '#f0c040', '#c83a20'][i]));
      break;
    case 'pine':
      c.fillRect(x - s * 0.03, gy - s * 0.2, s * 0.06, s * 0.2);
      for (let i = 0; i < 3; i++) { c.fillStyle = leaf('#1f5a3a'); c.beginPath(); c.moveTo(x, gy - s * (1 - i * 0.22)); c.lineTo(x - s * (0.15 + i * 0.07), gy - s * (0.45 - i * 0.12) - s * 0.1); c.lineTo(x + s * (0.15 + i * 0.07), gy - s * (0.45 - i * 0.12) - s * 0.1); c.fill(); }
      if (vivid) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x, gy - s); c.lineTo(x - s * 0.06, gy - s * 0.85); c.lineTo(x + s * 0.06, gy - s * 0.85); c.fill(); }
      break;
    case 'acacia':
      c.strokeStyle = trunk; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(x, gy); c.lineTo(x, gy - s * 0.55); c.lineTo(x - s * 0.15, gy - s * 0.7); c.moveTo(x, gy - s * 0.55); c.lineTo(x + s * 0.15, gy - s * 0.72); c.stroke();
      ellipse(c, x, gy - s * 0.75, s * 0.35, s * 0.08, leaf('#6a9a3a'));
      break;
    default: break;
  }
}

function band(c, box, b, i, n, inner, level) {
  const vivid = true;
  const x0 = box.x + box.w * i / n, w = box.w / n, { y, h } = box, A = b.art, r = createRng(17 + i * 31);
  const top = i === 0 ? box.x - box.w : x0, right = i === n - 1 ? box.x + box.w * 2 : x0 + w;
  c.save(); c.beginPath(); c.rect(top, y - h, right - top, h * 3); c.clip();
  vgrad(c, top, y - h, right - top, h * 1.65, vivid ? [shade(A.sky, -0.2), A.sky, '#ffffff'] : ['#3a4458', '#5a6478', '#8a92a0']);
  if (vivid) cloud(c, x0 + w * 0.5, y + h * 0.12, h * 0.05);
  const gy = y + h * 0.62;
  if (A.hills) { c.fillStyle = vivid ? '#4a9a4a' : '#4a5260'; c.beginPath(); c.ellipse(x0 + w * 0.5, gy, w * 0.7, h * 0.15, 0, Math.PI, 0); c.fill(); }
  vgrad(c, top, gy, right - top, h * 1.4, vivid ? [A.ground, shade(A.ground, -0.3)] : ['#4a5260', '#3a404a']);
  if (A.water) { ellipse(c, x0 + w * 0.5, y + h * 0.78, w * 0.45, h * 0.1, vivid ? '#4aa0d0' : '#5a6a7a'); }
  if (A.snow && vivid) for (let k = 0; k < 30; k++) blob(c, x0 + r.rnd(0, 1) * w, y + r.rnd(0, 0.6) * h, 1.6, '#ffffff', 0.9);
  // trees in two rows
  for (let row = 0; row < 2; row++) {
    const count = A.trees === 'none' ? 0 : A.trees === 'few' ? 3 : 4;
    for (let k = 0; k < count; k++) tree(c, A.trees, x0 + w * ((k + 0.5 + r.rnd(-0.25, 0.25)) / count), gy + h * row * 0.1, h * (row ? 0.3 : 0.22) * r.rnd(0.8, 1.1), r, vivid);
  }
  if (A.trees === 'none' && vivid) for (let k = 0; k < 14; k++) blob(c, x0 + r.rnd(0.05, 0.95) * w, gy + h * r.rnd(0.02, 0.3), h * 0.012, ['#8aa86a', '#c8a85a', '#a8b8a0'][k % 3]);
  if (inner) {
    // animals and plants of the biome
    A.bits.forEach((e, k) => emoji(c, e, x0 + w * (0.2 + 0.6 * k / Math.max(1, A.bits.length - 1)), y + h * (0.55 + (k % 2) * 0.12), h * 0.06));
    if (b.special && (b.special.min || 0) <= level) {
      const sx = x0 + w * 0.5, sy = y + h * 0.8;
      blob(c, sx, sy, h * 0.055, '#ffffff', 0.35);
      emoji(c, b.special.icon, sx, sy, h * 0.08);
    }
  }
  c.restore();
  // band separator
  c.strokeStyle = '#ffffff60'; c.lineWidth = 2; c.setLineDash([6, 6]);
  if (i > 0) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x0, y + h); c.stroke(); }
  c.setLineDash([]);
}

export const BIOMES_PAINTER = {
  paint(c, box, { mode, level }) {
    const bands = bandsAt(level);
    bands.forEach((b, i) => band(c, box, b, i, bands.length, mode === 'inner', level));
    if (mode !== 'inner') {
      // morning mist: the magnifier clears it
      const { x, y, w, h } = box, g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#e8eef8d0'); g.addColorStop(0.55, '#dfe8f2b8'); g.addColorStop(1, '#d0dae8c8');
      c.fillStyle = g; c.fillRect(x - w, y - h, w * 3, h * 3);
    }
  }
};
