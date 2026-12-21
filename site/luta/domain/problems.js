// Math problems for the robot fight. Pure functions; randomness is injected (rng).
// Levels: 0 = sums up to 10; 1 = plus/minus up to 20; 2 = times tables and +/- up to 50.
export const OPS = { plus: '+', minus: '−', times: '×' };

export function makeProblem(level, rng) {
  let a, b, op, ans;
  if (level === 0) { ans = rng.int(2, 10); a = rng.int(0, ans); b = ans - a; op = OPS.plus; }
  else if (level === 1) {
    if (rng.chance(0.5)) { ans = rng.int(5, 20); a = rng.int(1, ans - 1); b = ans - a; op = OPS.plus; }
    else { a = rng.int(5, 20); b = rng.int(1, a - 1); ans = a - b; op = OPS.minus; }
  } else {
    const r = rng.next();
    if (r < 0.5) { a = rng.int(2, 10); b = rng.int(2, 10); ans = a * b; op = OPS.times; }
    else if (r < 0.75) { a = rng.int(11, 39); b = rng.int(5, 50 - a); ans = a + b; op = OPS.plus; }
    else { a = rng.int(20, 50); b = rng.int(5, a - 5); ans = a - b; op = OPS.minus; }
  }
  return { a, b, op, ans };
}

/** `n` distinct non-negative options including the answer; wrong ones are plausible near-misses. */
export function makeChoices(p, n, rng) {
  const set = new Set([p.ans]);
  const near = p.op === OPS.times
    ? [p.a * (p.b + 1), p.a * (p.b - 1), (p.a + 1) * p.b, (p.a - 1) * p.b, p.ans + 1, p.ans - 1, p.ans + 2]
    : [p.ans + 1, p.ans - 1, p.ans + 2, p.ans - 2, p.ans + 3, p.ans - 3, ...(p.ans > 12 ? [p.ans + 10, p.ans - 10] : [])];
  for (const v of rng.shuffle(near)) { if (set.size >= n) break; if (v >= 0 && v !== p.ans) set.add(v); }
  while (set.size < n) set.add(p.ans + set.size + 1);
  return rng.shuffle([...set]);
}

export const problemKey = p => `${p.a}${p.op}${p.b}`;
export const problemText = p => `${p.a} ${p.op} ${p.b}`;
/** Key of the word for the operator in the strings ('plus' | 'minus' | 'times'). */
export const opWord = p => (p.op === OPS.plus ? 'plus' : p.op === OPS.minus ? 'minus' : 'times');
