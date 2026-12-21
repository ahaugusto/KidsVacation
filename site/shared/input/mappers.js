// Pure functions that turn landmarks (0..1 image coordinates) into screen points (0..1).
// No DOM, no MediaPipe: unit-tested in tests/mappers.test.js.
// The camera image is a mirror of the player, so by default x is flipped (inv undoes it).
import { clamp } from '../core/math.js';

export const L_SHOULDER = 11, R_SHOULDER = 12, L_WRIST = 15, R_WRIST = 16;
export const PALM = [0, 5, 9, 13, 17];

/** Shoulder centre (pixels) and shoulder width (pixels, never below 20). */
export function shoulders(lm, vw, vh) {
  const a = lm[L_SHOULDER], b = lm[R_SHOULDER];
  return {
    x: (a.x + b.x) / 2 * vw, y: (a.y + b.y) / 2 * vh,
    w: Math.max(20, Math.hypot((a.x - b.x) * vw, (a.y - b.y) * vh))
  };
}

/**
 * Body mode: each visible wrist becomes a pointer, placed by its offset from the
 * shoulders measured in shoulder widths. No calibration needed; works at any distance.
 * Pointer ids follow the PLAYER's hands: 'L' is the left hand.
 */
export function wristPointers(lm, vw, vh, { sens = 1, inv = false, spanX = 4, spanY = 0.28, baseY = 0.55, minVis = 0.4 } = {}) {
  if (!lm) return [];
  const sh = shoulders(lm, vw, vh), out = [];
  for (const [i, id] of [[L_WRIST, 'L'], [R_WRIST, 'R']]) {
    const p = lm[i]; if ((p.visibility ?? 1) < minVis) continue;
    const dx = (p.x * vw - sh.x) / sh.w, dy = (p.y * vh - sh.y) / sh.w;
    let x = 0.5 - dx / spanX * sens; if (inv) x = 1 - x;
    out.push({ id, x: clamp(x, 0, 1), y: clamp(baseY + dy * spanY * sens, 0, 1.1) });
  }
  return out;
}

/**
 * Hands-near-camera mode: the centre of each palm is a pointer. A margin (smaller when
 * `sens` is higher) lets the hand reach the screen edges without leaving the image.
 * MediaPipe's handedness is from the camera's point of view, so it is swapped.
 */
export function palmPointers(result, { sens = 1, inv = false, margin = 0.15 } = {}) {
  const all = result?.landmarks || [];
  return all.map((lm, i) => {
    const c = PALM.reduce((a, j) => ({ x: a.x + lm[j].x / PALM.length, y: a.y + lm[j].y / PALM.length }), { x: 0, y: 0 });
    const side = result.handedness?.[i]?.[0]?.categoryName || String(i);
    const m = margin / sens, fx = (c.x - m) / (1 - 2 * m);
    return {
      id: side === 'Left' ? 'R' : side === 'Right' ? 'L' : side,
      x: clamp(inv ? fx : 1 - fx, 0, 1),
      y: clamp((c.y - m) / (1 - 2 * m), 0, 1.05)
    };
  });
}

/** Mouth outline points used by the camera preview (inner lips + corners). */
export const MOUTH = [61, 40, 37, 0, 267, 270, 291, 321, 314, 17, 84, 91];

/**
 * Face mode: reduces a FaceLandmarker result to what games need: how open the jaw is,
 * how puffed the cheeks are (0..1 blendshape scores) and the mouth outline for the preview.
 * Returns null when no face is seen.
 */
export function faceSample(result) {
  const lm = result?.faceLandmarks?.[0];
  if (!lm) return null;
  const score = name => result.faceBlendshapes?.[0]?.categories?.find(c => c.categoryName === name)?.score ?? 0;
  return { jaw: score('jawOpen'), puff: score('cheekPuff'), close: score('mouthClose'), mouth: MOUTH.map(i => lm[i]) };
}
