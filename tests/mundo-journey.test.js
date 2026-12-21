import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../site/shared/core/events.js';
import { createRng } from '../site/shared/core/random.js';
import { MemoryBackend, Storage } from '../site/shared/core/storage.js';
import { ATLAS } from '../site/mundo/data/atlas.js';
import { COUNTRIES, Q } from '../site/mundo/data/world.js';
import { CountryIndex, buildCountries } from '../site/mundo/domain/geo.js';
import { BASIC_TOPICS, ENTER_DWELL, HINT_AFTER, Journey, RICH_TOPICS } from '../site/mundo/domain/journey.js';

const index = new CountryIndex(buildCountries(COUNTRIES, Q));
function setup() {
  const bus = new EventBus(), log = [];
  for (const e of ['arrive', 'leave', 'enter', 'fact', 'stamp', 'exit', 'mission', 'missionDone', 'missionWrong', 'hint']) bus.on(e, d => log.push([e, d]));
  const store = new Storage('mundo.', new MemoryBackend());
  return { j: new Journey({ bus, rng: createRng(7), store, index }), log, store, names: () => log.map(l => l[0]) };
}
const stand = (j, id, secs) => { const [x, y] = index.get(id).label; j.walk(0.1, x, y, true); for (let t = 0; t < secs; t += 0.1) j.walk(0.1, x, y, false); };

test('atlas: every curated country has all topics in both languages, a clue and a shape', () => {
  for (const [id, c] of Object.entries(ATLAS)) {
    assert.ok(index.get(id), id + ' is on the map');
    assert.deepEqual(c.f.map(f => f[0]), RICH_TOPICS, id);
    for (const f of c.f) { assert.ok(f[1] && f[2].length > 20 && f[3].length > 20, id + ' ' + f[0]); }
    assert.ok(c.clue.pt && c.clue.en && c.hello.w, id);
  }
});

test('standing still on a country goes in; walking resets the wait', () => {
  const { j, names } = setup();
  stand(j, 'BR', ENTER_DWELL * 0.5);
  assert.equal(j.scene, 'map');
  stand(j, 'BR', ENTER_DWELL + 0.2);
  assert.equal(j.scene, 'visit');
  assert.equal(j.visiting.id, 'BR');
  assert.deepEqual(names().filter(n => n !== 'leave'), ['arrive', 'enter']);
});

test('after leaving a country you must move before it opens again', () => {
  const { j } = setup();
  stand(j, 'FR', ENTER_DWELL + 0.2); j.exit();
  const [x, y] = index.get('FR').label;
  for (let t = 0; t < 5; t += 0.1) j.walk(0.1, x, y, false);
  assert.equal(j.scene, 'map');
});

test('opening every fact stamps the passport once, and it is saved', () => {
  const { j, log, store } = setup();
  stand(j, 'JP', ENTER_DWELL + 0.2);
  for (const t of RICH_TOPICS) j.open(t);
  j.open('food');
  assert.equal(log.filter(l => l[0] === 'stamp').length, 1);
  assert.deepEqual(store.get('stamps'), ['JP']);
  assert.equal(log.filter(l => l[0] === 'fact' && l[1].first).length, RICH_TOPICS.length);
});

test('countries without a curated page have the basic topics', () => {
  const { j, log } = setup();
  stand(j, 'PY', ENTER_DWELL + 0.2);
  assert.deepEqual(log.find(l => l[0] === 'enter')[1].topics, BASIC_TOPICS);
  for (const t of BASIC_TOPICS) j.open(t);
  assert.ok(j.stamps.has('PY'));
});

test('missions: wrong country keeps the mission, right country completes it and gives a star', () => {
  const { j, log } = setup();
  j.startQuest(true);
  const target = j.missionTarget;
  assert.ok(ATLAS[target.id]);
  const other = Object.keys(ATLAS).find(id => id !== target.id);
  stand(j, other, ENTER_DWELL + 0.2);
  assert.ok(log.some(l => l[0] === 'missionWrong'));
  j.exit();
  stand(j, target.id, ENTER_DWELL + 0.2);
  assert.equal(j.stars, 1);
  assert.ok(log.some(l => l[0] === 'missionDone'));
  j.exit();
  assert.ok(j.missionTarget && j.missionTarget.id !== target.id, 'a new mission starts');
});

test('missions give a hint after a while', () => {
  const { j, names } = setup();
  j.startQuest(true);
  const [x, y] = index.get('AQ').label;
  for (let t = 0; t <= HINT_AFTER + 1; t += 0.5) j.walk(0.5, x, y, true);
  assert.equal(names().filter(n => n === 'hint').length, 1);
});
