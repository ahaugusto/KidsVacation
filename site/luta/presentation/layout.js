// Screen layout of the arena, recomputed on resize. All views read from it.
export function computeLayout(w, h) {
  const GY = h * 0.96, U = Math.min(h * 0.64 / 225, w * 0.34 / 120);
  return { W: w, H: h, GY, U, RX: w / 2, RY: GY - 92 * U, R: Math.min(w, h) * 0.1 };
}

// Where the gauntlets go, as fractions of the screen. They spread out radially so a punch
// toward one never passes over another.
export const SPOTS = {
  1: [[0.82, 0.5]],
  2: [[0.15, 0.5], [0.85, 0.5]],
  3: [[0.13, 0.56], [0.87, 0.56], [0.5, 0.13]],
  4: [[0.12, 0.6], [0.88, 0.6], [0.22, 0.17], [0.78, 0.17]]
};
export function spot(L, i, n) { const [fx, fy] = SPOTS[n][i]; return { tx: fx * L.W, ty: fy * L.H }; }
