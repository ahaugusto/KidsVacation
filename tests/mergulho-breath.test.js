import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BREATH, BreathSensor } from '../site/mergulho/domain/breath.js';
import { faceSample } from '../site/shared/input/mappers.js';

const feed = (s, secs, sample) => { const out = []; for (let t = 0; t < secs; t += 0.05) { const r = s.update(0.05, sample); if (r) out.push(r); } return out; };
const OPEN = { jaw: 0.6, puff: 0 }, CLOSED = { jaw: 0.02, puff: 0 };

test('BREATH-R01 a deep breath (mouth wide open) then a closed mouth = dive', () => {
  const s = new BreathSensor();
  assert.deepEqual(feed(s, BREATH.fillSeconds + 0.1, OPEN), []);
  assert.ok(s.inhale >= BREATH.full);
  assert.deepEqual(feed(s, 0.4, CLOSED), ['dive']);
  assert.equal(s.inhale, 0);
});

test('BREATH-R02 a quick gasp is not enough and slowly empties', () => {
  const s = new BreathSensor();
  feed(s, 0.3, OPEN);
  assert.deepEqual(feed(s, 1, CLOSED), []);
  assert.ok(s.inhale < 0.1);
});

test('BREATH-R03 an open mouth for a moment is a leak; puffed cheeks count as closed', () => {
  const s = new BreathSensor();
  feed(s, 0.1, OPEN); assert.equal(s.leaking, false);
  feed(s, 0.3, OPEN); assert.equal(s.leaking, true);
  feed(s, 0.1, { jaw: 0.25, puff: 0.7 }); assert.equal(s.leaking, false); assert.equal(s.open, false);
});

test('BREATH-R04 no face: nothing happens and the breath fades', () => {
  const s = new BreathSensor();
  feed(s, 1, OPEN);
  assert.deepEqual(feed(s, 3, null), []);
  assert.equal(s.seen, false); assert.equal(s.inhale, 0);
});

test('PLAT-R14 faceSample reads jawOpen / cheekPuff blendshapes', () => {
  assert.equal(faceSample({ faceLandmarks: [] }), null);
  const lm = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
  const f = faceSample({ faceLandmarks: [lm], faceBlendshapes: [{ categories: [{ categoryName: 'jawOpen', score: 0.7 }, { categoryName: 'cheekPuff', score: 0.2 }] }] });
  assert.equal(f.jaw, 0.7); assert.equal(f.puff, 0.2); assert.equal(f.mouth.length, 12);
});
