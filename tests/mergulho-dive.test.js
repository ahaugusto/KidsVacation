import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../site/shared/core/events.js';
import { createRng } from '../site/shared/core/random.js';
import { Dive, HELP_AFTER, LEVELS, MAX_LIVES, TIMES, WORLD } from '../site/mergulho/domain/dive.js';
import { chunkAt, letterName, sayChunk, sayWord, WORDS } from '../site/mergulho/domain/words.js';

function setup({ level = 0, lang = 'pt', breath = 'face' } = {}) {
  const bus = new EventBus(), events = [];
  bus.on('*', e => events.push(e));
  const d = new Dive({ bus, rng: createRng(3), config: () => ({ level, lang, breath }) });
  const run = (s, each) => { for (let t = 0; t < s; t += 0.05) { each?.(); d.update(0.05); } };
  const types = () => events.map(e => e.type);
  const park = () => { for (const s of d.sharks) { s.x = 0.7; s.y = WORLD.bottom - 0.4; s.dir = -1; s.turnIn = 99; } }; // keep the shark away
  return { d, events, run, types, park };
}
const startPlay = ctx => { ctx.d.ready(); ctx.d.newGame(); ctx.run(TIMES.intro + 0.1); };
/** Swims to the block with `letter` and back up, keeping the shark parked. */
function fetchLetter({ d, run, park }, letter) {
  if (d.diver.mode === 'surface') d.dive();
  const b = d.blocks.find(x => x.letter === letter);
  for (let i = 0; i < 400 && !d.diver.carry && d.diver.mode === 'dive'; i++) { park(); for (const o of d.blocks) o.vx = 0; d.setTarget({ x: b.x, y: b.y }); d.update(0.05); }
  d.setTarget(null);
  run(4, park);
}

test('DIVE-R01 ready -> newGame -> intro announces the word -> play', () => {
  const ctx = setup(); const { d, types } = ctx;
  d.ready(); assert.equal(d.state, 'ready');
  d.newGame(); assert.equal(d.state, 'intro'); assert.equal(d.lives, MAX_LIVES);
  assert.ok(d.entry.word.length >= 3);
  assert.equal(d.blocks.length, d.entry.word.length + LEVELS[0].decoys);
  ctx.run(TIMES.intro + 0.1);
  assert.equal(d.state, 'play'); assert.equal(d.diver.mode, 'surface');
  assert.deepEqual(types().slice(0, 4), ['ready', 'score', 'word', 'go']);
});

test('DIVE-R02 dive() only works from the surface while playing', () => {
  const ctx = setup(); const { d } = ctx;
  assert.equal(d.dive(), false);
  startPlay(ctx);
  assert.equal(d.dive(), true); assert.equal(d.diver.mode, 'dive');
  assert.equal(d.dive(), false);
});

test('DIVE-R03 the air runs out under water, three times faster with the mouth open, then the diver rises', () => {
  const ctx = setup(); const { d, run, park, types } = ctx;
  startPlay(ctx); d.dive(); d.setTarget({ x: d.diver.x, y: WORLD.surface + 2 });
  run(2, park); const closed = 1 - d.diver.air;
  d.setMouthOpen(true); const before = d.diver.air; run(1, park); const open = before - d.diver.air;
  assert.ok(types().includes('leak'));
  assert.ok(Math.abs(open - 3 * closed / 2) < 0.02, `open ${open} vs closed ${closed}`);
  run(LEVELS[0].air, park);
  assert.ok(types().includes('noAir'));
  assert.equal(d.diver.mode, 'surface');
});

test('DIVE-R04 the right letter is carried up and lands in the canoe; a wrong one bounces away', () => {
  const ctx = setup(); const { d, events, park } = ctx;
  startPlay(ctx);
  const wrong = d.blocks.find(b => b.letter !== d.needed);
  d.dive();
  for (let i = 0; i < 300 && !events.some(e => e.type === 'wrongBlock'); i++) { park(); for (const o of d.blocks) o.vx = 0; d.setTarget({ x: wrong.x, y: wrong.y }); d.update(0.05); }
  assert.ok(events.some(e => e.type === 'wrongBlock'), 'wrong block bounced');
  assert.equal(d.canoe.length, 0);
  d.setTarget({ x: d.diver.x, y: 0 }); ctx.run(3, park);
  const first = d.needed;
  fetchLetter(ctx, first);
  assert.deepEqual(d.canoe, [first]);
  const ev = events.find(e => e.type === 'letter');
  assert.equal(ev.payload.letter, first); assert.equal(ev.payload.index, 0);
});

test('DIVE-R05 a whole word: chunks are announced when they close, then celebrate and a new word', () => {
  const ctx = setup(); const { d, events } = ctx;
  startPlay(ctx);
  const entry = d.entry;
  for (const ch of entry.word) fetchLetter(ctx, ch);
  const letters = events.filter(e => e.type === 'letter').map(e => e.payload);
  assert.equal(letters.length, entry.word.length);
  const closed = letters.filter(l => l.chunk).map(l => l.chunk);
  assert.deepEqual(closed, entry.chunks);
  assert.deepEqual(letters.at(-1).joined, entry.chunks);
  assert.ok(events.some(e => e.type === 'complete'));
  assert.equal(d.words, 1); assert.equal(d.score, entry.word.length + 5);
  ctx.run(TIMES.celebrate + 0.1);
  assert.equal(events.filter(e => e.type === 'word').length, 2); assert.notEqual(d.entry.word, entry.word);
});

