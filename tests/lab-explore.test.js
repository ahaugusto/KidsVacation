import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../site/shared/core/events.js';
import { Dwell } from '../site/shared/core/dwell.js';
import { createRng } from '../site/shared/core/random.js';
import { SCENES, explain } from '../site/lab/content/index.js';
import { DWELL, Exploration, drawCreatures, itemAt } from '../site/lab/domain/explore.js';

function setup({ level = 0, found } = {}) {
  const bus = new EventBus(), events = [];
  bus.on('*', e => events.push(e));
  let lv = level;
  const ex = new Exploration({ bus, rng: createRng(3), scenes: SCENES, level: () => lv, found });
  const hold = (it, s) => { for (let t = 0; t < s; t += 0.05) ex.update(0.05, it ? { u: it.u, v: it.v } : null); };
  return { ex, events, hold, types: () => events.map(e => e.type), setLevel: v => (lv = v) };
}

test('LAB-R01 Dwell fires once after holding still, and again only after leaving', () => {
  const d = new Dwell(1);
  assert.equal(d.update(0.5, 'a'), null); assert.equal(d.progress, 0.5);
  assert.equal(d.update(0.6, 'a'), 'a');
  assert.equal(d.update(2, 'a'), null, 'no repeat while staying');
  d.update(0.1, null);
  d.update(0.5, 'a'); assert.equal(d.update(0.6, 'a'), 'a', 'fires again after leaving');
  assert.equal(d.update(0.5, 'b'), null, 'switching target restarts the count');
});

test('LAB-R02 holding the magnifier over a thing discovers it, with its texts', () => {
  const { ex, hold, events } = setup();
  ex.enter('body');
  assert.equal(ex.layer, 'skin');
  const eyes = ex.here.find(i => i.id === 'eyes');
  hold(eyes, DWELL[0] - 0.2);
  assert.ok(ex.focus > 0.5 && ex.focus < 1, 'focus ring is filling');
  assert.equal(events.filter(e => e.type === 'discover').length, 0);
  hold(eyes, 0.3);
  const d = events.find(e => e.type === 'discover');
  assert.equal(d.payload.item.id, 'eyes'); assert.equal(d.payload.first, true);
  assert.deepEqual(ex.progress('body'), { found: 1, total: ex.itemsOf(ex.sceneById('body')).length });
});

test('LAB-R03 a thing found again is told again but not counted twice', () => {
  const { ex, hold, events } = setup();
  ex.enter('space');
  const sun = ex.here.find(i => i.id === 'sun');
  hold(sun, 1.1); hold(null, 0.1); hold(sun, 1.1);
  const ds = events.filter(e => e.type === 'discover');
  assert.equal(ds.length, 2); assert.equal(ds[1].payload.first, false);
  assert.equal(ex.progress('space').found, 1);
});

test('LAB-R04 the body has four layers; a thing is reachable only in its layer', () => {
  const { ex, events } = setup();
  ex.enter('body');
  const heart = ex.items.find(i => i.id === 'heart');
  assert.equal(itemAt(ex.items, heart.u, heart.v, ex.layer)?.id === 'heart', false, 'heart hidden on the skin layer');
  ex.setLayer('organs');
  assert.equal(events.at(-1).type, 'layer');
  assert.equal(itemAt(ex.items, heart.u, heart.v, ex.layer).id, 'heart');
});

test('LAB-R05 levels add things and longer explanations', () => {
  const count = lv => { const { ex } = setup({ level: lv }); return SCENES.map(s => ex.progress(s.id).total); };
  const [a, b, c] = [count(0), count(1), count(2)];
  for (let i = 0; i < SCENES.length; i++) { assert.ok(a[i] <= b[i] && b[i] <= c[i], SCENES[i].id); }
  assert.ok(a.reduce((x, y) => x + y) < c.reduce((x, y) => x + y));
  const heart = SCENES[0].items.find(i => i.id === 'heart');
  assert.ok(explain(heart, 'pt', 0).length < explain(heart, 'pt', 1).length);
  assert.ok(explain(heart, 'pt', 1).length < explain(heart, 'pt', 2).length);
});

test('LAB-R06 hidden animals: each slot gets a creature of its own zone, never twice; visits differ', () => {
  const animals = SCENES.find(s => s.id === 'animals');
  const zone = Object.fromEntries(animals.pool.map(c => [c.id, c.zone]));
  const seen = new Set();
  for (let seed = 1; seed <= 12; seed++) {
    const got = drawCreatures(animals, 2, createRng(seed));
    assert.equal(new Set(got.map(c => c.id)).size, got.length, 'no repeats');
    for (const c of got) { assert.equal(c.zone, zone[c.id]); seen.add(c.id); }
    assert.equal(got.length, animals.slots.length);
  }
  assert.ok(seen.size > animals.slots.length, 'different visits bring different animals');
  assert.equal(drawCreatures(animals, 0, createRng(1)).length, animals.slots.filter(s => !s.min).length);
});

test('LAB-R07 finishing a place gives its medal once; progress survives a reload', () => {
  const { ex, types } = setup();
  ex.enter('physics');
  for (const it of ex.here) ex.tap(it.u, it.v);
  assert.ok(ex.isComplete('physics'));
  assert.equal(types().filter(t => t === 'complete').length, 1);
  ex.tap(ex.here[0].u, ex.here[0].v);
  assert.equal(types().filter(t => t === 'complete').length, 1, 'no second medal');
  const again = setup({ found: ex.save() });
  assert.ok(again.ex.isComplete('physics'));
});

test('LAB-R08 every place complete -> "all" once', () => {
  const { ex, types } = setup();
  for (const s of SCENES) {
    if (s.pool) { for (const c of s.pool) ex.found.animals.add(c.id); continue; }
    ex.enter(s.id);
    for (const l of s.layers || [{ id: null }]) { if (l.id) ex.setLayer(l.id); for (const it of ex.here) ex.tap(it.u, it.v); }
  }
  assert.ok(ex.allComplete());
  assert.equal(types().filter(t => t === 'all').length, 1);
});

test('LAB-R09 content: every thing has Portuguese and English texts, ids are unique, positions fit the box', () => {
  for (const s of SCENES) {
    const items = s.pool ? s.pool : s.build ? s.build(2) : s.items;
    assert.equal(new Set(items.map(i => i.id)).size, items.length, s.id + ' ids unique');
    for (const it of items) {
      for (const lang of ['pt', 'en']) { assert.ok(it[lang]?.n && it[lang]?.s, `${s.id}/${it.id} ${lang}`); for (const k of ['m', 'd', 'tag']) assert.equal(!!it.pt[k], !!it.en[k], `${s.id}/${it.id} ${k} in both languages`); }
      if (!s.pool) { assert.ok(it.u > 0 && it.u < 1 && it.v > 0 && it.v < 1, `${s.id}/${it.id} inside`); }
      assert.ok(it.icon, `${s.id}/${it.id} icon`);
    }
  }
});

test('LAB-R10 two things of the same layer are never closer than the smaller reach (the nearest wins)', () => {
  for (const s of SCENES) {
    if (s.pool) continue;
    const items = s.build ? s.build(2) : s.items;
    for (const a of items) for (const b of items) {
      if (a === b || (a.layer && a.layer !== b.layer)) continue;
      const d = Math.hypot((a.u - b.u) * 16 / 9, a.v - b.v);
      assert.ok(d > Math.min(a.r || 0.04, b.r || 0.04) * 16 / 9 * 0.9, `${s.id}: ${a.id} too close to ${b.id}`);
    }
  }
});
