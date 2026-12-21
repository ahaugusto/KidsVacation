// World (16 x 9 units) ↔ screen pixels. The world is fitted inside the screen (contain);
// the sky and sea are painted to the screen edges so nothing looks letterboxed.
import { WORLD } from '../domain/dive.js';

export function computeLayout(W, H) {
  const s = Math.min(W / WORLD.w, H / WORLD.h), ox = (W - WORLD.w * s) / 2, oy = (H - WORLD.h * s) / 2;
  return {
    W, H, s, ox, oy, R: Math.max(22, s * 0.55),
    sx: x => ox + x * s, sy: y => oy + y * s,
    wx: px => (px - ox) / s, wy: py => (py - oy) / s,
    surfaceY: oy + WORLD.surface * s, bottomY: oy + WORLD.bottom * s
  };
}
