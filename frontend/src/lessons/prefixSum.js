/*
 * Lesson: Prefix sum (3 LPA, plan Days 13-14).
 * Range sums in O(1), prefix sum + hash map to count subarrays (works with negatives), and
 * prefix / suffix products.
 */
import { P, arr, vars, text, opts, parseList, parseListAndNumber, listText, markRange } from './_kit.js';

const showMap = (m) => `{${[...m.entries()].map(([k, v]) => `${k}: ${v}`).join(', ')}}`;

// ---------- Day 13 ----------

const BUILD_CODE = ['pre = [0] * (n + 1)', 'for i in range(n):', '    pre[i + 1] = pre[i] + nums[i]', '', 'def range_sum(i, j):              # nums[i..j]', '    return pre[j + 1] - pre[i]'];
function simulateBuild(nums) {
  const n = nums.length;
  const pre = new Array(n + 1).fill(0);
  const f = [{ line: 0, say: `pre[i] = the sum of the first i numbers. pre has n + 1 = ${n + 1} boxes; pre[0] = 0 (the sum of nothing).`, views: [arr(nums, { label: 'nums' }), arr(pre, { label: 'pre' })] }];
  let asked = false;
  for (let i = 0; i < n; i += 1) {
    const v = pre[i] + nums[i];
    if (!asked && i === 2) {
      asked = true;
      f.push({ line: 2, say: `pre[${i}] = ${pre[i]} and nums[${i}] = ${nums[i]}.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' } }), arr(pre, { label: 'pre', marks: { [i]: 'current' } })], ask: { q: `What is pre[${i + 1}]?`, options: opts(v, pre[i], nums[i], v + 1), answer: String(v), why: `pre[${i + 1}] = pre[${i}] + nums[${i}] = ${pre[i]} + ${nums[i]} = ${v}: the sum of the first ${i + 1} numbers.` } });
    }
    pre[i + 1] = v;
    f.push({ line: 2, say: `pre[${i + 1}] = pre[${i}] + nums[${i}] = ${pre[i]} + ${nums[i]} = ${v}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, i, 'done'), [i]: 'current' } }), arr(pre, { label: 'pre', marks: { [i + 1]: 'new' } })] });
  }
  const i = Math.min(1, n - 1);
  const j = n - 1;
  const ans = pre[j + 1] - pre[i];
  f.push({ line: 5, say: `Sum of nums[${i}..${j}] = pre[${j + 1}] - pre[${i}] = ${pre[j + 1]} - ${pre[i]} = ${ans}. Everything before index ${i} cancels out. Any range in O(1)!`, views: [arr(nums, { label: 'nums', marks: markRange(i, j, 'current') }), arr(pre, { label: 'pre', marks: { [j + 1]: 'new', [i]: 'bad' } }), text(`sum(${i}, ${j}) = ${ans}`)] });
  return f;
}

const PIVOT_CODE = ['total = sum(nums); left = 0', 'for i, x in enumerate(nums):', '    right = total - left - x', '    if left == right: return i', '    left += x', 'return -1'];
function simulatePivot(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  const f = [{ line: 0, say: `total = ${total}. At each index, the right side is total - left - nums[i]. No second loop needed.`, views: [arr(nums, { label: 'nums' }), vars({ total, left })] }];
  let asked = false;
  for (let i = 0; i < nums.length; i += 1) {
    const right = total - left - nums[i];
    const views = [arr(nums, { label: 'nums', marks: { ...markRange(0, i - 1, 'done'), [i]: 'current', ...markRange(i + 1, nums.length - 1, 'dim') }, pointers: { i } }), vars({ left, 'nums[i]': nums[i], right })];
    if (!asked && i === 1) {
      asked = true;
      f.push({ line: 2, say: `i = ${i}: left = ${left}.`, views, ask: { q: `total = ${total}, left = ${left}, nums[i] = ${nums[i]}. What is right?`, options: opts(right, total - left, total - nums[i], left), answer: String(right), why: `right = ${total} - ${left} - ${nums[i]} = ${right}.` } });
    }
    f.push({ line: 3, say: `i = ${i}: left ${left}, right ${right}. ${left === right ? 'Equal: pivot found!' : 'Not equal.'}`, views });
    if (left === right) {
      f.push({ line: 3, say: `Pivot index ${i}.`, views: [text(`Answer: ${i}`)] });
      return f;
    }
    left += nums[i];
  }
  f.push({ line: 5, say: 'No index balances the two sides.', views: [text('Answer: -1')] });
  return f;
}

