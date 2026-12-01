/**
 * Helpers for problem packages: a seeded random generator (so builds are reproducible)
 * and small building blocks for test data.
 */

/** mulberry32: tiny, fast, deterministic PRNG. Same seed -> same tests on every machine. */
function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
  return {
    next,
    int,
    pick: (arr) => arr[int(0, arr.length - 1)],
    bool: (p = 0.5) => next() < p,
    array: (n, lo, hi) => Array.from({ length: n }, () => int(lo, hi)),
    distinct: (n, lo, hi) => {
      const set = new Set();
      while (set.size < n) set.add(int(lo, hi));
      return [...set];
    },
    string: (n, alphabet) => Array.from({ length: n }, () => alphabet[int(0, alphabet.length - 1)]).join(''),
    shuffle: (arr) => {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i -= 1) {
        const j = int(0, i);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

const LOWER = 'abcdefghijklmnopqrstuvwxyz';

module.exports = { makeRng, LOWER };
