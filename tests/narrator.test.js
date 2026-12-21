import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Narrator, splitSentences, cleanSpeech, speedStep, neuralVoices } from '../site/shared/audio/narrator.js';

const mem = () => { const m = new Map(); return { get: (k, d) => (m.has(k) ? m.get(k) : d), set: (k, v) => m.set(k, v) }; };
const i18n = { lang: 'pt', locale: 'pt-BR' };
const tick = (ms = 0) => new Promise(r => setTimeout(r, ms));

/** Fake Web Speech: records what was spoken and finishes it at once. */
class FakeSynth {
  constructor() { this.said = []; this.speaking = false; }
  getVoices() { return [{ name: 'Maria', lang: 'pt-BR', localService: true }]; }
  speak(u) { this.said.push(u.text); setTimeout(() => u.onend?.(), 1); }
  cancel() {}
}
/** Fake <audio>: "plays" for 5 ms. */
class FakeAudio {
  static played = [];
  play() { FakeAudio.played.push(this.src); setTimeout(() => this.onended?.(), 5); return Promise.resolve(); }
  pause() {}
}
globalThis.SpeechSynthesisUtterance ||= class { constructor(t) { this.text = t; } };
URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};

function fakeFetch({ health = true, fail = false, delay = 0, voices } = {}) {
  const calls = [];
  const fn = async url => {
    calls.push(url);
    if (url.endsWith('health')) { if (!health) throw new Error('down'); return { ok: true, json: async () => ({ ok: true, voices }) }; }
    await tick(delay);
    if (fail) return { ok: false, status: 500 };
    return { ok: true, blob: async () => 'audio' };
  };
  fn.calls = calls;
  return fn;
}

test('narrator: sentences, emoji and speed steps', () => {
  assert.deepEqual(splitSentences('Olá, Rael! Vamos mergulhar?  Pegue a letra B. 🦈'), ['Olá, Rael!', 'Vamos mergulhar?', 'Pegue a letra B.']);
  assert.equal(cleanSpeech('🏆 Muito   bem!'), 'Muito bem!');
  const long = Array.from({ length: 30 }, (_, i) => 'parte ' + i).join(', ') + '.';
  const parts = splitSentences(long, 60);
  assert.ok(parts.length > 2 && parts.every(p => p.length <= 60));
  assert.equal(parts.join(' '), long);
  assert.equal(speedStep(1.03), 1.05);
  assert.equal(speedStep(9), 1.6);
  assert.equal(neuralVoices('pt')[0].id, 'pf_dora');
});

test('narrator: natural voice is the default and plays each sentence from the server', async () => {
  const fetch = fakeFetch(), synth = new FakeSynth();
  const n = new Narrator({ shared: mem(), i18n, synth, fetch, Audio: FakeAudio });
  await n.ready;
  assert.equal(n.chosen().id, 'pf_dora');
  assert.equal(n.voices().at(-1).name, 'Maria');
  let after = false;
  n.say('Olá! Tudo bem?', 0.9);
  n.after(() => (after = true));
  assert.equal(n.speaking, true);
  await tick(40);
  const says = fetch.calls.filter(u => u.includes('say?'));
  assert.equal(says.length, 2);
  assert.match(says[0], /v=pf_dora&s=0\.9&t=Ol%C3%A1!/);
  assert.equal(synth.said.length, 0);
  assert.equal(after, true);
  assert.equal(n.speaking, false);
});

test('narrator: falls back to the browser voice when the server fails, then stops asking it', async () => {
  const fetch = fakeFetch({ fail: true }), synth = new FakeSynth();
  const n = new Narrator({ shared: mem(), i18n, synth, fetch, Audio: FakeAudio });
  await n.ready;
  for (let i = 0; i < 3; i++) { n.say('Frase ' + i + '.'); await tick(10); }
  assert.deepEqual(synth.said, ['Frase 0.', 'Frase 1.', 'Frase 2.']);
  assert.equal(n.neuralOn, false);
  assert.equal(n.chosen().name, 'Maria');
});

test('narrator: no server means browser voice only, and stop() cancels a pending clip', async () => {
  const synth = new FakeSynth();
  const off = new Narrator({ shared: mem(), i18n, synth, fetch: fakeFetch({ health: false }), Audio: FakeAudio });
  await off.ready;
  assert.equal(off.voices().length, 1);
  off.say('Oi');
  assert.deepEqual(synth.said, ['Oi']);

  const slow = fakeFetch({ delay: 30 }), s2 = new FakeSynth();
  const n = new Narrator({ shared: mem(), i18n, synth: s2, fetch: slow, Audio: FakeAudio });
  await n.ready;
  const before = FakeAudio.played.length;
  n.say('Primeira.'); n.stop();
  await tick(60);
  assert.equal(FakeAudio.played.length, before);
  assert.equal(s2.said.length, 0);
});

test('narrator: Microsoft voices appear only when the server offers them, Antonio first', async () => {
  const shared = mem();
  const n = new Narrator({ shared, i18n, synth: new FakeSynth(), fetch: fakeFetch({ voices: ['pf_dora', 'az_antonio', 'az_andrew'] }), Audio: FakeAudio });
  assert.equal(n.voices().some(v => v.id === 'az_antonio'), false);
  await n.ready;
  assert.deepEqual(n.voices().filter(v => v.neural).map(v => v.id), ['az_antonio', 'pf_dora']);
  assert.equal(n.chosen().name, 'Antonio (natural)');
  n.choose('Dora (natural)');
  assert.equal(n.chosen().id, 'pf_dora');
  const plain = new Narrator({ shared: mem(), i18n, synth: new FakeSynth(), fetch: fakeFetch({ voices: ['pf_dora'] }), Audio: FakeAudio });
  await plain.ready;
  assert.equal(plain.chosen().id, 'pf_dora');
});

test('narrator: Edge\'s Antonio natural voice is the default when the browser has it', async () => {
  const synth = new FakeSynth();
  synth.getVoices = () => [{ name: 'Maria', lang: 'pt-BR' }, { name: 'Microsoft Antonio Online (Natural) - Portuguese (Brazil)', lang: 'pt-BR' }];
  const n = new Narrator({ shared: mem(), i18n, synth, fetch: fakeFetch(), Audio: FakeAudio });
  await n.ready;
  assert.match(n.chosen().name, /Antonio Online/);
  assert.equal(n.voices()[1].id, 'pf_dora');
  n.say('Oi');
  assert.deepEqual(synth.said, ['Oi']);
});
