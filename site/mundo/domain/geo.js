// Geography without the DOM: map projection, country shapes in map units, hit tests.
// Map units come from the Natural Earth projection (x about -2.73..2.73, y about -1.42..1.42,
// y grows downwards like the screen). Unit-tested in tests/mundo-geo.test.js.
const D2R = Math.PI / 180;

/** Natural Earth projection (Šavrič et al.), lon/lat in degrees -> map units. */
export function project(lon, lat) {
  const l = lat * D2R, l2 = l * l, l4 = l2 * l2;
  const x = lon * D2R * (0.8707 - 0.131979 * l2 + l4 * (-0.013791 + l4 * (0.003971 * l2 - 0.001529 * l4)));
  const y = l * (1.007226 + l2 * (0.015085 + l4 * (-0.044475 + 0.028874 * l2 - 0.005916 * l4)));
  return [x, -y];
}

/** The map's outline: for each y, how far x may go (the map is a rounded shape). */
const EDGE = Array.from({ length: 181 }, (_, i) => { const lat = 90 - i, [x, y] = project(180, lat); return { y, x }; });
export const MAP = { minY: EDGE[0].y, maxY: EDGE[180].y, maxX: project(180, 0)[0] };
export function edgeX(y) {
  if (y <= MAP.minY) return EDGE[0].x;
  if (y >= MAP.maxY) return EDGE[180].x;
  let i = 0; while (EDGE[i + 1].y < y) i++;
  const a = EDGE[i], b = EDGE[i + 1], k = (y - a.y) / (b.y - a.y);
  return a.x + (b.x - a.x) * k;
}

/** Keeps a point inside the map outline, `pad` map units from the edge. */
export function clampToMap(x, y, pad = 0.02) {
  const cy = Math.min(MAP.maxY - pad, Math.max(MAP.minY + pad, y)), ex = edgeX(cy) - pad;
  return [Math.min(ex, Math.max(-ex, x)), cy];
}

const ringArea = r => { let s = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) s += (r[j] - r[i]) * (r[j + 1] + r[i + 1]); return s / 2; };
function centroid(r) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const f = r[j] * r[i + 1] - r[i] * r[j + 1]; a += f; cx += (r[j] + r[i]) * f; cy += (r[j + 1] + r[i + 1]) * f; }
  return a ? [cx / (3 * a), cy / (3 * a)] : [r[0], r[1]];
}

/**
 * Turns the generated data (integer lon/lat rings) into countries in map units:
 * { ...data, rings: Float32Array[], box: [x0,y0,x1,y1], label: [x,y], size }.
 */
export function buildCountries(raw, q) {
  return raw.map(c => {
    const rings = c.rings.map(r => {
      const out = new Float32Array(r.length);
      for (let i = 0; i < r.length; i += 2) { const [x, y] = project(r[i] / q, r[i + 1] / q); out[i] = x; out[i + 1] = y; }
      return out;
    });
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    let big = rings[0], bigA = 0, size = 0;
    for (const r of rings) {
      for (let i = 0; i < r.length; i += 2) { box[0] = Math.min(box[0], r[i]); box[1] = Math.min(box[1], r[i + 1]); box[2] = Math.max(box[2], r[i]); box[3] = Math.max(box[3], r[i + 1]); }
      const a = Math.abs(ringArea(r)); size += a; if (a > bigA) { bigA = a; big = r; }
    }
    let label = centroid(big);
    if (!inRing(big, label[0], label[1])) label = [big[0], big[1]]; // odd shapes: any point of the outline
    return { ...c, rings, box, label, size, main: big };
  });
}

export function inRing(r, x, y) {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** The country under a map point, or null for the sea. Small countries win over the ones around them. */
export function countryAt(countries, x, y) {
  let best = null;
  for (const c of countries) {
    const b = c.box; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
    if (c.rings.some(r => inRing(r, x, y)) && (!best || c.size < best.size)) best = c;
  }
  return best;
}

/** Spatial index for countryAt (a coarse grid); same answers, much faster per frame. */
export class CountryIndex {
  constructor(countries, cell = 0.1) {
    this.cell = cell; this.grid = new Map(); this.all = countries;
    for (const c of countries) {
      const [x0, y0, x1, y1] = c.box.map(v => Math.floor(v / cell));
      for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const k = i + ',' + j; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(c); }
    }
    this.byId = new Map(countries.map(c => [c.id, c]));
  }
  at(x, y) { return countryAt(this.grid.get(Math.floor(x / this.cell) + ',' + Math.floor(y / this.cell)) || [], x, y); }
  get(id) { return this.byId.get(id); }
}

/** Inverse of project(): map units -> [lon, lat] in degrees (Newton steps on latitude). */
export function unproject(x, y) {
  const Y = -y; let l = Y;
  for (let i = 0; i < 8; i++) {
    const l2 = l * l, l4 = l2 * l2;
    const f = l * (1.007226 + l2 * (0.015085 + l4 * (-0.044475 + 0.028874 * l2 - 0.005916 * l4))) - Y;
    const df = 1.007226 + l2 * (3 * 0.015085 + l4 * (7 * -0.044475 + 9 * 0.028874 * l2 - 11 * 0.005916 * l4));
    l -= f / df;
  }
  const l2 = l * l, l4 = l2 * l2;
  const k = 0.8707 - 0.131979 * l2 + l4 * (-0.013791 + l4 * (0.003971 * l2 - 0.001529 * l4));
  return [x / k / D2R, l / D2R];
}

/** Rough name of the sea at a point (for the "sailing" label): pac, atl, ind, arc, sou, med. */
export function oceanAt(x, y) {
  const [lon, lat] = unproject(x, y);
  if (lat > 66) return 'arc';
  if (lat < -58) return 'sou';
  if (lon > -6 && lon < 37 && lat > 30 && lat < 46) return 'med';
  if (lon > -100 && lon < -70 && lat > 8) return 'atl';
  if (lon >= -70 && lon < 20) return 'atl';
  if (lon >= 20 && lon < 147 && lat < 25 && (lon <= 100 || lat < -10)) return 'ind';
  return 'pac';
}