const COUNTK_CODE = ['count = {0: 1}             # prefix sum 0 seen once', 'pre = ans = 0', 'for x in nums:', '    pre += x', '    ans += count.get(pre - k, 0)', '    count[pre] = count.get(pre, 0) + 1', 'return ans'];
function simulateCountK({ nums, k }) {
  const count = new Map([[0, 1]]);
  let pre = 0;
  let ans = 0;
  const f = [{ line: 0, say: `A subarray i..j sums to k when pre[j] - pre[i] = k, that is, when an EARLIER prefix equals pre - k. The map counts how often each prefix sum has appeared. It starts with {0: 1} for the empty prefix.`, views: [arr(nums, { label: `nums (k = ${k})` }), vars({ pre, ans, count: showMap(count) })] }];
  let asked = false;
  nums.forEach((x, i) => {
    pre += x;
    const found = count.get(pre - k) || 0;
    const views = [arr(nums, { label: `nums (k = ${k})`, marks: { ...markRange(0, i - 1, 'done'), [i]: 'current' } }), vars({ pre, 'pre - k': pre - k, ans, count: showMap(count) })];
    if (!asked && found > 0) {
      asked = true;
      f.push({ line: 4, say: `x = ${x}, so pre = ${pre}. We look for earlier prefixes equal to ${pre} - ${k} = ${pre - k}.`, views, ask: { q: `count = ${showMap(count)}. How many subarrays ending here sum to ${k}?`, options: opts(found, 0, found + 1, pre), answer: String(found), why: `Prefix ${pre - k} appeared ${found} time${found === 1 ? '' : 's'}. Each one is a start point of a subarray summing to ${k} that ends at index ${i}.` } });
    }
    ans += found;
    f.push({ line: 4, say: `pre = ${pre}. Earlier prefixes equal to ${pre - k}: ${found}. ans = ${ans}.`, views: [views[0], vars({ pre, ans, count: showMap(count) })] });
    count.set(pre, (count.get(pre) || 0) + 1);
    f.push({ line: 5, say: `Record prefix ${pre}.`, views: [views[0], vars({ pre, ans, count: showMap(count) })] });
  });
  f.push({ line: 6, say: `${ans} subarray${ans === 1 ? '' : 's'} sum to ${k}. One pass, and negative numbers are fine.`, views: [text(`Answer: ${ans}`)] });
  return f;
}

// ---------- Day 14 ----------

