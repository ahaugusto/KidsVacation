// Character creator: the child builds the character (and types the name) that every game uses.
// View + controller only; the data rules live in shared/avatar (model.js, profile.js).
import { I18n, resolveLang } from '../shared/core/i18n.js';
import { sharedStorage } from '../shared/core/storage.js';
import { Narrator } from '../shared/audio/narrator.js';
import {
  drawAvatar, drawHead, OPTIONS, normalizeAvatar, randomAvatar, presetFor,
  loadPlayer, savePlayer, listProfiles, switchProfile, deleteProfile, activeProfileId, spokenName
} from '../shared/avatar/index.js';
import { SKIN, HAIR_COLORS, EYE_COLORS, CLOTH_COLORS, METAL_COLORS, LIGHT_COLORS } from '../shared/avatar/model.js';
import { STRINGS } from './strings.js';

const $ = id => document.getElementById(id);
const shared = sharedStorage();
const i18n = new I18n(STRINGS, resolveLang(location.search, shared));
const t = (k, ...a) => i18n.t(k, ...a);
const L = k => STRINGS[i18n.lang][k] ?? STRINGS.pt[k];               // nested dictionaries
const narrator = new Narrator({ shared, i18n });

// Only same-site relative addresses are accepted as "go back to" targets.
const backParam = new URLSearchParams(location.search).get('back');
const BACK = backParam && /^[\w./?=&-]*$/.test(backParam) && !backParam.includes('//') ? backParam : '../';

const state = { p: loadPlayer(), id: activeProfileId(), tab: 'body', pose: 'stand', poseUntil: 0, dirty: false };
if (!state.p.made && !listProfiles().length) state.p.avatar = randomAvatar();

// ---------- the tabs: what each one offers ----------
const TABS = {
  body: [{ key: 'body', kind: 'tiles', options: OPTIONS.body, label: 'body', render: v => presetFor(v, state.p.avatar), full: true, preset: true }],
  skin: [{ key: 'skin', kind: 'colors', colors: SKIN }],
  hair: [{ key: 'hair', kind: 'tiles', options: OPTIONS.hair, label: 'hair' }, { key: 'hairColor', kind: 'colors', colors: HAIR_COLORS }],
  eyes: [{ key: 'eyes', kind: 'colors', colors: EYE_COLORS }, { key: 'flags', kind: 'flags', flags: ['glasses', 'freckles'] }],
  clothes: [{ key: 'shirt', kind: 'colors', colors: CLOTH_COLORS }, { key: 'bottom', kind: 'tiles', options: OPTIONS.bottom, label: 'bottom', full: true }, { key: 'bottomColor', kind: 'colors', colors: CLOTH_COLORS }, { key: 'shoes', kind: 'colors', colors: CLOTH_COLORS }],
  extras: [{ key: 'head', kind: 'tiles', options: OPTIONS.head, label: 'head' }, { key: 'headColor', kind: 'colors', colors: CLOTH_COLORS }],
  access: [{ key: 'mobility', kind: 'tiles', options: OPTIONS.mobility, label: 'mobility', full: true, pose: v => (v === 'cane' || v === 'wheelchair' ? 'stand' : 'run') }, { key: 'flags', kind: 'flags', flags: ['hearingAid', 'glasses'] }],
  robot: [{ key: 'metal', kind: 'colors', colors: METAL_COLORS }, { key: 'light', kind: 'colors', colors: LIGHT_COLORS }, { key: 'head', kind: 'tiles', options: OPTIONS.head.filter(h => h !== 'hijab'), label: 'head' }]
};
const tabsFor = a => (a.body === 'robot' ? ['body', 'robot', 'clothes', 'access'] : ['body', 'skin', 'hair', 'eyes', 'clothes', 'extras', 'access']);