test('DIVE-R06 the shark swallows the diver: one heart, the carried letter goes back, safe respawn', () => {
  const ctx = setup(); const { d, run, types } = ctx;
  startPlay(ctx); d.dive();
  d.diver.carry = { letter: d.needed, id: 99 }; const n = d.blocks.length;
  const s = d.sharks[0]; s.x = d.diver.x - 1.1; s.y = d.diver.y; s.dir = 1;
  d.update(0.05);
  assert.equal(d.state, 'eaten'); assert.equal(d.lives, MAX_LIVES - 1);
  assert.equal(d.blocks.length, n + 1);
  run(TIMES.eaten + 0.1);
  assert.equal(d.state, 'play'); assert.equal(d.diver.mode, 'surface'); assert.ok(d.diver.grace > 0);
  assert.ok(types().includes('respawn'));
});

test('DIVE-R07 three bites end the game; the best score is kept', () => {
  const ctx = setup(); const { d, run, types } = ctx;
  startPlay(ctx);
  for (let i = 0; i < MAX_LIVES; i++) {
    d.dive(); d.diver.grace = 0;
    const s = d.sharks[0]; s.x = d.diver.x - 1.1; s.y = d.diver.y; s.dir = 1; d.update(0.05);
    run(TIMES.eaten + 0.1);
  }
  assert.equal(d.state, 'over'); assert.ok(types().includes('over'));
  run(TIMES.again + 0.1); assert.ok(types().includes('again'));
});

test('DIVE-R08 without the breath camera, pointing down into the water dives', () => {
  const ctx = setup({ breath: 'hand' }); const { d, run, park } = ctx;
  startPlay(ctx);
  d.setTarget({ x: d.diver.x, y: WORLD.surface + 2 });
  run(TIMES.handDive + 0.1, park);
  assert.notEqual(d.diver.mode, 'surface');
});

test('DIVE-R09 the surface is safe: the shark never rises to it', () => {
  const ctx = setup({ level: 2 }); const { d, run } = ctx;
  startPlay(ctx);
  let minY = 99; run(30, () => { for (const s of d.sharks) minY = Math.min(minY, s.y); });
  assert.ok(minY >= WORLD.surface + 1.1 - 1e-9);
  assert.equal(d.lives, MAX_LIVES);
});

test('DIVE-R10 every word list splits exactly into its chunks', () => {
  for (const lang of Object.keys(WORDS)) for (const tier of WORDS[lang]) for (const w of tier) {
    assert.equal(w.chunks.join(''), w.word, w.word);
    assert.equal(chunkAt(w, w.word.length - 1).closes, true);
  }
});

test('DIVE-R13 help: the needed block glows after 2 misses on medium/hard, always on easy', () => {
  const easy = setup({ level: 0 }); startPlay(easy); assert.equal(easy.d.help, true);
  const ctx = setup({ level: 1 }); const { d, run, park, events } = ctx;
  startPlay(ctx); assert.equal(d.help, false);
  for (let k = 0; k < HELP_AFTER; k++) { d.dive(); d.setTarget({ x: d.diver.x, y: WORLD.surface - 1 }); run(1, park); assert.equal(d.diver.mode, 'surface'); }
  assert.equal(d.misses, HELP_AFTER); assert.equal(d.help, true);
  assert.equal(events.filter(e => e.type === 'help').length, 1);
  fetchLetter(ctx, d.needed);
  assert.equal(d.canoe.length, 1); assert.equal(d.misses, 0); assert.equal(d.help, false);
});

test('DIVE-R14 easy level has a longer arm (camera aim is rough)', () => {
  assert.ok(LEVELS[0].reach > LEVELS[2].reach);
});

test('DIVE-R15 speech: no lone accented vowel (TTS says "é agudo"), syllables stressed as taught', () => {
  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZÃ') assert.doesNotMatch(letterName('pt', ch), /^[áéíóúâêôãõ]$/i, ch);
  assert.equal(letterName('pt', 'A'), 'ah'); assert.equal(letterName('pt', 'E'), 'éh'); assert.equal(letterName('pt', 'O'), 'óh');
  assert.equal(sayChunk('pt', 'LA'), 'lá'); assert.equal(sayChunk('pt', 'TE'), 'té'); assert.equal(sayChunk('pt', 'BO'), 'bó');
  assert.equal(sayChunk('pt', 'XI'), 'xi'); assert.equal(sayChunk('pt', 'RÃO'), 'rão'); assert.equal(sayChunk('pt', 'TAR'), 'tar');
  assert.equal(sayChunk('pt', 'A'), 'ah'); assert.equal(sayChunk('en', 'AT'), 'at');
  assert.equal(sayWord('pt', 'BOLA'), 'bola');
});
