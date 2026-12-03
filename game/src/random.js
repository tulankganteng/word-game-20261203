// VOWEL HEIST — a tiny seeded random generator.
// Mulberry32: small, deterministic, and good enough for shuffling a word
// deck. The same seed always deals the same heist, which is what the
// screenshot states (`?shot=...&seed=N`) rely on.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fisher-Yates shuffle that returns a new array, leaving the input alone.
export function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Pick `count` distinct items from a list, in shuffled order.
export function pickSome(list, count, rng) {
  return shuffle(list, rng).slice(0, count);
}
