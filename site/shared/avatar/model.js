// The player's character: a small, plain data object every game can draw.
// Pure module (no DOM): options, defaults, validation and random characters.
// Saved as JSON in localStorage 'jogos.avatar' (see profile.js). Games treat it as opaque
// and hand it to drawAvatar().

const hex = s => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);

export const SKIN = ['#ffe3cc', '#f6cba5', '#e8b088', '#cf9468', '#a8704a', '#80502f', '#5a3620', '#3d2415'];
export const HAIR_COLORS = ['#1c1410', '#3f2717', '#7a4a22', '#b07a3a', '#e9c46a', '#c65a26', '#e8e4dc', '#2f6bff', '#ff5fa2', '#35b864', '#8a4ae0'];
export const EYE_COLORS = ['#3a2414', '#6a4422', '#2f74b8', '#3d8f52', '#7a7a7a'];
export const CLOTH_COLORS = ['#e8432a', '#ff8a1e', '#ffd23f', '#35b864', '#16a39a', '#2f74e0', '#3a3f9a', '#8a4ae0', '#ff5fa2', '#ffffff', '#5a5f6a', '#24242c'];
export const METAL_COLORS = ['#b9c6d8', '#8fa0b8', '#e8c86a', '#d0d6de', '#6ad0c0', '#ff9a6a'];
export const LIGHT_COLORS = ['#55e6ff', '#7dff9a', '#ffd23f', '#ff6a9a', '#c08aff'];

export const OPTIONS = {
  body: ['boy', 'girl', 'robot'],
  hair: ['short', 'curly', 'afro', 'long', 'ponytail', 'braids', 'puffs', 'bun', 'buzz', 'mohawk', 'none'],
  bottom: ['shorts', 'pants', 'skirt'],
  head: ['none', 'cap', 'hijab', 'bow', 'crown', 'headphones'],
  mobility: ['none', 'wheelchair', 'legProsthesis', 'armProsthesis', 'cane']
};

export const DEFAULT_AVATAR = Object.freeze({
  v: 1, body: 'boy', skin: SKIN[3], hair: 'short', hairColor: HAIR_COLORS[1], eyes: EYE_COLORS[0],
  shirt: CLOTH_COLORS[5], bottom: 'shorts', bottomColor: CLOTH_COLORS[6], shoes: CLOTH_COLORS[0],
  head: 'none', headColor: CLOTH_COLORS[0], glasses: false, freckles: false, hearingAid: false,
  mobility: 'none', metal: METAL_COLORS[0], light: LIGHT_COLORS[0]
});

/** Any input (old version, hand-edited storage, null) becomes a valid avatar. */
export function normalizeAvatar(a) {
  const src = a && typeof a === 'object' ? a : {}, out = { ...DEFAULT_AVATAR };
  for (const [k, def] of Object.entries(DEFAULT_AVATAR)) {
    const v = src[k];
    if (k === 'v') continue;
    if (OPTIONS[k]) out[k] = OPTIONS[k].includes(v) ? v : def;
    else if (typeof def === 'boolean') out[k] = typeof v === 'boolean' ? v : def;
    else out[k] = hex(v) ? v.toLowerCase() : def;
  }
  return out;
}

/** Starting points when the child taps Menino / Menina / Robô. Keeps skin, mobility and accessories. */
export function presetFor(body, current = DEFAULT_AVATAR) {
  const a = normalizeAvatar({ ...current, body });
  if (body === 'girl') Object.assign(a, { hair: 'ponytail', bottom: 'skirt', shirt: CLOTH_COLORS[7], bottomColor: CLOTH_COLORS[8], head: current.head === 'cap' ? 'bow' : current.head });
  if (body === 'boy') Object.assign(a, { hair: 'short', bottom: 'shorts', shirt: CLOTH_COLORS[5], bottomColor: CLOTH_COLORS[6], head: current.head === 'bow' ? 'none' : current.head });
  return a;
}

/** A random character (the 🎲 button, and the default before the child makes one). */
export function randomAvatar(rnd = Math.random) {
  const pick = l => l[Math.floor(rnd() * l.length)];
  const body = rnd() < 0.12 ? 'robot' : pick(['boy', 'girl']);
  const a = presetFor(body);
  Object.assign(a, {
    skin: pick(SKIN), hairColor: pick(HAIR_COLORS.slice(0, 7)), eyes: pick(EYE_COLORS),
    hair: body === 'girl' ? pick(['long', 'ponytail', 'braids', 'puffs', 'curly', 'afro', 'bun']) : pick(['short', 'curly', 'afro', 'buzz', 'mohawk', 'short']),
    shirt: pick(CLOTH_COLORS), shoes: pick(CLOTH_COLORS), metal: pick(METAL_COLORS), light: pick(LIGHT_COLORS)
  });
  return normalizeAvatar(a);
}

export const isRobot = a => a?.body === 'robot';
/** Colour for arms/hands a game draws itself (e.g. boxing gloves): skin, or metal for robots. */
export const skinColor = a => (isRobot(a) ? normalizeAvatar(a).metal : normalizeAvatar(a).skin);