const PROD_CODE = ['out = [1] * n', 'left = 1', 'for i in range(n):', '    out[i] = left; left *= nums[i]       # product of everything before i', 'right = 1', 'for i in range(n - 1, -1, -1):', '    out[i] *= right; right *= nums[i]    # times everything after i'];
function simulateProd(nums) {
  const n = nums.length;
  const out = new Array(n).fill(1);
  const f = [{ line: 0, say: 'The answer at i = (product of everything LEFT of i) × (product of everything RIGHT of i). No division needed, so zeros are fine.', views: [arr(nums, { label: 'nums' }), arr(out, { label: 'out' })] }];
  let left = 1;
  for (let i = 0; i < n; i += 1) {
    out[i] = left;
    f.push({ line: 3, say: `Left pass, i = ${i}: everything before it multiplies to ${left}, so out[${i}] = ${left}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, i - 1, 'done'), [i]: 'current' } }), arr(out, { label: 'out', marks: { [i]: 'new' } }), vars({ left })] });
    left *= nums[i];
  }
  let right = 1;
  let asked = false;
  for (let i = n - 1; i >= 0; i -= 1) {
    const nv = out[i] * right;
    if (!asked && i === n - 2) {
      asked = true;
      f.push({ line: 6, say: `Right pass, i = ${i}: out[${i}] is ${out[i]} (the left part), and everything after it multiplies to ${right}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(i + 1, n - 1, 'done'), [i]: 'current' } }), arr(out, { label: 'out', marks: { [i]: 'current' } }), vars({ right })], ask: { q: `What is out[${i}] after this step?`, options: opts(nv, out[i], right, nv + 1), answer: String(nv), why: `${out[i]} × ${right} = ${nv}: the product of everything except nums[${i}].` } });
    }
    out[i] = nv;
    f.push({ line: 6, say: `Right pass, i = ${i}: multiply by the right product ${right}. out[${i}] = ${nv}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(i + 1, n - 1, 'done'), [i]: 'current' } }), arr(out, { label: 'out', marks: { [i]: 'new' } }), vars({ right })] });
    right *= nums[i];
  }
  f.push({ line: 6, say: 'Two passes, O(n), and no extra arrays besides the answer.', views: [text(`[${out.join(', ')}]`)] });
  return f;
}

const BAL_CODE = ['first = {0: -1}               # balance 0 before index 0', 'bal = best = 0', 'for i, x in enumerate(nums):', '    bal += 1 if x == 1 else -1', '    if bal in first: best = max(best, i - first[bal])', '    else: first[bal] = i'];
function simulateBalance(nums) {
  const first = new Map([[0, -1]]);
  let bal = 0;
  let best = 0;
  const f = [{ line: 0, say: 'Count 1 as +1 and 0 as -1. Equal numbers of 0s and 1s = a sum of 0 = the same running balance at both ends. Remember the FIRST index of each balance to get the longest stretch.', views: [arr(nums, { label: 'nums' }), vars({ bal, best, first: showMap(first) })] }];
  let asked = false;
  nums.forEach((x, i) => {
    bal += x === 1 ? 1 : -1;
    const seen = first.has(bal);
    const len = seen ? i - first.get(bal) : 0;
    const views = [arr(nums, { label: 'nums', marks: seen ? markRange(first.get(bal) + 1, i, 'current') : { [i]: 'current' } }), vars({ bal, best, first: showMap(first) })];
    if (!asked && seen && len > 0) {
      asked = true;
      f.push({ line: 4, say: `i = ${i}: balance ${bal}. We saw balance ${bal} first at index ${first.get(bal)}.`, views, ask: { q: 'How long is the balanced stretch between them?', options: opts(len, len + 1, i, first.get(bal) + 1), answer: String(len), why: `From index ${first.get(bal) + 1} to ${i}: ${i} - (${first.get(bal)}) = ${len} numbers with equal 0s and 1s.` } });
    }
    if (seen) best = Math.max(best, len);
    else first.set(bal, i);
    f.push({ line: seen ? 4 : 5, say: seen ? `Balance ${bal} seen at ${first.get(bal)}: length ${len}. best = ${best}.` : `Balance ${bal} is new: remember index ${i}.`, views: [views[0], vars({ bal, best, first: showMap(first) })] });
  });
  f.push({ line: 4, say: `Longest balanced subarray: ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

// ---------- syntax ----------

const SYN_PREFIX = {
  type: 'syntax',
  title: 'Building a prefix array in your language',
  code: {
    py: ['pre = [0] * (len(nums) + 1)', 'for i in range(len(nums)):', '    pre[i + 1] = pre[i] + nums[i]', 'total = pre[j + 1] - pre[i]        # nums[i..j]'],
    java: ['int[] pre = new int[nums.length + 1];', 'for (int i = 0; i < nums.length; i++) {', '    pre[i + 1] = pre[i] + nums[i];', '}', 'int total = pre[j + 1] - pre[i];    // nums[i..j]'],
    cpp: ['vector<int> pre(nums.size() + 1, 0);', 'for (int i = 0; i < nums.size(); i++) {', '    pre[i + 1] = pre[i] + nums[i];', '}', 'int total = pre[j + 1] - pre[i];    // nums[i..j]'],
    js: ['const pre = new Array(nums.length + 1).fill(0);', 'for (let i = 0; i < nums.length; i++) {', '    pre[i + 1] = pre[i] + nums[i];', '}', 'const total = pre[j + 1] - pre[i];  // nums[i..j]'],
  },
  notes: {
    py: { 0: 'One extra box so that pre[0] = 0 and no special case is needed for ranges starting at 0.' },
    java: { 0: 'Sums can grow past 2.1 billion with big inputs: use `long[]` then.' },
    cpp: { 0: 'Use `vector<long long>` if the sums can be large.' },
    js: { 0: 'Numbers are exact up to about 9 × 10^15.' },
  },
};

const SYN_COUNTK = {
  type: 'syntax',
  title: 'Prefix sum + map in your language',
  code: {
    py: ['count = {0: 1}', 'pre = ans = 0', 'for x in nums:', '    pre += x', '    ans += count.get(pre - k, 0)', '    count[pre] = count.get(pre, 0) + 1', 'return ans'],
    java: ['Map<Integer, Integer> count = new HashMap<>();', 'count.put(0, 1);', 'int pre = 0, ans = 0;', 'for (int x : nums) {', '    pre += x;', '    ans += count.getOrDefault(pre - k, 0);', '    count.merge(pre, 1, Integer::sum);', '}', 'return ans;'],
    cpp: ['unordered_map<int, int> count;', 'count[0] = 1;', 'int pre = 0, ans = 0;', 'for (int x : nums) {', '    pre += x;', '    if (count.count(pre - k)) ans += count[pre - k];', '    count[pre]++;', '}', 'return ans;'],
    js: ['const count = new Map([[0, 1]]);', 'let pre = 0, ans = 0;', 'for (const x of nums) {', '    pre += x;', '    ans += count.get(pre - k) ?? 0;', '    count.set(pre, (count.get(pre) ?? 0) + 1);', '}', 'return ans;'],
  },
  notes: {
    py: { 4: 'Look up BEFORE recording the current prefix, or k = 0 would count an empty subarray.' },
    java: { 6: '`merge(pre, 1, Integer::sum)` adds 1 to the count of pre.' },
    cpp: { 5: 'Check with `count()` first so the lookup does not create a key.' },
    js: { 0: 'A Map built from [key, value] pairs.' },
  },
};

// ---------- the lesson ----------

const RANGES = P('Prefix sums: any range in one step', [
  {
    type: 'story',
    title: 'The odometer trick',
    body: [
      'A car\'s odometer shows the total kilometres since it was new. To know how far you drove between Monday and Friday, you do not add up each day: you subtract Monday\'s reading from Friday\'s.',
      'A **prefix sum** array is an odometer for an array: pre[i] is the sum of the first i numbers. Then the sum of nums[i..j] is just **pre[j + 1] - pre[i]**.',
      'Build it once in O(n); after that every range sum costs O(1). Great when there are many range questions.',
    ],
    views: [arr([3, 1, 4, 1, 5], { label: 'nums' }), arr([0, 3, 4, 8, 9, 14], { label: 'pre (odometer readings)' })],
    caption: 'Sum of nums[1..3] = pre[4] - pre[1] = 9 - 3 = 6 (1 + 4 + 1).',
    note: 'sum(i..j) = pre[j+1] - pre[i]',
  },
  {
    type: 'dryrun',
    title: 'Dry run: build it, then ask a range',
    code: BUILD_CODE,
    simulate: simulateBuild,
    input: [3, 1, 4, 1, 5],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { minLen: 2, maxLen: 8 }),
    formatInput: listText,
  },
  SYN_PREFIX,
  {
    type: 'dryrun',
    title: 'Dry run: pivot index',
    intro: 'Where is the left sum equal to the right sum? Using the total, the right side is known instantly. Try `2 1 -1`.',
    code: PIVOT_CODE,
    simulate: simulatePivot,
    input: [1, 7, 3, 6, 5, 6],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'Off by one in the prefix array',
    body: [
      'With `pre` of size n + 1, the sum of nums[i..j] is `pre[j + 1] - pre[i]`, not `pre[j] - pre[i]` (that misses nums[j]) and not `pre[j] - pre[i - 1]` (crashes when i = 0).',
      'Test the formula on a one-element range: nums[2..2] must be pre[3] - pre[2] = nums[2].',
    ],
    wrong: ['return pre[j] - pre[i]          # misses nums[j]'],
    right: ['return pre[j + 1] - pre[i]'],
  },
]);

const COUNTING = P('Prefix sum + hash map: counting subarrays', [
  {
    type: 'explain',
    title: 'Why a map?',
    body: [
      'We want the number of subarrays with sum exactly k. A subarray ending at j and starting after i has sum **pre[j] - pre[i]**. We need that to be k, so we need an earlier prefix equal to **pre[j] - k**.',
      'While walking, keep a map: prefix sum → how many times we have seen it. At each step, add `count[pre - k]` to the answer.',
      'Unlike the sliding window, this works with **negative numbers**. That is why Day 11 said: negatives + sums = prefix sum + map.',
    ],
    views: [arr([1, 2, 3], { label: 'nums (k = 3)' }), arr([0, 1, 3, 6], { label: 'prefix sums seen' })],
    caption: 'At prefix 3 we look for 3 - 3 = 0 (seen once: [1, 2]); at prefix 6 we look for 3 (seen once: [3]). Answer 2.',
  },
  {
    type: 'dryrun',
    title: 'Dry run: subarray sum equals k',
    intro: 'Try `1 -1 1 -1 1 | 0` to see negatives and k = 0 working.',
    code: COUNTK_CODE,
    simulate: simulateCountK,
    input: { nums: [1, 2, 1, -1, 2], k: 3 },
    inputLabel: 'numbers | k',
    parseInput: (t) => parseListAndNumber(t, { min: -9, max: 9, maxLen: 8 }, { min: -20, max: 40 }),
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  SYN_COUNTK,
  {
    type: 'mistake',
    title: 'Forgetting the {0: 1} start',
    body: [
      'Subarrays that start at index 0 have no "earlier prefix" unless we count the empty prefix (sum 0) once at the start.',
      'Without it, `nums = [3], k = 3` returns 0 instead of 1.',
    ],
    wrong: ['count = {}'],
    right: ['count = {0: 1}'],
  },
]);

const PRODUCTS = P('Prefix and suffix products', [
  {
    type: 'story',
    title: 'Everyone except you',
    body: [
      'In a team photo, each person asks: "what do all the OTHER people multiply to?" Dividing the total by your own number fails if someone is 0 (and division is not allowed in the problem).',
      'Instead: walk left to right, giving each person the product of everyone before them. Then walk right to left, multiplying by the product of everyone after them. That is a **prefix product** times a **suffix product**.',
    ],
    views: [arr([1, 2, 3, 4], { label: 'nums' }), arr([24, 12, 8, 6], { label: 'answer' })],
  },
  {
    type: 'dryrun',
    title: 'Dry run: product of array except self',
    intro: 'Try with a zero: `-1 1 0 -3 3`.',
    code: PROD_CODE,
    simulate: simulateProd,
    input: [1, 2, 3, 4],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { min: -5, max: 5, minLen: 2, maxLen: 6 }),
    formatInput: listText,
  },
  {
    type: 'dryrun',
    title: 'Dry run: longest stretch with equal 0s and 1s',
    intro: 'Turn the question into a prefix sum by counting 0 as -1. Then "sum 0" means "same balance twice", and the FIRST time we saw each balance gives the longest stretch.',
    code: BAL_CODE,
    simulate: simulateBalance,
    input: [0, 1, 1, 0, 1, 1, 0, 0],
    inputLabel: '0s and 1s',
    parseInput: (t) => parseList(t, { min: 0, max: 1, maxLen: 10 }),
    formatInput: listText,
  },
  {
    type: 'explain',
    title: 'Same trick with remainders',
    body: [
      '**Continuous Subarray Sum** asks for a subarray (length at least 2) whose sum is a multiple of k. Two prefixes with the **same remainder mod k** differ by a multiple of k.',
      'So store the first index of each `pre % k`, starting with {0: -1}, and check whether a remainder repeats at least 2 positions later.',
      'The pattern is always the same: **find what must be equal between two prefixes, and use it as the map key.**',
    ],
    code: ['first = {0: -1}; pre = 0', 'for i, x in enumerate(nums):', '    pre = (pre + x) % k', '    if pre in first:', '        if i - first[pre] >= 2: return True', '    else:', '        first[pre] = i', 'return False'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    ask: { q: 'k = 6. Two prefix sums are 23 and 47. Is the subarray between them a multiple of 6?', options: opts('yes', 'no'), answer: 'yes', why: '23 % 6 = 5 and 47 % 6 = 5. Same remainder, so 47 - 23 = 24 is a multiple of 6.' },
  },
]);

export default {
  id: 'prefix-sum',
  days: {
    13: [RANGES, COUNTING],
    14: [PRODUCTS],
  },
  uses: {
    'range-sum-query-immutable': 'a prefix array, sum = pre[j+1] - pre[i]',
    'find-pivot-index': 'total - left - nums[i]',
    'subarray-sum-equals-k': 'prefix sum + a map of counts',
    'product-of-array-except-self': 'prefix and suffix products',
    'contiguous-array': '0 as -1, first index of each balance',
    'continuous-subarray-sum': 'first index of each remainder',
  },
};
