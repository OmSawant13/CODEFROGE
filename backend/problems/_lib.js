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

/** Level-order array (LeetCode format, trailing nulls trimmed) of a random binary tree with n nodes. */
function randomTree(rng, n, lo, hi, values = null) {
  if (n === 0) return [];
  const vals = values || Array.from({ length: n }, () => rng.int(lo, hi));
  const nodes = vals.map((v) => ({ v, l: null, r: null }));
  for (let i = 1; i < n; i += 1) {
    // attach to a random earlier node that still has a free slot
    for (;;) {
      const p = nodes[rng.int(0, i - 1)];
      if (!p.l && rng.bool()) { p.l = nodes[i]; break; }
      if (!p.r) { p.r = nodes[i]; break; }
      if (!p.l) { p.l = nodes[i]; break; }
    }
  }
  return toLevelOrder(nodes[0]);
}

/** Level-order array of a BST built by inserting `values` in the given order. */
function bstFrom(values) {
  let root = null;
  const insert = (node, v) => {
    if (!node) return { v, l: null, r: null };
    if (v < node.v) node.l = insert(node.l, v);
    else node.r = insert(node.r, v);
    return node;
  };
  for (const v of values) root = insert(root, v);
  return toLevelOrder(root);
}

/** Balanced BST (level order) from sorted distinct values. */
function balancedBst(sorted) {
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    return { v: sorted[mid], l: build(lo, mid - 1), r: build(mid + 1, hi) };
  };
  return toLevelOrder(build(0, sorted.length - 1));
}

function toLevelOrder(root) {
  if (!root) return [];
  const out = [];
  const q = [root];
  for (let h = 0; h < q.length; h += 1) {
    const n = q[h];
    if (!n) { out.push(null); continue; }
    out.push(n.v);
    q.push(n.l, n.r);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

/** Random grid of single-char strings drawn from `chars` with the given weights. */
function charGrid(rng, rows, cols, chars, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  const pick = () => {
    let x = rng.next() * total;
    for (let i = 0; i < chars.length; i += 1) { x -= weights[i]; if (x < 0) return chars[i]; }
    return chars[chars.length - 1];
  };
  return Array.from({ length: rows }, () => Array.from({ length: cols }, pick));
}

function intGrid(rng, rows, cols, lo, hi) {
  return Array.from({ length: rows }, () => rng.array(cols, lo, hi));
}

/** Random undirected simple graph edges on nodes [base, base+n). */
function randomEdges(rng, n, m, base = 0) {
  const set = new Set();
  const edges = [];
  const maxM = (n * (n - 1)) / 2;
  m = Math.min(m, maxM);
  while (edges.length < m) {
    const a = rng.int(0, n - 1);
    const b = rng.int(0, n - 1);
    if (a === b) continue;
    const k = a < b ? `${a},${b}` : `${b},${a}`;
    if (set.has(k)) continue;
    set.add(k);
    edges.push([a + base, b + base]);
  }
  return edges;
}

/** Random intervals [start, end] with start < end inside [lo, hi]. */
function intervals(rng, n, lo, hi, maxLen) {
  return Array.from({ length: n }, () => {
    const s = rng.int(lo, hi - 1);
    return [s, Math.min(hi, s + rng.int(1, maxLen))];
  });
}

module.exports = { makeRng, LOWER, randomTree, bstFrom, balancedBst, toLevelOrder, charGrid, intGrid, randomEdges, intervals };