// ---------- rendering ----------
function tileCanvas(avatar, { full, pose = 'stand' }) {
  const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1);
  c.width = 88 * dpr; c.height = (full ? 96 : 76) * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  if (full) drawAvatar(x, avatar, { x: 44, y: 92, size: 86, pose, t: 0.4, shadow: false });
  else drawHead(x, avatar, { x: 44, y: 42, size: 66 });
  return c;
}

function renderTabs() {
  const tabs = tabsFor(state.p.avatar);
  if (!tabs.includes(state.tab)) state.tab = 'body';
  $('tabs').replaceChildren(...tabs.map(id => {
    const b = el('button', { type: 'button', role: 'tab', 'aria-selected': id === state.tab }, L('tabs')[id]);
    b.onclick = () => { state.tab = id; renderTabs(); renderPanel(); };
    return b;
  }));
}

function renderPanel() {
  const a = state.p.avatar, parts = [];
  for (const f of TABS[state.tab]) {
    if (f.kind === 'flags') {
      parts.push(el('h2', {}, L('labels').flags));
      const box = el('div', { class: 'flags' });
      for (const k of f.flags) {
        const b = el('button', { type: 'button', 'aria-pressed': !!a[k] }, (a[k] ? '✔ ' : '') + L('flags')[k]);
        b.onclick = () => { update({ [k]: !a[k] }); say(L('flags')[k]); };
        box.append(b);
      }
      parts.push(box); continue;
    }
    parts.push(el('h2', {}, f.key === 'body' ? '' : L('labels')[f.key]));
    if (f.kind === 'colors') {
      const box = el('div', { class: 'swatches', role: 'radiogroup', 'aria-label': L('labels')[f.key] });
      f.colors.forEach((col, i) => {
        const b = el('button', { type: 'button', class: 'sw', role: 'radio', 'aria-pressed': a[f.key] === col, 'aria-checked': a[f.key] === col, 'aria-label': `${L('labels')[f.key]} ${i + 1}`, style: `background:${col}` });
        b.onclick = () => update({ [f.key]: col });
        box.append(b);
      });
      parts.push(box);
    } else {
      const box = el('div', { class: 'tiles', role: 'radiogroup' });
      for (const v of f.options) {
        const preview = f.render ? f.render(v) : normalizeAvatar({ ...a, [f.key]: v });
        const on = a[f.key] === v, b = el('button', { type: 'button', class: 'tile' + (f.full ? '' : ' headonly'), role: 'radio', 'aria-pressed': on, 'aria-checked': on });
        b.append(tileCanvas(preview, { full: f.full, pose: f.pose ? f.pose(v) : 'stand' }), el('span', {}, L(f.label)[v]));
        b.onclick = () => { if (f.preset) update(presetFor(v, a), true); else update({ [f.key]: v }); say(L(f.label)[v]); };
        box.append(b);
      }
      parts.push(box);
    }
  }
  $('panel').replaceChildren(...parts);
}

function renderPlayers() {
  const list = listProfiles(), box = $('players');
  box.setAttribute('aria-label', t('players'));
  const items = list.map(p => {
    const b = el('button', { type: 'button', role: 'listitem', 'aria-current': p.id === state.id });
    const c = document.createElement('canvas'); c.width = c.height = 96; drawHead(c.getContext('2d'), p.avatar, { x: 48, y: 50, size: 70 });
    b.append(c, el('span', {}, p.name || '?'));
    b.onclick = () => { switchProfile(p.id); state.p = loadPlayer(); state.id = p.id; state.dirty = false; refresh(); say(t('hello', spokenName(state.p))); };
    return b;
  });
  const add = el('button', { type: 'button', class: 'add' }, t('newPlayer'));
  add.onclick = () => { state.id = ''; state.p = { name: '', say: '', avatar: randomAvatar(), made: false }; state.dirty = true; refresh(); $('name').focus(); };
  box.replaceChildren(...items, add);
  if (list.length > 1 && state.id) {
    const del = el('button', { type: 'button', class: 'add' }, '🗑');
    del.setAttribute('aria-label', t('remove'));
    del.onclick = () => { if (globalThis.confirm(t('removeAsk', state.p.name))) { deleteProfile(state.id); state.p = loadPlayer(); state.id = activeProfileId(); refresh(); } };
    box.append(del);
  }
}

