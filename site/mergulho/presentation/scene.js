// The sea: sky, sun, animated waves, light rays, seaweed, sand and the word canoe.
// Everything is drawn in code (original art, constitution §5).
import { TAU } from '../../shared/core/math.js';
import { FONT, fitFont, rrect } from '../../shared/render/draw.js';
import { WORLD } from '../domain/dive.js';

/** Static background, painted once per size: sky, sun, deep-water gradient, sand, rocks. */
export function paintSea(b, W, H, L, rng) {
  const sy = L.surfaceY;
  let g = b.createLinearGradient(0, 0, 0, sy);
  g.addColorStop(0, '#5ec8ff'); g.addColorStop(1, '#bff0ff');
  b.fillStyle = g; b.fillRect(0, 0, W, sy + 2);
  // sun + clouds
  b.fillStyle = '#fff3a0'; b.beginPath(); b.arc(L.sx(13.6), L.sy(0.9), L.s * 0.6, 0, TAU); b.fill();
  b.fillStyle = '#ffe14d'; b.beginPath(); b.arc(L.sx(13.6), L.sy(0.9), L.s * 0.45, 0, TAU); b.fill();
  b.fillStyle = '#ffffffd8';
  for (const [x, y, k] of [[2.2, 0.8, 1], [6.5, 1.3, 0.7], [10.4, 0.6, 0.85]]) for (const [dx, dy, r] of [[0, 0, 0.45], [0.45, -0.15, 0.55], [0.95, 0, 0.42]]) { b.beginPath(); b.arc(L.sx(x + dx * k), L.sy(y + dy * k), r * k * L.s, 0, TAU); b.fill(); }
  // far island
  b.fillStyle = '#5fbf7a'; b.beginPath(); b.ellipse(L.sx(3.2), sy, L.s * 1.6, L.s * 0.55, 0, Math.PI, TAU); b.fill();
  b.fillStyle = '#8a5a2b'; b.fillRect(L.sx(3.3), sy - L.s * 1.4, L.s * 0.12, L.s * 1);
  b.fillStyle = '#2f9e57'; for (let i = 0; i < 5; i++) { b.beginPath(); b.ellipse(L.sx(3.36), sy - L.s * 1.4, L.s * 0.6, L.s * 0.13, -0.4 + i * 0.75 + Math.PI, 0, TAU); b.fill(); }
  // water
  g = b.createLinearGradient(0, sy, 0, H);
  g.addColorStop(0, '#1fb5d6'); g.addColorStop(0.45, '#127bb0'); g.addColorStop(1, '#0a3f73');
  b.fillStyle = g; b.fillRect(0, sy, W, H - sy);
  // sand
  const by = L.bottomY;
  g = b.createLinearGradient(0, by - L.s * 0.3, 0, H);
  g.addColorStop(0, '#e8c98a'); g.addColorStop(1, '#b98d4e');
  b.fillStyle = g; b.beginPath(); b.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) b.lineTo(x, by + Math.sin(x / L.s * 1.3) * L.s * 0.12);
  b.lineTo(W, H); b.fill();
  // rocks, shells and starfish
  for (let i = 0; i < 9; i++) {
    const x = rng.rnd(0, W), r = L.s * rng.rnd(0.18, 0.42);
    b.fillStyle = rng.pick(['#6b6f8a', '#7d8199', '#585c78']); b.beginPath(); b.ellipse(x, by + r * 0.3, r * 1.3, r, 0, Math.PI, TAU); b.fill();
  }
  for (let i = 0; i < 4; i++) star(b, rng.rnd(L.s, W - L.s), by + L.s * rng.rnd(0.2, 0.5), L.s * 0.2, rng.pick(['#ff7a59', '#ffb347', '#ff5c8a']));
}

function star(b, x, y, r, c) {
  b.fillStyle = c; b.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? 0.45 : 1; b.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * k); }
  b.fill();
}

/** Moving parts of the sea drawn under everything else: light rays and seaweed. */
export function drawDeep(cx, L, t) {
  cx.save(); cx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = L.W * (i + 0.5) / 6 + Math.sin(t * 0.3 + i) * L.s * 0.6, w = L.s * (0.5 + (i % 3) * 0.25);
    const g = cx.createLinearGradient(0, L.surfaceY, 0, L.bottomY);
    g.addColorStop(0, 'rgba(180,240,255,.16)'); g.addColorStop(1, 'rgba(180,240,255,0)');
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(x - w * 0.3, L.surfaceY); cx.lineTo(x + w * 0.3, L.surfaceY); cx.lineTo(x + w * 1.6, L.bottomY); cx.lineTo(x - w * 0.4, L.bottomY); cx.fill();
  }
  cx.restore();
  // seaweed
  cx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = L.W * (i * 0.083 + 0.03), h = L.s * (1.1 + (i * 37 % 7) * 0.18);
    cx.strokeStyle = i % 2 ? '#2e9e5b' : '#1f7a4a'; cx.lineWidth = L.s * 0.12;
    cx.beginPath(); cx.moveTo(x, L.bottomY + L.s * 0.1);
    for (let k = 1; k <= 6; k++) cx.lineTo(x + Math.sin(t * 1.4 + i + k * 0.7) * L.s * 0.12 * k / 3, L.bottomY - h * k / 6);
    cx.stroke();
  }
}

