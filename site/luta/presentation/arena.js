// The boxing ring background (drawn once per size) and the answer timer bar.
import { TAU, clamp } from '../../shared/core/math.js';
import { rrect as rr } from '../../shared/render/draw.js';

export function paintArena(b, W, H, L, rng) {
  const GY = L.GY;
  let g = b.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#15132b'); g.addColorStop(1, '#3a3270'); b.fillStyle = g; b.fillRect(0, 0, W, GY);
  for (let i = 0; i < 160; i++) { b.fillStyle = `hsla(${rng.rnd(200, 300)},40%,${rng.rnd(30, 55)}%,.8)`; b.beginPath(); b.arc(rng.rnd(0, W), GY - H * rng.rnd(0.22, 0.42), rng.rnd(5, 11), 0, TAU); b.fill(); }
  for (const x of [0.1, 0.3, 0.7, 0.9]) {
    g = b.createRadialGradient(W * x, 0, 0, W * x, 0, H * 0.5); g.addColorStop(0, '#fff8'); g.addColorStop(1, '#fff0'); b.fillStyle = g;
    const d = W * 0.12 * (x < 0.5 ? 1 : -1);
    b.beginPath(); b.moveTo(W * x - 20, 0); b.lineTo(W * x + 20, 0); b.lineTo(W * x + d + W * 0.1, GY); b.lineTo(W * x + d - W * 0.1, GY); b.fill();
  }
  g = b.createLinearGradient(0, GY - H * 0.2, 0, H); g.addColorStop(0, '#2a6bd8'); g.addColorStop(1, '#1a4a9a'); b.fillStyle = g;
  b.beginPath(); b.moveTo(W * 0.08, GY - H * 0.2); b.lineTo(W * 0.92, GY - H * 0.2); b.lineTo(W * 1.05, H); b.lineTo(-W * 0.05, H); b.fill();
  for (let i = 0; i < 3; i++) { const y = GY - H * (0.2 + 0.07 * (i + 1)); b.strokeStyle = ['#e8552a', '#fff', '#2a6bd8'][i]; b.lineWidth = 6; b.beginPath(); b.moveTo(W * 0.08, y); b.lineTo(W * 0.92, y); b.stroke(); }
  b.fillStyle = '#ddd'; for (const x of [0.08, 0.92]) b.fillRect(W * x - 7, GY - H * 0.43, 14, H * 0.23);
}

/** `k` = 0..1 of the time used. */
export function drawTimer(cx, L, k) {
  k = clamp(k, 0, 1);
  const w = Math.min(L.W * 0.32, 360), x = 16, y = 16, h = 22;
  rr(cx, x, y, w + 44, h + 12, 16, '#1d1b33cc');
  cx.font = '800 22px system-ui'; cx.textBaseline = 'middle'; cx.textAlign = 'left'; cx.fillText('⚡', x + 8, y + h / 2 + 6);
  rr(cx, x + 36, y + 6, w, h, 11, '#ffffff22');
  rr(cx, x + 36, y + 6, w * k, h, 11, k < 0.6 ? '#5ad05a' : k < 0.85 ? '#ffd23f' : '#ff4a2a');
}
