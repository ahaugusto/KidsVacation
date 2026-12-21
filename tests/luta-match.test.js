import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../site/shared/core/events.js';
import { createRng } from '../site/shared/core/random.js';
import { Match, PARTS, TIMES } from '../site/luta/domain/match.js';

function setup({ level = 0, time = 0, chance } = {}) {
  const bus = new EventBus(), events = [];
  bus.on('*', e => events.push(e.type));
  const rng = createRng(1);
  if (chance !== undefined) rng.chance = () => chance;   // force the counterattack coin
  const m = new Match({ bus, rng, config: () => ({ level, time }) });
  const run = s => { for (let t = 0; t < s; t += 0.05) m.update(0.05); };
  return { m, events, run };
}
const wrongOf = m => m.choices.find(v => v !== m.q.ans);

test('ready -> newGame -> intro -> first question', () => {
  const { m, events, run } = setup();
  m.ready(); assert.equal(m.state, 'ready');
  m.newGame(); assert.equal(m.state, 'intro'); assert.equal(m.lives, 3);
  run(TIMES.intro + 0.1);
  assert.equal(m.state, 'play'); assert.ok(m.q); assert.equal(m.choices.length, 2);
  assert.deepEqual(events.slice(0, 4), ['ready', 'score', 'robot', 'question']);
});

test('a right answer breaks one part and scores', () => {
  const { m, run } = setup();
  m.newGame(); run(2);
  assert.equal(m.answer(m.q.ans), 'hit');
  assert.equal(m.score, 1); assert.deepEqual(m.robot.broken, [PARTS[0]]); assert.equal(m.state, 'resolve');
  run(TIMES.hit + 0.1); assert.equal(m.state, 'play');
});

test('breaking every part destroys the robot, gives a heart back and brings the next robot', () => {
  const { m, events, run } = setup({ chance: 0 });
  m.newGame(); run(2);
  m.answer(wrongOf(m)); run(TIMES.hurt + 0.1);        // lose one heart first
  assert.equal(m.lives, 2);
  for (let i = 0; i < PARTS.length; i++) { m.answer(m.q.ans); run(i < PARTS.length - 1 ? TIMES.hit + 0.1 : 0.01); }
  assert.equal(m.state, 'boom');
  run(TIMES.boom + 0.05); assert.equal(m.state, 'destroyed'); assert.equal(m.bots, 1); assert.equal(m.lives, 3);
  run(TIMES.destroyed + 0.05); assert.equal(m.state, 'intro'); assert.equal(m.robot.n, 1); assert.deepEqual(m.robot.broken, []);
  assert.ok(events.includes('destroyed'));
});

test('wrong answer without wind-up: robot attacks, -1 heart', () => {
  const { m, events, run } = setup();
  rngNever(m);
  m.newGame(); run(2);
  assert.equal(m.answer(wrongOf(m)), 'wrong');
  assert.equal(m.lives, 2); assert.equal(m.state, 'resolve'); assert.ok(events.includes('attack'));
});

test('wind-up: the next right answer blocks (no heart lost, no part broken)', () => {
  const { m, events, run } = setup();
  rngAlways(m);
  m.newGame(); run(2);
  m.answer(wrongOf(m)); assert.equal(m.state, 'windup'); assert.equal(m.lives, 3);
  run(TIMES.windup + 0.05); assert.equal(m.state, 'play'); assert.equal(m.defend, true);
  assert.equal(m.answer(m.q.ans), 'block');
  assert.equal(m.lives, 3); assert.deepEqual(m.robot.broken, []); assert.equal(m.defend, false); assert.ok(events.includes('block'));
});

test('wind-up then miss again: the attack lands', () => {
  const { m, run } = setup();
  rngAlways(m);
  m.newGame(); run(2); m.answer(wrongOf(m)); run(TIMES.windup + 0.05);
  m.answer(wrongOf(m)); assert.equal(m.lives, 2); assert.equal(m.state, 'resolve');
});

test('time out counts as a miss; "no rush" never times out', () => {
  const a = setup({ time: 1 }); rngNever(a.m);
  a.m.newGame(); a.run(2); a.run(TIMES.answer[1][0] + 0.2);
  assert.equal(a.m.lives, 2); assert.ok(a.events.includes('tick'));
  const b = setup({ time: 2 }); b.m.newGame(); b.run(2); b.run(60);
  assert.equal(b.m.state, 'play'); assert.equal(b.m.lives, 3); assert.equal(b.m.qtotal, 0);
});

test('three misses end the game, then AGAIN appears', () => {
  const { m, events, run } = setup(); rngNever(m);
  m.newGame(); run(2);
  for (let i = 0; i < 3; i++) { m.answer(wrongOf(m)); run(TIMES.hurt + 0.1); }
  assert.equal(m.state, 'over'); assert.ok(events.includes('over'));
  run(TIMES.again + 0.1); assert.ok(events.includes('again'));
});

test('adventure level grows every 2 robots up to hard', () => {
  const { m } = setup({ level: 3 });
  for (const [bots, lv] of [[0, 0], [1, 0], [2, 1], [4, 2], [9, 2]]) { m.bots = bots; assert.equal(m.level, lv); }
});

test('answers are ignored outside play', () => {
  const { m } = setup();
  m.ready(); assert.equal(m.answer(3), null);
});

function rngAlways(m) { m.rng.chance = () => true; }
function rngNever(m) { m.rng.chance = () => false; }