/** The water line over everything that is under it (drawn after the diver so heads poke out). */
export function drawWaves(cx, L, t) {
  const y = L.surfaceY;
  cx.fillStyle = 'rgba(31,181,214,.55)';
  cx.beginPath(); cx.moveTo(0, y + L.s * 0.5);
  for (let x = 0; x <= L.W + 16; x += 16) cx.lineTo(x, y + Math.sin(x / L.s * 2 + t * 2) * L.s * 0.06);
  cx.lineTo(L.W, y + L.s * 0.5); cx.fill();
  cx.strokeStyle = '#e9fdff'; cx.lineWidth = Math.max(2, L.s * 0.05); cx.beginPath();
  for (let x = 0; x <= L.W + 16; x += 16) { const yy = y + Math.sin(x / L.s * 2 + t * 2) * L.s * 0.06; x ? cx.lineTo(x, yy) : cx.moveTo(x, yy); }
  cx.stroke();
}

/** A letter block (wooden crate with a big letter). `glow` highlights the one the canoe needs. */
export function drawBlock(cx, L, x, y, letter, { size = 0.9, glow = 0, alpha = 1, tilt = 0 } = {}) {
  const s = L.s * size, px = L.sx(x), py = L.sy(y);
  cx.save(); cx.globalAlpha = alpha; cx.translate(px, py); cx.rotate(tilt);
  if (glow) { cx.shadowColor = '#fff6a0'; cx.shadowBlur = 24 * glow; }
  rrect(cx, -s / 2, -s / 2, s, s, s * 0.18, '#f6b94a');
  cx.shadowBlur = 0;
  rrect(cx, -s / 2 + s * 0.07, -s / 2 + s * 0.07, s * 0.86, s * 0.86, s * 0.14, '#ffd47a');
  cx.strokeStyle = '#c98a2a'; cx.lineWidth = s * 0.05; cx.strokeRect(-s * 0.36, -s * 0.36, s * 0.72, s * 0.72);
  cx.fillStyle = '#5a2d0c'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; fitFont(cx, letter, s * 0.72, s * 0.8);
  cx.fillText(letter, 0, s * 0.04);
  cx.restore();
}

/** The word canoe at the surface: one slot per letter; filled slots hold their block. */
export function drawCanoe(cx, L, t, { entry, canoe, needed, sail = 0, pop = [] }) {
  if (!entry) return;
  const n = entry.word.length, bw = Math.min(1.05, 9 / n), w = n * bw + 1.6, x0 = WORLD.w / 2 + 1.4 - w / 2 + sail * 14, y = WORLD.surface + Math.sin(t * 1.6) * 0.05;
  const px = L.sx(x0), py = L.sy(y), s = L.s;
  cx.save();
  // hull
  cx.fillStyle = '#9b4f22'; cx.beginPath();
  cx.moveTo(px - s * 0.2, py - s * 0.35); cx.lineTo(px + (w + 0.2) * s, py - s * 0.35);
  cx.quadraticCurveTo(px + (w - 0.3) * s, py + s * 0.5, px + (w - 1) * s, py + s * 0.5);
  cx.lineTo(px + s, py + s * 0.5); cx.quadraticCurveTo(px + 0.3 * s, py + s * 0.5, px - s * 0.2, py - s * 0.35); cx.fill();
  cx.fillStyle = '#c46a30'; cx.fillRect(px, py - s * 0.35, w * s, s * 0.14);
  cx.fillStyle = '#e8a23d'; for (let i = 0; i < 3; i++) cx.fillRect(px + s * (0.8 + i * (w - 1.6) / 2), py - s * 0.15, s * 0.14, s * 0.5);
  cx.restore();
  // slots
  for (let i = 0; i < n; i++) {
    const bx = x0 + 0.8 + bw * (i + 0.5), by = y - 0.75;
    if (i < canoe.length) { const k = pop[i] || 0; drawBlock(cx, L, bx, by - k * 0.25, canoe[i], { size: bw * 0.92 * (1 + k * 0.25), glow: k }); continue; }
    const next = i === canoe.length && needed;
    cx.save(); cx.setLineDash([s * 0.1, s * 0.08]); cx.lineWidth = Math.max(2, s * 0.05);
    cx.strokeStyle = next ? `rgba(255,246,160,${0.6 + Math.sin(t * 6) * 0.4})` : 'rgba(255,255,255,.7)';
    rrect(cx, L.sx(bx - bw * 0.44), L.sy(by - bw * 0.44), bw * 0.88 * s, bw * 0.88 * s, s * 0.12, 'rgba(255,255,255,.22)'); cx.stroke();
    cx.restore();
    // the empty slot stays empty: showing the letter would make it too easy
    if (next) { cx.fillStyle = 'rgba(255,255,255,.9)'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; fitFont(cx, '?', bw * s * 0.6, bw * s * 0.7); cx.fillText('?', L.sx(bx), L.sy(by)); }
  }
}

/** The picture of the word, top left, in a speech-bubble card. */
export function drawWordCard(cx, L, entry, glow) {
  if (!entry) return;
  const s = L.s, x = L.sx(0.35), y = L.sy(0.3), w = s * 2.1, h = s * 2.1;
  rrect(cx, x, y, w, h, s * 0.3, '#ffffffe6');
  cx.strokeStyle = glow ? '#ffd23f' : '#127bb0'; cx.lineWidth = s * 0.08; cx.stroke();
  cx.font = `${s * 1.3}px ${FONT}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  cx.fillText(entry.emoji, x + w / 2, y + h / 2 + s * 0.05);
}
