import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palmPointers, wristPointers } from '../site/shared/input/mappers.js';

// a pose with shoulders at x .4/.6 (image), y .4; 33 landmarks
function pose(wrists) {
  const lm = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 1 }));
  lm[11] = { x: 0.6, y: 0.4, visibility: 1 }; lm[12] = { x: 0.4, y: 0.4, visibility: 1 };
  Object.assign(lm, wrists); return lm;
}

test('body: wrist at the shoulder centre maps to the middle of the screen', () => {
  const [p] = wristPointers(pose({ 15: { x: 0.5, y: 0.4, visibility: 1 }, 16: { x: 0, y: 0, visibility: 0 } }), 640, 480);
  assert.equal(p.id, 'L'); assert.ok(Math.abs(p.x - 0.5) < 1e-9); assert.ok(Math.abs(p.y - 0.55) < 1e-9);
});

test('body: the image is mirrored (image-left wrist goes to screen-right); inv undoes it', () => {
  const lm = pose({ 15: { x: 0.3, y: 0.4, visibility: 1 }, 16: { x: 0.3, y: 0.4, visibility: 0.1 } });
  assert.ok(wristPointers(lm, 640, 480)[0].x > 0.5);
  assert.ok(wristPointers(lm, 640, 480, { inv: true })[0].x < 0.5);
});

test('body: hidden wrists are skipped; output is clamped', () => {
  const lm = pose({ 15: { x: -5, y: 9, visibility: 1 }, 16: { x: 0.5, y: 0.5, visibility: 0.2 } });
  const out = wristPointers(lm, 640, 480);
  assert.equal(out.length, 1); assert.ok(out[0].x >= 0 && out[0].x <= 1 && out[0].y <= 1.1);
});

test('hands: palm centre, handedness swapped for the mirror', () => {
  const hand = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5 }));
  const [p] = palmPointers({ landmarks: [hand], handedness: [[{ categoryName: 'Left' }]] });
  assert.equal(p.id, 'R'); assert.ok(Math.abs(p.x - 0.5) < 1e-9);
});
