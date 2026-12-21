// The player's boxing gloves, one per pointer (camera wrists/palms or the mouse/finger).
// Punch rule: a glove that enters a gauntlet counts once, then it must leave the reach of
// every gauntlet for 0.12 s ("re-arm", back to the chest) before it can punch again.
import { decay } from '../../shared/core/math.js';
import { rrect as rr } from '../../shared/render/draw.js';

export const REARM_SECONDS = 0.12;

/** Updates the punch state of every pointer and calls onPunch(gauntlet, pointer) for new punches. */
export function detectPunches(pointers, gauntlets, L, dt, canPunch, onPunch) {
  for (const h of pointers.list()) {
    h.pow = decay(h.pow, dt * 3);
    if (!gauntlets.near(L, h.sx, h.sy)) { h.away = (h.away || 0) + dt; if (h.away > REARM_SECONDS) h.armed = true; } else h.away = 0;
    if (!h.armed || h.instant || !canPunch()) continue;
    const g = gauntlets.at(L, h.sx, h.sy);
    if (g) onPunch(g, h);
  }
}

export function drawGloves(cx, L, pointers, skin = '#d9a07a') {
  // each arm comes from the side of the screen its glove is on, so the arms never cross
  const list = pointers.list(), cam = list.filter(h => !h.instant).sort((a, b) => a.sx - b.sx), R = L.R;
  for (const h of list) {
    const left = cam.length === 2 ? h === cam[0] : h.sx < L.W / 2, bx = left ? L.W * 0.3 : L.W * 0.7, s = R * 0.55 * (1 + (h.pow || 0) * 0.3);
    if (!h.instant) { cx.strokeStyle = skin; cx.lineCap = 'round'; cx.lineWidth = R * 0.35; cx.beginPath(); cx.moveTo(bx, L.H + R); cx.quadraticCurveTo((bx + h.sx) / 2 + (left ? -R : R), (L.H + h.sy) / 2 + R * 0.5, h.sx, h.sy + s * 0.4); cx.stroke(); }
    cx.globalAlpha = h.armed || h.instant ? 1 : 0.6;
    cx.save(); cx.translate(h.sx, h.sy); if (!left) cx.scale(-1, 1);
    rr(cx, -s * 0.55, s * 0.5, s * 1.1, s * 0.5, s * 0.15, '#f4f4f4');
    cx.fillStyle = '#e02a2a'; cx.beginPath(); cx.ellipse(0, 0, s * 0.85, s * 0.8, 0, 0, Math.PI * 2); cx.fill();
    cx.beginPath(); cx.ellipse(s * 0.7, s * 0.15, s * 0.28, s * 0.4, -0.4, 0, Math.PI * 2); cx.fill();
    cx.fillStyle = '#ff7a6a'; cx.beginPath(); cx.ellipse(-s * 0.3, -s * 0.35, s * 0.25, s * 0.15, -0.5, 0, Math.PI * 2); cx.fill();
    cx.restore(); cx.globalAlpha = 1;
  }
}
