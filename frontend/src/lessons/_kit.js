/*
 * Small helpers shared by all lessons (see components/lesson/Visuals.jsx for the view shapes).
 */

export const P = (title, blocks) => ({ title, blocks });

export const arr = (values, { marks = {}, pointers = {}, label, showIndex } = {}) => ({ type: 'array', label, values: [...values], marks, pointers, showIndex });
export const vars = (v) => ({ type: 'vars', vars: v });
export const text = (t) => ({ type: 'text', text: t });
export const grid = (rows, opts = {}) => ({ type: 'grid', rows: rows.map((r) => [...r]), ...opts });
export const tree = (values, opts = {}) => ({ type: 'tree', values: [...values], ...opts });
export const graph = (nodes, edges, opts = {}) => ({ type: 'graph', nodes, edges, ...opts });
export const list = (values, opts = {}) => ({ type: 'list', values: [...values], ...opts });

/** Marks object: every index in `idx` gets `mark`. */
export const markAll = (idx, mark) => Object.fromEntries(idx.map((i) => [i, mark]));
/** Marks for a range lo..hi inclusive. */
export const markRange = (lo, hi, mark) => {
  const m = {};
  for (let i = lo; i <= hi; i += 1) m[i] = mark;
  return m;
};

/** Multiple-choice options as strings, the correct one in a stable but not-always-first position. */
export function opts(correct, ...others) {
  const all = [String(correct), ...others.map(String).filter((o) => o !== String(correct))];
  const unique = [...new Set(all)];
  const shift = unique.length ? String(correct).length % unique.length : 0;
  return unique.map((_, i) => unique[(i + shift) % unique.length]);
}

/** Parses "3 1 2" / "3, 1, 2" into whole numbers within limits. */
export function parseList(t, { min = -99, max = 99, minLen = 1, maxLen = 8 } = {}) {
  const parts = t.split(/[\s,]+/).filter(Boolean);
  const nums = parts.map(Number);
  if (nums.length < minLen || nums.length > maxLen || nums.some((x) => !Number.isInteger(x) || x < min || x > max)) {
    return { ok: false, error: `Between ${minLen} and ${maxLen} whole numbers from ${min} to ${max}, separated by spaces.` };
  }
  return { ok: true, value: nums };
}

/** Parses a single whole number within limits. */
export function parseNumber(t, { min = 0, max = 99 } = {}) {
  const n = Number(t.trim());
  return t.trim() !== '' && Number.isInteger(n) && n >= min && n <= max ? { ok: true, value: n } : { ok: false, error: `A whole number from ${min} to ${max}.` };
}

/** Parses a word of lowercase letters. */
export function parseWord(t, { minLen = 1, maxLen = 10, letters = 'a-z' } = {}) {
  const w = t.trim();
  const re = new RegExp(`^[${letters}]{${minLen},${maxLen}}$`);
  return re.test(w) ? { ok: true, value: w } : { ok: false, error: `${minLen} to ${maxLen} lowercase letters, no spaces.` };
}

/** "numbers | number" input, e.g. "2 7 11 15 | 9". */
export function parseListAndNumber(t, listOpts = {}, numOpts = {}) {
  const [a, b, extra] = t.split('|');
  if (b === undefined || extra !== undefined) return { ok: false, error: 'Write the numbers, then | and one number, like: 2 7 11 15 | 9' };
  const l = parseList(a, listOpts);
  if (!l.ok) return l;
  const n = parseNumber(b, numOpts);
  if (!n.ok) return n;
  return { ok: true, value: { nums: l.value, k: n.value } };
}

export const listText = (a) => a.join(', ');