function renderPoses() {
  const box = $('poses');
  box.replaceChildren(el('span', {}, t('test')), ...Object.entries(L('poses')).map(([k, label]) => {
    const b = el('button', { type: 'button', class: 'alt', role: 'radio', 'aria-checked': state.pose === k }, label);
    b.onclick = () => { state.pose = k; state.poseUntil = 0; renderPoses(); };
    return b;
  }));
}

function refresh() {
  $('name').value = state.p.name; $('say').value = state.p.say;
  renderPlayers(); renderTabs(); renderPanel(); renderPoses(); applyLang();
}

function applyLang() {
  i18n.apply(document);
  document.title = t('title');
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-checked', b.dataset.lang === i18n.lang);
  $('name').placeholder = t('namePh'); $('say').placeholder = t('sayPh');
  $('back').href = BACK;
}

// ---------- changes ----------
function update(patch, replace = false) {
  state.p.avatar = normalizeAvatar(replace ? patch : { ...state.p.avatar, ...patch });
  state.dirty = true; state.poseUntil = performance.now() + 1100;      // a little celebration
  renderTabs(); renderPanel();
  autosave();
}

let saveT;
function autosave() { clearTimeout(saveT); saveT = setTimeout(save, 400); }
function save() {
  state.p.name = $('name').value.replace(/[<>]/g, '').trim();
  state.p.say = $('say').value.replace(/[<>]/g, '').trim();
  state.id = savePlayer({ ...state.p, id: state.id });
  state.p.made = true; state.dirty = false;
  renderPlayers();
}

function say(text) { narrator.say(text); }

// ---------- preview animation ----------
const cv = $('preview'), cx = cv.getContext('2d');
function frame(now) {
  const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 420, h = Math.round(w * 460 / 420);
  if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
  const ts = now / 1000, pose = now < state.poseUntil ? 'cheer' : state.pose;
  const size = h * 0.72, swim = pose === 'swim';
  drawAvatar(cx, state.p.avatar, { x: w / 2, y: swim ? h * 0.5 : h * 0.86, size, pose, t: ts, dir: 1 });
  if (state.p.name) {
    cx.font = `800 ${Math.round(h * 0.075)}px "Baloo 2",system-ui,sans-serif`; cx.textAlign = 'center';
    cx.lineWidth = 6; cx.strokeStyle = '#fff'; cx.strokeText(state.p.name, w / 2, h * 0.09); cx.fillStyle = '#22203a'; cx.fillText(state.p.name, w / 2, h * 0.09);
  }
  cv.setAttribute('aria-label', state.p.name || t('title'));
  requestAnimationFrame(frame);
}

// ---------- wiring ----------
function el(tag, attrs = {}, text) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text != null) e.textContent = text;
  return e;
}

$('name').addEventListener('input', () => { state.p.name = $('name').value.trim(); autosave(); });
$('name').addEventListener('change', () => say(t('hello', spokenName({ name: $('name').value, say: $('say').value }))));
$('say').addEventListener('input', () => { state.p.say = $('say').value.trim(); autosave(); });
$('listen').onclick = () => say(t('hello', spokenName({ name: $('name').value, say: $('say').value })));
$('random').onclick = () => { update(randomAvatar(), true); };
$('ready').onclick = () => {
  save();
  $('toast').textContent = t('saved');
  say(t('done', spokenName(state.p)));
  state.pose = 'cheer'; state.poseUntil = performance.now() + 2000;
  setTimeout(() => { location.href = BACK; }, 2200);
};
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { i18n.setLang(b.dataset.lang); shared.set('lang', b.dataset.lang); refresh(); };
narrator.onVoicesChanged(() => {});

refresh();
requestAnimationFrame(frame);
window.__creator = state;   // test hook
