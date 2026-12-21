// Who is playing: name, how to pronounce it, and the character. Site-wide (jogos.*),
// so the character made on the games page is the hero of every game.
//   jogos.player     active name (string; v1 games read only this)
//   jogos.playerSay  how speech should say the name (optional, e.g. "Raél")
//   jogos.avatar     active character (object, model.js)
//   jogos.profiles   every saved player [{ id, name, say, avatar }] (brothers and sisters share a device)
//   jogos.profile    id of the active one
import { normalizeAvatar, DEFAULT_AVATAR } from './model.js';
import { defaultBackend } from '../core/storage.js';

const read = (b, k, d) => { try { const v = b.getItem('jogos.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const write = (b, k, v) => { try { b.setItem('jogos.' + k, JSON.stringify(v)); } catch { /* private mode */ } };
const clean = s => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, 20);

/** The active player. `made` is false until the child saved a character at least once. */
export function loadPlayer(backend = defaultBackend()) {
  const saved = read(backend, 'avatar', null);
  return { name: clean(read(backend, 'player', '')), say: clean(read(backend, 'playerSay', '')), avatar: normalizeAvatar(saved || DEFAULT_AVATAR), made: !!saved };
}

/** The name as the narrator should say it. */
export const spokenName = p => (p?.say || p?.name || '').trim();

/** Replaces the written name with its pronunciation inside a sentence that is about to be spoken. */
export function pronounce(text, p) {
  const name = (p?.name || '').trim(), say = (p?.say || '').trim();
  if (!name || !say || name === say) return text;
  return String(text).split(name).join(say);
}

export function listProfiles(backend = defaultBackend()) {
  const l = read(backend, 'profiles', []);
  return Array.isArray(l) ? l.filter(p => p && p.id).map(p => ({ id: String(p.id), name: clean(p.name), say: clean(p.say), avatar: normalizeAvatar(p.avatar) })) : [];
}

export const activeProfileId = (backend = defaultBackend()) => read(backend, 'profile', '');

/** Saves the active player (and its entry in the profile list). Returns the profile id. */
export function savePlayer(p, backend = defaultBackend()) {
  const list = listProfiles(backend), id = p.id || activeProfileId(backend) || newId();
  const entry = { id, name: clean(p.name), say: clean(p.say), avatar: normalizeAvatar(p.avatar) };
  const i = list.findIndex(x => x.id === id);
  if (i >= 0) list[i] = entry; else list.push(entry);
  write(backend, 'profiles', list.slice(-8));
  activate(entry, backend);
  return id;
}

/** Makes a saved profile the active player. */
export function switchProfile(id, backend = defaultBackend()) {
  const p = listProfiles(backend).find(x => x.id === id);
  if (p) activate(p, backend);
  return p || null;
}

export function deleteProfile(id, backend = defaultBackend()) {
  const list = listProfiles(backend).filter(x => x.id !== id);
  write(backend, 'profiles', list);
  if (activeProfileId(backend) === id) { if (list[0]) activate(list[0], backend); else { write(backend, 'profile', ''); } }
  return list;
}

/** Calls fn(player) when another tab (the creator page) changes the player. */
export function onPlayerChange(fn, backend = defaultBackend()) {
  if (typeof addEventListener !== 'function') return () => {};
  const h = e => { if (!e.key || /^jogos\.(player|playerSay|avatar|profile)$/.test(e.key)) fn(loadPlayer(backend)); };
  addEventListener('storage', h);
  return () => globalThis.removeEventListener?.('storage', h);
}

function activate(p, backend) {
  write(backend, 'profile', p.id); write(backend, 'player', p.name); write(backend, 'playerSay', p.say); write(backend, 'avatar', p.avatar);
}

const newId = () => 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
