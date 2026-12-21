// Random numbers behind one small interface, so rules can be tested with a fixed seed.
// Default: Math.random. Tests: createRng(seed) (mulberry32).
export function createRng(seed) {
  const next = seed == null ? Math.random : mulberry32(seed);
  const rnd = (a, b) => a + next() * (b - a);
  const int = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = list => list[Math.floor(next() * list.length)];
  const chance = p => next() < p;
  const shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  };
  return { next, rnd, int, pick, chance, shuffle };
}

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
