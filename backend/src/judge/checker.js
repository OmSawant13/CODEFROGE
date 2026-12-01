/**
 * Decides whether a program's output matches the expected output.
 *
 * Text mode (classic stdin/stdout problems): Windows line endings become \n, trailing whitespace
 * on each line and leading/trailing blank lines are ignored. Everything else must match.
 *
 * JSON mode (LeetCode-style function problems): both sides are parsed as JSON and compared as
 * values, so [0,1] and [0, 1] are equal. Compare modes:
 *   exact             deep equality
 *   unordered         top-level array order does not matter   (e.g. Top K Frequent Elements)
 *   unordered-nested  order inside and between inner arrays does not matter (3Sum, Group Anagrams)
 *   float             numbers equal within 1e-5 absolute or relative (Median of Two Sorted Arrays)
 */
function normalizeOutput(output = '') {
  return String(output ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function outputsMatch(actual, expected) {
  return normalizeOutput(actual) === normalizeOutput(expected);
}

const FLOAT_EPS = 1e-5;

function key(v) {
  return JSON.stringify(v);
}

function sortDeep(v, nested) {
  if (!Array.isArray(v)) return v;
  const items = nested ? v.map((x) => sortDeep(x, true)) : v.slice();
  return items.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0));
}

function deepEqual(a, b, float) {
  if (typeof a === 'number' && typeof b === 'number') {
    if (!float) return a === b;
    return Math.abs(a - b) <= FLOAT_EPS * Math.max(1, Math.abs(a), Math.abs(b));
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((x, i) => deepEqual(x, b[i], float));
  }
  return a === b;
}

function jsonOutputsMatch(actualJson, expectedJson, mode = 'exact') {
  let actual;
  let expected;
  try {
    actual = JSON.parse(actualJson);
    expected = JSON.parse(expectedJson);
  } catch {
    return false;
  }
  if (mode === 'unordered') return deepEqual(sortDeep(actual, false), sortDeep(expected, false), false);
  if (mode === 'unordered-nested') return deepEqual(sortDeep(actual, true), sortDeep(expected, true), false);
  return deepEqual(actual, expected, mode === 'float');
}

module.exports = { normalizeOutput, outputsMatch, jsonOutputsMatch };
