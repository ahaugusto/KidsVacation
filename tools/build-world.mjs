// Builds site/mundo/data/world.js from two npm data packages (run once, output is committed):
//   world-atlas@2 (Natural Earth 1:50m shapes, public domain / ISC)
//   world-countries@5 (names, capitals, languages, regions; ODbL 1.0)
// Usage: node tools/build-world.mjs <countries-50m.json> <countries.json> <out.js>
// Shapes are decoded from TopoJSON, simplified (Douglas-Peucker), tiny islands dropped,
// and stored as flat integer arrays of [lon*10, lat*10] pairs to keep the file small.
import { readFileSync, writeFileSync } from 'node:fs';

const [topoPath, infoPath, out] = process.argv.slice(2);
const topo = JSON.parse(readFileSync(topoPath, 'utf8'));
const info = JSON.parse(readFileSync(infoPath, 'utf8'));
const Q = 10, TOL = 0.1, MIN_AREA = 1.2; // degrees, square degrees

// ---- TopoJSON arcs -> absolute lon/lat ----
const { scale: [sx, sy], translate: [tx, ty] } = topo.transform;
const arcs = topo.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => [(x += dx) * sx + tx, (y += dy) * sy + ty]); });
const arc = i => (i >= 0 ? arcs[i] : arcs[~i].slice().reverse());
const ring = ids => unwrap(ids.flatMap((i, k) => (k ? arc(i).slice(1) : arc(i))));
// A few rings (eastern Russia, Fiji) cross the 180° meridian; the map is cut there, so the
// points on the far side are pinned to the edge instead of drawing a line across the world.
function unwrap(r) {
  if (!r.some((p, i) => i && Math.abs(p[0] - r[i - 1][0]) > 180)) return r;
  if (r.some(p => p[1] < -85)) return r; // Antarctica wraps the whole bottom edge: that is right
  const side = Math.sign(r.reduce((s, p) => s + Math.sign(p[0]), 0)) || 1;
  return r.map(([x, y]) => [Math.sign(x) === side ? x : side * 180, y]);
}

// Outer ring of each polygon. Antarctica is stored the spherical way: its "outer" ring is a line
// at the pole and the coast is a hole. On a flat map the coast is closed along the bottom edge instead.
function polar(p) {
  const outer = ring(p[0]);
  if (!outer.every(q => q[1] < -89) || p.length < 2) return [outer];
  return p.slice(1).map(ids => {
    const r = ids.flatMap((i, k) => (k ? arc(i).slice(1) : arc(i)));
    const k = r.findIndex((q, i) => i && Math.abs(q[0] - r[i - 1][0]) > 180);
    const line = k > 0 ? [...r.slice(k), ...r.slice(1, k)] : r;
    const a = line[0][0], b = line[line.length - 1][0];
    return [...line, [b, -90], [a, -90]];
  });
}

// ---- geometry helpers ----
const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return Math.abs(s / 2); };
function dp(pts, tol) {
  if (pts.length < 4) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], L = Math.hypot(bx - ax, by - ay) || 1e-9;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((bx - ax) * (ay - pts[i][1]) - (ax - pts[i][0]) * (by - ay)) / L; if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// ---- continents ----
function continent(c) {
  if (!c) return 'oc';
  if (c.region === 'Antarctic') return 'an';
  if (c.region === 'Americas') return c.subregion === 'South America' ? 'sa' : 'na';
  return { Europe: 'eu', Africa: 'af', Asia: 'as', Oceania: 'oc' }[c.region] || 'oc';
}
const byN3 = new Map(info.map(c => [c.ccn3, c]));
const byName = new Map(info.map(c => [c.name.common, c]));
const ALIAS = { 'N. Cyprus': 'Cyprus', Somaliland: 'Somalia' }; // de jure parts: merged into the country

// countries that share a border share an arc
const arcOwners = new Map();
const flatArcs = g => (g.type === 'Polygon' ? g.arcs.flat() : g.type === 'MultiPolygon' ? g.arcs.flat(2) : []);
const codeOf = g => (byN3.get(g.id) || byName.get(ALIAS[g.properties.name] ?? g.properties.name))?.cca2;
for (const g of topo.objects.countries.geometries) {
  const code = codeOf(g); if (!code) continue;
  for (const i of flatArcs(g)) { const k = i < 0 ? ~i : i; if (!arcOwners.has(k)) arcOwners.set(k, new Set()); arcOwners.get(k).add(code); }
}
const neighbours = code => { const out = new Set(); for (const set of arcOwners.values()) if (set.has(code)) for (const c of set) if (c !== code) out.add(c); return [...out].sort(); };

const list = [], seen = new Map();
for (const g of topo.objects.countries.geometries) {
  const c = byN3.get(g.id) || byName.get(ALIAS[g.properties.name] ?? g.properties.name);
  if (!c) { console.warn('skip (no data):', g.properties.name); continue; }
  const polys = g.type === 'Polygon' ? [g.arcs] : g.type === 'MultiPolygon' ? g.arcs : [];
  let outer = polys.flatMap(polar).map(r => ({ r, a: area(r) }));          // outer rings only (holes are rare at this scale)
  const big = outer.filter(o => o.a >= MIN_AREA);
  outer = big.length ? big : outer.sort((a, b) => b.a - a.a).slice(0, 1);       // tiny countries keep their largest island
  const rings = outer.map(o => {
    // a closed ring starts and ends on the same point, so simplify its two halves separately
    const tol = o.a < 4 ? TOL / 3 : TOL, h = o.r.length >> 1;
    let r = [...dp(o.r.slice(0, h + 1), tol).slice(0, -1), ...dp(o.r.slice(h), tol)];
    if (r.length < 4) r = o.r;
    return r.flatMap(([x, y]) => [Math.round(x * Q), Math.round(y * Q)]);
  });
  const total = outer.reduce((s, o) => s + o.a, 0);
  const prev = seen.get(c.cca2);
  if (prev) { prev.rings.push(...rings); prev.a = Math.round((prev.a + total) * 10) / 10; continue; }
  const rec = {
    id: c.cca2, flag: c.flag, en: c.name.common, cap: (c.capital || [])[0] || '', cont: continent(c),
    langs: Object.keys(c.languages || {}), ll: [Math.round(c.latlng[1] * 10) / 10, Math.round(c.latlng[0] * 10) / 10],
    a: Math.round(total * 10) / 10, nb: neighbours(c.cca2), rings
  };
  seen.set(c.cca2, rec); list.push(rec);
}
list.sort((a, b) => b.a - a.a); // big countries first: small ones drawn on top
const header = `// GENERATED by tools/build-world.mjs: do not edit by hand.
// Country shapes: Natural Earth 1:50m via world-atlas (public domain).
// Names, capitals, languages, regions: world-countries by Mohammed Le Doze, ODbL 1.0
// (https://github.com/mledoze/countries). This derived data stays under the ODbL.
// nb: neighbouring countries (shared border). rings: flat [lon*${Q}, lat*${Q}, ...] integer pairs; ll: [lon, lat] label point.
`;
writeFileSync(out, header + `export const Q = ${Q};\nexport const COUNTRIES = ${JSON.stringify(list)};\n`);
console.log(list.length, 'countries', (readFileSync(out).length / 1024).toFixed(0), 'KB');
