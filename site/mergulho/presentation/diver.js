// The diver = the player's own character (shared/avatar, made on the games page), with a
// diving mask on top. Poses: 'swim' (under water, cheeks full: holding the breath), 'float'
// (treading water at the surface, head out), 'cheer' (word complete), 'eaten' (in the shark's mouth).
import { TAU } from '../../shared/core/math.js';
import { drawAvatar } from '../../shared/avatar/index.js';

const SIZE = 2.1; // standing height of the character, in world units

/**
 * x, y in world units: the body centre under water; at the surface, the point on the water line.
 * Returns the hand position (world units) where a carried block goes.
 */
export function drawDiver(cx, L, { x, y, dir = 1, pose = 'swim', t = 0, avatar, inhale = 0, leaking = false, alpha = 1, scale = 1, spin = 0 }) {
  const size = SIZE * L.s * scale, px = L.sx(x), py = L.sy(y);
  const chair = avatar?.mobility === 'wheelchair';
  cx.save(); cx.globalAlpha = alpha;
  if (pose === 'swim' || pose === 'eaten') {
    if (spin) { cx.translate(px, py); cx.rotate(spin); cx.translate(-px, -py); }
    drawAvatar(cx, avatar, { x: px, y: py, size, pose, t, dir, face: pose === 'swim' && leaking ? 'open' : undefined, shadow: false });
    if (pose === 'swim') {
      mask(cx, px + dir * size * 0.33, py + size * 0.08, size, true);
      if (leaking) bubbleMouth(cx, px + dir * size * 0.42, py + size * 0.02, size);
    }
    cx.restore();
    return { x: x + dir * SIZE * scale * 0.55, y: y + 0.05 };
  }
  // at the surface: feet under water, chest at the water line (a wheelchair user floats lying back)
  if (chair) {
    drawAvatar(cx, avatar, { x: px, y: py + size * 0.08, size, pose: 'swim', t: t * 0.3, dir, face: pose === 'cheer' ? 'happy' : inhale > 0.05 ? 'open' : 'happy', shadow: false });
    mask(cx, px + dir * size * 0.33, py + size * 0.16, size, true);
    cx.restore();
    return { x, y: y - 0.7 };
  }
  const bob = Math.sin(t * 3) * size * 0.02, feet = py + size * 0.5 + bob;
  const body = () => drawAvatar(cx, avatar, { x: px, y: feet, size, pose: pose === 'cheer' ? 'cheer' : 'stand', t, dir, face: pose === 'cheer' ? 'open' : inhale > 0.05 ? 'open' : 'happy', shadow: false });
  // above the water line: the whole character; below it: the legs seen faintly through the water
  const line = py + size * 0.04;
  cx.save(); cx.beginPath(); cx.rect(px - size, line, size * 2, size * 2); cx.clip(); cx.globalAlpha = alpha * 0.35; body(); cx.restore();
  cx.save(); cx.beginPath(); cx.rect(px - size, line - size * 2, size * 2, size * 2); cx.clip(); body();
  mask(cx, px + dir * size * 0.03, feet - size * 0.77, size, false); cx.restore();
  cx.restore();
  return { x: x + dir * 0.45, y: y - 0.75 };
}

/** Diving mask over the eyes (vertical when the body is horizontal). */
function mask(cx, x, y, size, vertical) {
  const a = size * 0.1, b = size * 0.052;
  const [rx, ry] = vertical ? [b, a] : [a, b];
  cx.fillStyle = '#ffd23f'; cx.beginPath(); cx.ellipse(x, y, rx * 1.15, ry * 1.15, 0, 0, TAU); cx.fill();
  cx.fillStyle = 'rgba(143,227,255,.55)'; cx.beginPath(); cx.ellipse(x, y, rx * 0.88, ry * 0.85, 0, 0, TAU); cx.fill();
  cx.fillStyle = '#ffffffb0'; cx.beginPath(); cx.ellipse(x - rx * 0.35, y - ry * 0.4, rx * 0.25, ry * 0.18, -0.4, 0, TAU); cx.fill();
}

function bubbleMouth(cx, x, y, size) {
  cx.strokeStyle = '#e9fdff'; cx.lineWidth = 2;
  for (const [dx, dy, r] of [[0, 0, 0.03], [0.02, -0.07, 0.022], [-0.01, -0.13, 0.016]]) { cx.beginPath(); cx.arc(x + dx * size, y + dy * size, r * size, 0, TAU); cx.stroke(); }
}
