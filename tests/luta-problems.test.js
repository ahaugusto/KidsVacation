import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../site/shared/core/random.js';
import { makeChoices, makeProblem, OPS } from '../site/luta/domain/problems.js';

const rng = createRng(42);
const evalP = p => (p.op === OPS.plus ? p.a + p.b : p.op === OPS.minus ? p.a - p.b : p.a * p.b);

test('level 0: sums with answers from 2 to 10', () => {
  for (let i = 0; i < 500; i++) {
    const p = makeProblem(0, rng);
    assert.equal(p.op, OPS.plus); assert.equal(evalP(p), p.ans);
    assert.ok(p.ans >= 2 && p.ans <= 10 && p.a >= 0 && p.b >= 0);
  }
});

test('level 1: plus and minus up to 20, never negative', () => {
  const ops = new Set();
  for (let i = 0; i < 500; i++) {
    const p = makeProblem(1, rng); ops.add(p.op);
    assert.equal(evalP(p), p.ans); assert.ok(p.ans >= 0 && p.ans <= 20 && p.a <= 20);
  }
  assert.deepEqual([...ops].sort(), [OPS.plus, OPS.minus].sort());
});

test('level 2: times tables 2-10 and +/- up to 50', () => {
  for (let i = 0; i < 500; i++) {
    const p = makeProblem(2, rng);
    assert.equal(evalP(p), p.ans); assert.ok(p.ans >= 0 && p.ans <= 100);
    if (p.op === OPS.times) assert.ok(p.a >= 2 && p.a <= 10 && p.b >= 2 && p.b <= 10);
    else assert.ok(p.ans <= 50);
  }
});

test('choices: n distinct, non-negative, contain the answer', () => {
  for (const lv of [0, 1, 2]) for (let i = 0; i < 300; i++) {
    const p = makeProblem(lv, rng), c = makeChoices(p, lv + 2, rng);
    assert.equal(c.length, lv + 2); assert.equal(new Set(c).size, c.length);
    assert.ok(c.includes(p.ans)); assert.ok(c.every(v => v >= 0));
  }
});

test('the same seed gives the same game (reproducible bugs)', () => {
  const a = createRng(7), b = createRng(7);
  assert.deepEqual(makeProblem(2, a), makeProblem(2, b));
});
