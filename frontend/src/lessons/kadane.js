/*
 * Lesson: Kadane's algorithm (3 LPA, plan Days 15-16).
 * Best subarray ending here, tracking max and min together for products, circular arrays,
 * one deletion, and taking every rise in stock prices.
 */
import { P, arr, vars, text, opts, parseList, listText, markRange } from './_kit.js';

// ---------- Day 15 ----------

const KADANE_CODE = ['cur = best = nums[0]', 'for x in nums[1:]:', '    cur = max(x, cur + x)      # extend the streak or start fresh', '    best = max(best, cur)', 'return best'];
function simulateKadane(nums) {
  let cur = nums[0];
  let best = nums[0];
  let start = 0;
  let bestL = 0;
  let bestR = 0;
  const f = [{ line: 0, say: 'cur = the best sum of a subarray that ENDS at the current index. best = the best seen anywhere. Both start at nums[0].', views: [arr(nums, { label: 'nums', marks: { 0: 'current' } }), vars({ cur, best })] }];
  let askedFresh = false;
  let askedKeep = false;
  for (let i = 1; i < nums.length; i += 1) {
    const x = nums[i];
    const fresh = x > cur + x;
    const nv = Math.max(x, cur + x);
    const views = [arr(nums, { label: 'nums', marks: { ...markRange(start, i - 1, 'done'), [i]: 'current' }, pointers: { i } }), vars({ x, cur, 'cur + x': cur + x, best })];
    if ((fresh && !askedFresh) || (!fresh && !askedKeep && i >= 2)) {
      if (fresh) askedFresh = true;
      else askedKeep = true;
      f.push({ line: 2, say: `x = ${x}. The streak so far sums to ${cur}.`, views, ask: { q: `Extend the streak (${cur} + ${x} = ${cur + x}) or start fresh at ${x}?`, options: opts(fresh ? 'start fresh' : 'extend', fresh ? 'extend' : 'start fresh'), answer: fresh ? 'start fresh' : 'extend', why: fresh ? `The old streak (${cur}) is negative, so it only drags us down. Starting at ${x} is better.` : `${cur + x} >= ${x}: the old streak (${cur}) helps, so keep it.` } });
    }
    if (fresh) start = i;
    const prev = cur;
    cur = nv;
    if (cur > best) {
      best = cur;
      bestL = start;
      bestR = i;
    }
    f.push({ line: 3, say: `cur = max(${x}, ${prev} + ${x}) = ${cur}${fresh ? ' (fresh start)' : ''}. best = ${best}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(start, i, 'current') }, pointers: { i } }), vars({ cur, best })] });
  }
  f.push({ line: 4, say: `The best subarray is nums[${bestL}..${bestR}] with sum ${best}. One pass, O(1) space.`, views: [arr(nums, { label: 'nums', marks: markRange(bestL, bestR, 'new') }), text(`Answer: ${best}`)] });
  return f;
}

const MAXPROD_CODE = ['hi = lo = best = nums[0]', 'for x in nums[1:]:', '    cands = (x, hi * x, lo * x)', '    hi, lo = max(cands), min(cands)', '    best = max(best, hi)', 'return best'];
function simulateMaxProd(nums) {
  let hi = nums[0];
  let lo = nums[0];
  let best = nums[0];
  const f = [{ line: 0, say: 'With products, a very NEGATIVE product can turn into the biggest one when multiplied by a negative number. So keep both: hi (largest product ending here) and lo (smallest).', views: [arr(nums, { label: 'nums', marks: { 0: 'current' } }), vars({ hi, lo, best })] }];
  let asked = false;
  for (let i = 1; i < nums.length; i += 1) {
    const x = nums[i];
    const c = [x, hi * x, lo * x];
    const nh = Math.max(...c);
    const nl = Math.min(...c);
    const views = [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), vars({ x, hi, lo, 'hi*x': hi * x, 'lo*x': lo * x })];
    if (!asked && x < 0 && lo < 0) {
      asked = true;
      f.push({ line: 3, say: `x = ${x} is negative, and lo = ${lo} is negative too.`, views, ask: { q: `What is the new hi = max(${x}, ${hi * x}, ${lo * x})?`, options: opts(nh, hi * x, x, nl), answer: String(nh), why: `${lo} × ${x} = ${lo * x}: two negatives make a big positive. That is why we carry lo.` } });
    }
    hi = nh;
    lo = nl;
    best = Math.max(best, hi);
    f.push({ line: 4, say: `x = ${x}: candidates ${c.join(', ')}. hi = ${hi}, lo = ${lo}, best = ${best}.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), vars({ hi, lo, best })] });
  }
  f.push({ line: 5, say: `Maximum product: ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

// ---------- Day 16 ----------

const DELETE_CODE = ['keep = nums[0]; skip = -inf; best = nums[0]', 'for x in nums[1:]:', '    skip = max(skip + x, keep)     # deleted one already, or delete it now', '    keep = max(keep + x, x)        # plain Kadane, nothing deleted', '    best = max(best, keep, skip)', 'return best'];
function simulateDelete(nums) {
  let keep = nums[0];
  let skip = -Infinity;
  let best = nums[0];
  const show = (v) => (v === -Infinity ? '-∞' : v);
  const f = [{ line: 0, say: 'Two running answers for subarrays ending here. keep: nothing deleted (plain Kadane). skip: exactly one element deleted somewhere.', views: [arr(nums, { label: 'nums', marks: { 0: 'current' } }), vars({ keep, skip: show(skip), best })] }];
  let asked = false;
  for (let i = 1; i < nums.length; i += 1) {
    const x = nums[i];
    const ns = Math.max(skip + x, keep);
    const views = [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), vars({ x, keep, skip: show(skip) })];
    if (!asked && x < 0) {
      asked = true;
      f.push({ line: 2, say: `x = ${x} is negative: a good one to delete.`, views, ask: { q: `skip = max(skip + x, keep) = max(${show(skip + x)}, ${keep}). What is it?`, options: opts(show(ns), show(skip + x), keep + x, x), answer: String(show(ns)), why: ns === keep ? `Deleting ${x} keeps the earlier sum ${keep} alive.` : `Extending the already-deleted subarray gives ${ns}.` } });
    }
    skip = ns;
    keep = Math.max(keep + x, x);
    best = Math.max(best, keep, skip);
    f.push({ line: 4, say: `x = ${x}: keep = ${keep}, skip = ${show(skip)}, best = ${best}.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), vars({ keep, skip: show(skip), best })] });
  }
  f.push({ line: 5, say: `Best sum with at most one deletion: ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

const RISE_CODE = ['profit = 0', 'for i in range(1, len(prices)):', '    if prices[i] > prices[i - 1]:', '        profit += prices[i] - prices[i - 1]', 'return profit'];
function simulateRise(prices) {
  let profit = 0;
  const f = [{ line: 0, say: 'You may buy and sell as many times as you like. Every rise from one day to the next is profit you can collect.', views: [arr(prices, { label: 'prices' }), vars({ profit })] }];
  let asked = false;
  for (let i = 1; i < prices.length; i += 1) {
    const up = prices[i] > prices[i - 1];
    const frame = { line: up ? 3 : 2, say: `Day ${i - 1} -> ${i}: ${prices[i - 1]} -> ${prices[i]}. ${up ? `A rise of ${prices[i] - prices[i - 1]}: collect it.` : 'No rise: do nothing.'}`, views: [arr(prices, { label: 'prices', marks: { [i - 1]: 'current', [i]: up ? 'new' : 'dim' } }), vars({ profit: up ? profit + prices[i] - prices[i - 1] : profit })] };
    if (!asked && up && i >= 2 && prices[i - 1] > prices[i - 2]) {
      asked = true;
      frame.ask = { q: `Prices rise two days in a row (${prices[i - 2]} -> ${prices[i - 1]} -> ${prices[i]}). Is collecting both small rises the same as one long trade?`, options: opts('yes, it adds up the same', 'no, the long trade earns more'), answer: 'yes, it adds up the same', why: `(${prices[i - 1]} - ${prices[i - 2]}) + (${prices[i]} - ${prices[i - 1]}) = ${prices[i]} - ${prices[i - 2]}. Small rises add up to the big one.` };
    }
    f.push(frame);
    if (up) profit += prices[i] - prices[i - 1];
  }
  f.push({ line: 4, say: `Total profit: ${profit}.`, views: [text(`Answer: ${profit}`)] });
  return f;
}

// ---------- syntax ----------

const SYN_KADANE = {
  type: 'syntax',
  title: "Kadane's algorithm in your language",
  code: {
    py: ['cur = best = nums[0]', 'for x in nums[1:]:', '    cur = max(x, cur + x)', '    best = max(best, cur)', 'return best'],
    java: ['int cur = nums[0], best = nums[0];', 'for (int i = 1; i < nums.length; i++) {', '    cur = Math.max(nums[i], cur + nums[i]);', '    best = Math.max(best, cur);', '}', 'return best;'],
    cpp: ['int cur = nums[0], best = nums[0];', 'for (int i = 1; i < nums.size(); i++) {', '    cur = max(nums[i], cur + nums[i]);', '    best = max(best, cur);', '}', 'return best;'],
    js: ['let cur = nums[0], best = nums[0];', 'for (let i = 1; i < nums.length; i++) {', '    cur = Math.max(nums[i], cur + nums[i]);', '    best = Math.max(best, cur);', '}', 'return best;'],
  },
  notes: {
    py: { 0: 'Start from nums[0], not 0: if every number is negative, the answer is the biggest negative.', 1: '`nums[1:]` is every element except the first.' },
    java: { 0: 'Starting at 0 instead of nums[0] gives a wrong answer when all numbers are negative.' },
    cpp: { 0: 'Starting at 0 instead of nums[0] gives a wrong answer when all numbers are negative.' },
    js: { 0: 'Starting at 0 instead of nums[0] gives a wrong answer when all numbers are negative.' },
  },
};

// ---------- the lesson ----------

const KADANE = P('The best subarray ending here', [
  {
    type: 'story',
    title: 'Keep the streak or start fresh?',
    body: [
      'You are walking along a road picking up coins (positive) and paying tolls (negative). At every step you ask one question: **is the trip so far helping me, or would I be better off starting again from here?**',
      'If the running total has gone negative, it only drags you down, so you drop it and start fresh. That one decision at each step is **Kadane\'s algorithm**: the maximum subarray sum in O(n).',
      'The key idea, used in many DP problems later: compute **the best answer that ends exactly here**, then take the best over all positions.',
    ],
    views: [arr([-2, 1, -3, 4, -1, 2, 1, -5, 4], { label: 'nums', marks: markRange(3, 6, 'new') })],
    caption: 'The best subarray is [4, -1, 2, 1] with sum 6.',
    note: 'negative streak? drop it',
  },
  {
    type: 'dryrun',
    title: "Dry run: Kadane's algorithm",
    intro: 'Watch cur restart whenever the streak turns negative. Try all negatives: `-3 -1 -2`.',
    code: KADANE_CODE,
    simulate: simulateKadane,
    input: [-2, 1, -3, 4, -1, 2, 1, -5, 4],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { min: -9, max: 9, maxLen: 10 }),
    formatInput: listText,
  },
  SYN_KADANE,
  {
    type: 'mistake',
    title: 'Starting from 0',
    body: [
      'A common version resets `cur` to 0 whenever it goes negative and starts `best` at 0. For an all-negative array like [-3, -1, -2] it returns 0, but the answer must be a non-empty subarray: -1.',
    ],
    wrong: ['cur = best = 0', 'for x in nums:', '    cur = max(0, cur + x); best = max(best, cur)'],
    right: ['cur = best = nums[0]', 'for x in nums[1:]:', '    cur = max(x, cur + x); best = max(best, cur)'],
  },
]);

const PRODUCT = P('Products: track the max and the min', [
  {
    type: 'explain',
    title: 'Why the minimum matters',
    body: [
      'For sums, a bad past is always dropped. For **products**, the worst past (a big negative) can become the best future: -6 × -2 = 12.',
      'So at each step keep two values for products ending here: the largest (`hi`) and the smallest (`lo`). The new ones come from three candidates: x alone, hi × x, lo × x.',
      'A 0 resets everything (all three candidates become 0 or x), which is exactly right.',
    ],
    views: [arr([2, 3, -2, 4], { label: 'nums' }), arr([-2, 3, -4], { label: 'nums' })],
    caption: 'First: best is 6 (2 × 3). Second: best is 24 (all three).',
  },
  {
    type: 'dryrun',
    title: 'Dry run: maximum product subarray',
    code: MAXPROD_CODE,
    simulate: simulateMaxProd,
    input: [2, 3, -2, 4, -1],
    inputLabel: 'Your numbers (small ones)',
    parseInput: (t) => parseList(t, { min: -5, max: 5, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'explain',
    title: 'Circular arrays',
    body: [
      'In **Maximum Sum Circular Subarray**, the best subarray may wrap around the end. A wrapping subarray is "everything except a middle part", so its sum is **total - (the minimum subarray)**.',
      'Run Kadane twice: once for the max, once for the min. The answer is max(maxSubarray, total - minSubarray).',
      'Edge case: if every number is negative, total - min = 0 means "take nothing", which is not allowed. Then return maxSubarray.',
    ],
    code: ['best_max = kadane_max(nums)', 'best_min = kadane_min(nums)', 'if best_max < 0: return best_max          # all negative', 'return max(best_max, sum(nums) - best_min)'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    views: [arr([5, -3, 5], { label: 'circular nums' })],
    ask: { q: 'What is the maximum circular subarray sum?', options: opts(10, 7, 5, 2), answer: '10', why: 'Wrap around: [5, 5] (the last and first) = 10. total 7 - min subarray (-3) = 10.' },
  },
]);

const VARIANTS = P('Kadane variants', [
  {
    type: 'dryrun',
    title: 'Dry run: maximum sum with one deletion',
    intro: 'Two Kadanes running side by side: one where nothing is deleted, one where exactly one element has been deleted.',
    code: DELETE_CODE,
    simulate: simulateDelete,
    input: [1, -2, 0, 3],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { min: -9, max: 9, minLen: 2, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'dryrun',
    title: 'Dry run: buy and sell many times',
    intro: 'Best Time to Buy and Sell Stock II: take every rise.',
    code: RISE_CODE,
    simulate: simulateRise,
    input: [7, 1, 5, 6, 3, 6, 4],
    inputLabel: 'Prices',
    parseInput: (t) => parseList(t, { min: 0, max: 20, maxLen: 9 }),
    formatInput: listText,
  },
  {
    type: 'explain',
    title: 'K-concatenation maximum sum',
    body: [
      'The array is repeated k times. Do not build it (k can be 10⁵). Think about the cases:',
      '**k = 1:** plain Kadane. **k >= 2:** run Kadane on two copies (catches subarrays crossing the joint). If the total sum of one copy is positive, every extra copy in the middle adds it: answer = kadane(two copies) + (k - 2) × total.',
      'The answer can be the empty subarray (0), and must be returned modulo 10⁹ + 7. Use `long` in Java/C++.',
    ],
    code: ['best = kadane(nums * min(k, 2))      # allows empty: max with 0', 'if k > 2 and sum(nums) > 0:', '    best += (k - 2) * sum(nums)', 'return best % (10**9 + 7)'],
  },
]);

export default {
  id: 'kadane-s-algorithm',
  days: {
    15: [KADANE, PRODUCT],
    16: [VARIANTS],
  },
  uses: {
    'maximum-subarray': "Kadane's algorithm",
    'maximum-product-subarray': 'track hi and lo together',
    'maximum-sum-circular-subarray': 'max(Kadane, total - min subarray)',
    'maximum-subarray-sum-with-one-deletion': 'keep / skip running answers',
    'best-time-to-buy-and-sell-stock-ii': 'collect every rise',
    'k-concatenation-maximum-sum': 'Kadane on two copies + middle copies',
  },
};
