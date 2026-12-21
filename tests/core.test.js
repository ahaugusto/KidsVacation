import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventBus } from '../site/shared/core/events.js';
import { StateMachine } from '../site/shared/core/state-machine.js';
import { Settings } from '../site/shared/core/settings.js';
import { MemoryBackend, Storage, sharedStorage } from '../site/shared/core/storage.js';
import { I18n, resolveLang, withName } from '../site/shared/core/i18n.js';
import { rankVoices } from '../site/shared/audio/narrator.js';
import { PointerSet } from '../site/shared/input/pointers.js';

test('event bus: on, once, off, wildcard', () => {
  const bus = new EventBus(), got = [];
  const off = bus.on('a', v => got.push('a' + v)); bus.once('a', v => got.push('once' + v)); bus.on('*', e => got.push('*' + e.type));
  bus.emit('a', 1); off(); bus.emit('a', 2);
  assert.deepEqual(got, ['a1', 'once1', '*a', '*a']);
});

test('state machine: timed states call done once', () => {
  let done = 0; const fsm = new StateMachine({ idle: {}, wait: { duration: 1, done: () => { done++; fsm.go('idle'); } } }, 'idle');
  fsm.go('wait'); for (let i = 0; i < 30; i++) fsm.update(0.05);
  assert.equal(done, 1); assert.equal(fsm.name, 'idle');
  assert.throws(() => fsm.go('nope'));
});

test('settings: defaults, persistence in the right namespace, change events', () => {
  const backend = new MemoryBackend(), seen = [];
  const make = () => new Settings({ level: { def: 0 }, music: { def: 0.5, shared: true } }, { own: new Storage('luta.', backend), shared: sharedStorage(backend) });
  const s = make(); s.onChange('level', v => seen.push(v));
  assert.equal(s.get('level'), 0); s.set('level', 2); s.set('music', 0.1);
  assert.equal(backend.getItem('luta.level'), '2'); assert.equal(backend.getItem('jogos.music'), '0.1');
  assert.deepEqual(seen, [2]); assert.equal(make().get('level'), 2);
  assert.throws(() => s.set('unknown', 1));
});

test('language: ?lang wins, then saved, then pt; t() supports functions and fallback', () => {
  const shared = sharedStorage(new MemoryBackend());
  assert.equal(resolveLang('', shared), 'pt');
  shared.set('lang', 'en'); assert.equal(resolveLang('', shared), 'en');
  assert.equal(resolveLang('?lang=pt', shared), 'pt'); assert.equal(shared.get('lang'), 'pt');
  const i = new I18n({ pt: { hi: n => 'oi ' + n, only: 'só pt' }, en: { hi: n => 'hi ' + n } }, 'en');
  assert.equal(i.t('hi', 'Bia'), 'hi Bia'); assert.equal(i.t('only'), 'só pt'); assert.equal(i.t('missing'), 'missing');
});

test('voices: natural voices from the home country first', () => {
  const v = [{ name: 'Basic', lang: 'pt-PT', localService: true }, { name: 'Google português do Brasil', lang: 'pt-BR' }, { name: 'Maria', lang: 'pt-BR', localService: true }, { name: 'Sam', lang: 'en-US' }];
  assert.deepEqual(rankVoices(v, 'pt').map(x => x.name), ['Google português do Brasil', 'Maria', 'Basic']);
});

test('pointers: smoothing follows the target and stale pointers disappear', () => {
  let now = 0; const ps = new PointerSet({ now: () => now });
  ps.see('L', 0, 0); ps.see('L', 100, 0);
  for (let i = 0; i < 20; i++) { now += 16; ps.see('L', 100, 0); ps.update(0.016); }
  assert.ok(ps.get('L').sx > 95);
  now += 1000; ps.update(0.016); assert.equal(ps.get('L'), undefined);
});

test('player name: fills {name} or drops it with its comma (strings and lists)', () => {
  assert.equal(withName('Boa, {name}!', 'Bia'), 'Boa, Bia!');
  assert.equal(withName('Boa, {name}!', ''), 'Boa!');
  assert.equal(withName('Oi, {name}! Vamos?', ''), 'Oi! Vamos?');
  assert.deepEqual(withName(['Isso!', 'Way to go, {name}!'], ''), ['Isso!', 'Way to go!']);
  let name = ''; const i = new I18n({ pt: { hi: 'Oi, {name}!', praise: ['Boa, {name}!'] } }, 'pt', () => name);
  assert.equal(i.t('hi'), 'Oi!'); name = 'Leo'; assert.equal(i.t('hi'), 'Oi, Leo!'); assert.deepEqual(i.t('praise'), ['Boa, Leo!']);
});

test('I18n.html escapes the player name but keeps the translation markup', async () => {
  const { I18n, escapeHtml } = await import('../site/shared/core/i18n.js');
  const i = new I18n({ pt: { hi: 'Oi, <b>{name}</b>!' } }, 'pt', () => '<img src=x onerror=alert(1)>');
  assert.equal(i.html('hi'), 'Oi, <b>&lt;img src=x onerror=alert(1)&gt;</b>!');
  assert.equal(escapeHtml(`a&"'`), 'a&amp;&quot;&#39;');
});
