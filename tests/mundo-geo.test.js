import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES, Q } from '../site/mundo/data/world.js';
import { CountryIndex, MAP, buildCountries, clampToMap, countryAt, edgeX, oceanAt, project, unproject } from '../site/mundo/domain/geo.js';

const countries = buildCountries(COUNTRIES, Q);
const index = new CountryIndex(countries);
const at = (lon, lat) => index.at(...project(lon, lat))?.id ?? null;

test('projection: round trip and orientation', () => {
  for (const [lon, lat] of [[0, 0], [-47.9, -15.8], [139.7, 35.7], [-170, -80], [179, 70]]) {
    const [x, y] = project(lon, lat), [lo, la] = unproject(x, y);
    assert.ok(Math.abs(lo - lon) < 1e-6 && Math.abs(la - lat) < 1e-6);
  }
  assert.ok(project(0, 60)[1] < project(0, -60)[1], 'north is up (smaller y)');
  assert.ok(project(-40, 0)[0] < project(40, 0)[0], 'west is left');
});

test('countries under famous cities', () => {
  assert.equal(at(-47.9, -15.8), 'BR');   // Brasília
  assert.equal(at(2.35, 48.86), 'FR');    // Paris
  assert.equal(at(139.7, 35.7), 'JP');    // Tokyo
  assert.equal(at(31.2, 30.0), 'EG');     // Cairo
  assert.equal(at(-99.1, 19.4), 'MX');    // Mexico City
  assert.equal(at(133, -25), 'AU');       // the Australian Outback
  assert.equal(at(-30, 0), null);         // middle of the Atlantic
});

test('the grid index answers like the plain search', () => {
  for (let i = 0; i < 400; i++) {
    const y = MAP.minY + (MAP.maxY - MAP.minY) * ((i * 37) % 400) / 400, x = edgeX(y) * (((i * 53) % 200) / 100 - 1);
    assert.equal(index.at(x, y), countryAt(countries, x, y));
  }
});

test('every country has a label point inside its main land and a flag', () => {
  for (const c of countries) { assert.ok(c.flag, c.id); assert.ok(Number.isFinite(c.label[0]) && Number.isFinite(c.label[1]), c.id); }
  for (const id of ['BR', 'RU', 'US', 'FR', 'JP', 'AQ']) assert.equal(index.at(...index.get(id).label)?.id, id);
});

test('neighbours come from shared borders', () => {
  assert.ok(index.get('BR').nb.includes('AR'));
  assert.ok(index.get('PT').nb.includes('ES'));
  assert.deepEqual(index.get('IS').nb, []);
});

test('the explorer cannot leave the map outline', () => {
  const [x, y] = clampToMap(10, -10);
  assert.ok(y >= MAP.minY && Math.abs(x) <= edgeX(y));
});

test('oceans by position', () => {
  assert.equal(oceanAt(...project(-30, 0)), 'atl');
  assert.equal(oceanAt(...project(-150, 0)), 'pac');
  assert.equal(oceanAt(...project(75, -20)), 'ind');
  assert.equal(oceanAt(...project(0, 85)), 'arc');
});
