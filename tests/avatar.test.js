// Player character (spec: specs/avatar/spec.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { MemoryBackend } from '../site/shared/core/storage.js';
import { normalizeAvatar, randomAvatar, presetFor, skinColor, DEFAULT_AVATAR, OPTIONS } from '../site/shared/avatar/model.js';
import { loadPlayer, savePlayer, listProfiles, switchProfile, deleteProfile, spokenName, pronounce } from '../site/shared/avatar/profile.js';

test('AV-R01 anything stored becomes a valid avatar', () => {
  assert.deepEqual(normalizeAvatar(null), { ...DEFAULT_AVATAR });
  const a = normalizeAvatar({ body: 'dragon', skin: 'red', hair: 'afro', glasses: 'yes', mobility: 'wheelchair', shirt: '#ABCDEF' });
  assert.equal(a.body, 'boy'); assert.equal(a.skin, DEFAULT_AVATAR.skin); assert.equal(a.hair, 'afro');
  assert.equal(a.glasses, false); assert.equal(a.mobility, 'wheelchair'); assert.equal(a.shirt, '#abcdef');
});

test('AV-R02 random avatars are always valid', () => {
  let s = 1; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 200; i++) { const a = randomAvatar(rnd); assert.deepEqual(normalizeAvatar(a), a); assert.ok(OPTIONS.body.includes(a.body)); }
});

test('AV-R03 presets keep skin, mobility and accessibility choices', () => {
  const a = normalizeAvatar({ skin: '#3d2415', mobility: 'cane', hearingAid: true, glasses: true });
  for (const b of OPTIONS.body) { const p = presetFor(b, a); assert.equal(p.body, b); assert.equal(p.skin, '#3d2415'); assert.equal(p.mobility, 'cane'); assert.equal(p.hearingAid, true); }
  assert.equal(skinColor(presetFor('robot', a)), a.metal);
  assert.equal(skinColor(a), '#3d2415');
});

test('AV-R04 the saved player is shared by every game (jogos.*)', () => {
  const b = new MemoryBackend();
  assert.equal(loadPlayer(b).made, false);
  const id = savePlayer({ name: ' Rael<b> ', say: 'Raél', avatar: { body: 'girl' } }, b);
  assert.equal(JSON.parse(b.getItem('jogos.player')), 'Raelb');
  assert.equal(JSON.parse(b.getItem('jogos.avatar')).body, 'girl');
  const p = loadPlayer(b);
  assert.equal(p.made, true); assert.equal(p.name, 'Raelb'); assert.equal(spokenName(p), 'Raél');
  assert.equal(JSON.parse(b.getItem('jogos.profile')), id);
});

test('AV-R05 several players on one device', () => {
  const b = new MemoryBackend();
  const a = savePlayer({ name: 'Ana', avatar: { body: 'girl' } }, b);
  b.setItem('jogos.profile', '""');
  const c = savePlayer({ name: 'Caio', avatar: { body: 'robot' } }, b);
  assert.equal(listProfiles(b).length, 2);
  switchProfile(a, b); assert.equal(loadPlayer(b).name, 'Ana');
  deleteProfile(a, b); assert.equal(loadPlayer(b).name, 'Caio'); assert.equal(JSON.parse(b.getItem('jogos.profile')), c);
});

test('AV-R06 speech says the name the way it was spelled to sound', () => {
  assert.equal(pronounce('Boa, Rael! Mais um!', { name: 'Rael', say: 'Raél' }), 'Boa, Raél! Mais um!');
  assert.equal(pronounce('Boa, Rael!', { name: 'Rael', say: '' }), 'Boa, Rael!');
});
