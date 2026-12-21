// Words for the word canoe, split into the chunks the narrator joins ("B com A: BA").
// Portuguese uses syllables; English uses onset + rime ("C ... AT ... CAT").
// tier 0 = short (3-4 letters), 1 = mixed, 2 = longer words.
const W = (word, chunks, emoji) => ({ word, chunks: chunks.split('-'), emoji });

export const WORDS = {
  pt: [
    [W('BOLA', 'BO-LA', '⚽'), W('PATO', 'PA-TO', '🦆'), W('CASA', 'CA-SA', '🏠'), W('SAPO', 'SA-PO', '🐸'), W('GATO', 'GA-TO', '🐱'),
      W('LUA', 'LU-A', '🌙'), W('DADO', 'DA-DO', '🎲'), W('MALA', 'MA-LA', '🧳'), W('FOCA', 'FO-CA', '🦭'), W('VACA', 'VA-CA', '🐄'),
      W('PIPA', 'PI-PA', '🪁'), W('SUCO', 'SU-CO', '🧃'), W('BOTA', 'BO-TA', '👢'), W('RATO', 'RA-TO', '🐭'), W('MAPA', 'MA-PA', '🗺️')],
    [W('PEIXE', 'PEI-XE', '🐟'), W('BOTE', 'BO-TE', '🛶'), W('LAGO', 'LA-GO', '🏞️'), W('NAVIO', 'NA-VI-O', '🚢'), W('PIRATA', 'PI-RA-TA', '🏴‍☠️'),
      W('CAMELO', 'CA-ME-LO', '🐫'), W('TOMATE', 'TO-MA-TE', '🍅'), W('SAPATO', 'SA-PA-TO', '👟'), W('BONECA', 'BO-NE-CA', '🪆'), W('MACACO', 'MA-CA-CO', '🐒')],
    [W('BANANA', 'BA-NA-NA', '🍌'), W('CAVALO', 'CA-VA-LO', '🐴'), W('JANELA', 'JA-NE-LA', '🪟'), W('GIRAFA', 'GI-RA-FA', '🦒'), W('PETECA', 'PE-TE-CA', '🏸'),
      W('TUBARÃO', 'TU-BA-RÃO', '🦈'), W('MOCHILA', 'MO-CHI-LA', '🎒'), W('CORUJA', 'CO-RU-JA', '🦉'), W('ABACAXI', 'A-BA-CA-XI', '🍍'), W('TARTARUGA', 'TAR-TA-RU-GA', '🐢')]
  ],
  en: [
    [W('CAT', 'C-AT', '🐱'), W('DOG', 'D-OG', '🐶'), W('SUN', 'S-UN', '☀️'), W('BUS', 'B-US', '🚌'), W('HAT', 'H-AT', '👒'),
      W('PIG', 'P-IG', '🐷'), W('BED', 'B-ED', '🛏️'), W('FOX', 'F-OX', '🦊'), W('CUP', 'C-UP', '🥤'), W('BOX', 'B-OX', '📦')],
    [W('FISH', 'F-ISH', '🐟'), W('BOAT', 'B-OAT', '⛵'), W('FROG', 'FR-OG', '🐸'), W('DUCK', 'D-UCK', '🦆'), W('STAR', 'ST-AR', '⭐'),
      W('MOON', 'M-OON', '🌙'), W('SHIP', 'SH-IP', '🚢'), W('CAKE', 'C-AKE', '🎂'), W('CRAB', 'CR-AB', '🦀'), W('SHELL', 'SH-ELL', '🐚')],
    [W('ROBOT', 'RO-BOT', '🤖'), W('PANDA', 'PAN-DA', '🐼'), W('TIGER', 'TI-GER', '🐯'), W('LEMON', 'LE-MON', '🍋'), W('PIRATE', 'PI-RATE', '🏴‍☠️'),
      W('SHARK', 'SH-ARK', '🦈'), W('WHALE', 'WH-ALE', '🐋'), W('CANOE', 'CA-NOE', '🛶'), W('MONKEY', 'MON-KEY', '🐒'), W('RABBIT', 'RAB-BIT', '🐰')]
  ]
};

/** Picks a word of `tier` (avoiding the recent ones) for `lang`. */
export function pickWord(rng, lang, tier, recent = []) {
  const list = (WORDS[lang] || WORDS.pt)[Math.max(0, Math.min(2, tier))];
  const fresh = list.filter(w => !recent.includes(w.word));
  return rng.pick(fresh.length ? fresh : list);
}

/** Index of the chunk the letter at position i belongs to, and whether it closes that chunk. */
export function chunkAt(entry, i) {
  let end = 0;
  for (let c = 0; c < entry.chunks.length; c++) {
    end += entry.chunks[c].length;
    if (i < end) return { index: c, closes: i === end - 1, chunk: entry.chunks[c] };
  }
  return null;
}

// How the letters are said aloud. TTS reads single capitals badly, and a lone accented
// vowel is read as its accent's name ("é" -> "é agudo", "ê" -> "é circunflexo"), so the
// vowels are written "ah", "éh", "óh": Kokoro and the browser voices say just the vowel.
const NAMES = {
  pt: { A: 'ah', B: 'bê', C: 'cê', D: 'dê', E: 'éh', F: 'éfe', G: 'gê', H: 'agá', I: 'i', J: 'jota', K: 'cá', L: 'éle', M: 'ême', N: 'êne', O: 'óh', P: 'pê', Q: 'quê', R: 'érre', S: 'ésse', T: 'tê', U: 'u', V: 'vê', W: 'dáblio', X: 'xis', Y: 'ípsilon', Z: 'zê', Ã: 'á com til' },
  en: { A: 'ay', B: 'bee', C: 'see', D: 'dee', E: 'ee', F: 'ef', G: 'gee', H: 'aitch', I: 'eye', J: 'jay', K: 'kay', L: 'el', M: 'em', N: 'en', O: 'oh', P: 'pee', Q: 'cue', R: 'ar', S: 'ess', T: 'tee', U: 'you', V: 'vee', W: 'double you', X: 'ex', Y: 'why', Z: 'zee' }
};
export const letterName = (lang, ch) => (NAMES[lang] || NAMES.pt)[ch] || ch;

/** How a whole word (or the start of one) is said: lower case so the voice reads it instead of spelling it. */
export const sayWord = (_lang, s) => s.toLowerCase();

const OPEN = { a: 'á', e: 'é', o: 'ó' };
/**
 * How one chunk is said. PT syllables are said the way they are taught (bá, bé, bó): left
 * alone, the voices swallow them ("la" like the article, "te" like "tchi", "lo" like "lu").
 * A one-vowel chunk ("A" in LU-A) is said as the letter.
 */
export function sayChunk(lang, s) {
  if (lang === 'en') return s.toLowerCase();
  if (s.length === 1) return letterName(lang, s);
  const low = s.toLowerCase(), last = low.at(-1);
  return OPEN[last] && !/[áéíóúâêôãõ]/.test(low) ? low.slice(0, -1) + OPEN[last] : low;
}

/** Letters that are not in `word` (distractor blocks). */
export function decoyLetters(rng, word, n) {
  const pool = [...'ABCDEFGILMNOPRSTUVZ'].filter(c => !word.includes(c));
  return rng.shuffle(pool).slice(0, n);
}
