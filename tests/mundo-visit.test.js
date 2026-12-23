import { test } from 'node:test';
import assert from 'node:assert/strict';

// VisitView builds a Path2D for drawing; node has none, and these tests never draw.
globalThis.Path2D ??= class { moveTo() {} lineTo() {} closePath() {} };
const { VisitView, OPEN_DWELL } = await import('../site/mundo/presentation/visit-view.js');

const country = { main: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), rings: [new Float32Array([0, 0, 1, 0, 1, 1, 0, 1])] };
function view() { const v = new VisitView(country, ['lang', 'food']); v.layout(1280, 720); return v; }
const run = (v, pts, secs) => { const fired = []; for (let t = 0; t < secs; t += 0.05) { const b = v.update(0.05, pts); if (b) fired.push(b.topic); } return fired; };

test('a cursor resting on a bubble opens it once, not again and again', () => {
  const v = view(), b = v.bubbles[0];
  assert.deepEqual(run(v, [{ x: b.x, y: b.y }], OPEN_DWELL * 10), ['lang']);
});

test('leaving the bubble and coming back opens it again', () => {
  const v = view(), b = v.bubbles[0], on = [{ x: b.x, y: b.y }];
  run(v, on, OPEN_DWELL + 0.2);
  run(v, [], 0.3);
  assert.deepEqual(run(v, on, OPEN_DWELL + 0.2), ['lang']);
});
