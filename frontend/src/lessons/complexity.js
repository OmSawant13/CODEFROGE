/*
 * Lesson: Time and space complexity (3 LPA, plan Day 4).
 * Big-O by counting how often the busiest line runs, brute force first, and trading memory
 * for speed with a set / map (a first look; hash maps get their own concept on Day 5).
 */
import { P, arr, vars, text, opts, parseList, parseNumber, parseListAndNumber, listText, markAll } from './_kit.js';

// ---------- dry runs ----------

const GROW_CODE = ['steps = 0', 'for i in range(n):', '    steps += 1            # runs n times', 'pairs = 0', 'for i in range(n):', '    for j in range(n):', '        pairs += 1        # runs n * n times'];
function simulateGrow(n) {
  const f = [{ line: 0, say: `n = ${n}. Let us count how many times each loop's inner line runs.`, views: [vars({ n, steps: 0, pairs: 0 })] }];
  f.push({ line: 2, say: `The first loop runs its line once for each i: ${n} times. steps = ${n}.`, views: [vars({ n, steps: n, pairs: 0 })] });
  for (let i = 0; i < n; i += 1) {
    const frame = { line: 6, say: `i = ${i}: the inner loop runs through all ${n} values of j, so pairs grows by ${n} to ${(i + 1) * n}.`, views: [vars({ n, i, steps: n, pairs: (i + 1) * n })] };
    if (i === 1 && n >= 3) {
      f.push({
        line: 4,
        say: `After i = 0 and i = 1, pairs is ${2 * n}. The outer loop will run ${n} times in total.`,
        views: [vars({ n, steps: n, pairs: 2 * n })],
        ask: { q: `When everything finishes, what will pairs be?`, options: opts(n * n, 2 * n, n, n * n + n), answer: String(n * n), why: `${n} outer rounds, each doing ${n} inner rounds: ${n} × ${n} = ${n * n}. That is why a loop inside a loop is O(n²).` },
      });
    }
    f.push(frame);
  }
  f.push({ line: 6, say: `Done. One loop: ${n} steps. Loop inside a loop: ${n * n} steps. Double n and the first doubles, but the second becomes 4 times bigger.`, views: [vars({ n, steps: n, pairs: n * n }), text(`O(n) = ${n}   vs   O(n²) = ${n * n}`)] });
  return f;
}

const BRUTE_CODE = ['for i in range(n):', '    for j in range(i + 1, n):', '        if nums[i] == nums[j]:', '            return True', 'return False'];
function simulateBrute(nums) {
  const n = nums.length;
  const f = [{ line: 0, say: 'Brute force: compare every pair (i, j) with j after i. Count the comparisons.', views: [arr(nums, { label: 'nums' }), vars({ comparisons: 0 })] }];
  let c = 0;
  let asked = false;
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      c += 1;
      const same = nums[i] === nums[j];
      const marks = { [i]: 'current', [j]: same ? 'new' : 'current' };
      const frame = { line: 2, say: `Compare nums[${i}] = ${nums[i]} with nums[${j}] = ${nums[j]}: ${same ? 'equal!' : 'different'}.`, views: [arr(nums, { label: 'nums', marks, pointers: { i, j } }), vars({ comparisons: c })] };
      if (!asked && j === n - 1 && i === 0 && n >= 3) {
        asked = true;
        f.push({
          line: 1,
          say: `i = 0 is about to make its last comparison. It compares with everyone after it: ${n - 1} comparisons in total.`,
          views: [arr(nums, { label: 'nums', pointers: { i: 0 } }), vars({ comparisons: c - 1 })],
          ask: { q: `In the worst case (no duplicate at all), how many comparisons does brute force make for ${n} numbers?`, options: opts((n * (n - 1)) / 2, n, n * n, n - 1), answer: String((n * (n - 1)) / 2), why: `(n-1) + (n-2) + ... + 1 = n(n-1)/2 = ${(n * (n - 1)) / 2}. That grows like n², so it is O(n²).`, hint: `i = 0 makes ${n - 1} comparisons, i = 1 makes ${n - 2}, and so on. Add them up.` },
        });
      }
      f.push(frame);
      if (same) {
        f.push({ line: 3, say: `Found a duplicate after ${c} comparisons. Return True.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'new', [j]: 'new' } }), vars({ comparisons: c }), text('True')] });
        return f;
      }
    }
  }
  f.push({ line: 4, say: `No pair was equal: ${c} comparisons for ${n} numbers. Return False.`, views: [arr(nums, { label: 'nums', marks: markAll(nums.map((_, k) => k), 'done') }), vars({ comparisons: c }), text('False')] });
  return f;
}

const SET_CODE = ['seen = set()', 'for x in nums:', '    if x in seen:', '        return True', '    seen.add(x)', 'return False'];
function simulateSeen(nums) {
  const f = [{ line: 0, say: 'A set is a bag that remembers values. Asking "is x in the bag?" takes about one step, no matter how big the bag is.', views: [arr(nums, { label: 'nums' }), arr([], { label: 'seen (set)', showIndex: false })] }];
  const seen = [];
  let asked = false;
  for (let i = 0; i < nums.length; i += 1) {
    const x = nums[i];
    const dup = seen.includes(x);
    const step = { line: 2, say: `x = ${x}. Is ${x} in seen? ${dup ? 'Yes!' : 'No.'}`, views: [arr(nums, { label: 'nums', marks: { ...markAll([...Array(i).keys()], 'done'), [i]: 'current' }, pointers: { x: i } }), arr(seen, { label: 'seen (set)', showIndex: false, marks: dup ? { [seen.indexOf(x)]: 'new' } : {} })] };
    if (dup && !asked) {
      asked = true;
      step.say = `x = ${x}. Look in the bag.`;
      step.ask = { q: `seen holds {${seen.join(', ')}}. Is ${x} a duplicate?`, options: opts('yes, return True', 'no, add it'), answer: 'yes, return True', why: `${x} is already in seen, so we have met it before.` };
    }
    f.push(step);
    if (dup) {
      f.push({ line: 3, say: `Duplicate found after looking at ${i + 1} numbers, each with a single set lookup.`, views: [text('True')] });
      return f;
    }
    seen.push(x);
    f.push({ line: 4, say: `Add ${x} to the bag.`, views: [arr(nums, { label: 'nums', marks: { ...markAll([...Array(i + 1).keys()], 'done') } }), arr(seen, { label: 'seen (set)', showIndex: false, marks: { [seen.length - 1]: 'new' } })] });
  }
  f.push({ line: 5, say: `Every number was new: one pass, n lookups. O(n) time, but O(n) extra memory for the set.`, views: [text('False')] });
  return f;
}

const TWO_SUM_CODE = ['seen = {}                     # value -> index', 'for i, x in enumerate(nums):', '    need = target - x', '    if need in seen:', '        return [seen[need], i]', '    seen[x] = i'];
function simulateTwoSum({ nums, k: target }) {
  const f = [{ line: 0, say: `For each number x we need its partner target - x. A map remembers every number we passed and WHERE it was.`, views: [arr(nums, { label: `nums (target = ${target})` }), vars({ seen: '{}' })] }];
  const seen = new Map();
  const show = () => `{${[...seen.entries()].map(([v, i]) => `${v}: ${i}`).join(', ')}}`;
  let asked = false;
  for (let i = 0; i < nums.length; i += 1) {
    const x = nums[i];
    const need = target - x;
    const has = seen.has(need);
    const views = [arr(nums, { label: `nums (target = ${target})`, marks: { [i]: 'current', ...(has ? { [seen.get(need)]: 'new' } : {}) }, pointers: { i } }), vars({ x, need, seen: show() })];
    if (!asked && i >= 1) {
      asked = true;
      f.push({ line: 3, say: `x = ${x}, so we need ${target} - ${x} = ${need}.`, views, ask: { q: `seen = ${show()}. Is ${need} in seen?`, options: opts(has ? 'yes' : 'no', has ? 'no' : 'yes'), answer: has ? 'yes' : 'no', why: has ? `${need} was at index ${seen.get(need)}, so the answer is [${seen.get(need)}, ${i}].` : `${need} has not appeared yet, so store ${x} and move on.` } });
    } else {
      f.push({ line: 3, say: `x = ${x}, need = ${need}. ${has ? `${need} is in seen at index ${seen.get(need)}!` : `${need} is not in seen yet.`}`, views });
    }
    if (has) {
      f.push({ line: 4, say: `Return [${seen.get(need)}, ${i}]: ${nums[seen.get(need)]} + ${x} = ${target}. One pass instead of checking every pair.`, views: [arr(nums, { label: 'nums', marks: { [seen.get(need)]: 'new', [i]: 'new' } }), text(`[${seen.get(need)}, ${i}]`)] });
      return f;
    }
    seen.set(x, i);
    f.push({ line: 5, say: `Remember ${x} at index ${i}.`, views: [arr(nums, { label: `nums (target = ${target})`, marks: { [i]: 'done' } }), vars({ seen: show() })] });
  }
  f.push({ line: 1, say: 'No pair adds up to the target (the real problem promises there is always one).', views: [vars({ seen: show() })] });
  return f;
}

const VOTE_CODE = ['candidate, count = None, 0', 'for x in nums:', '    if count == 0:', '        candidate = x', '    count += 1 if x == candidate else -1', 'return candidate'];
function simulateVote(nums) {
  const f = [{ line: 0, say: 'Imagine a fight: each different number knocks out one supporter of the current candidate. The majority has more than half, so it always survives.', views: [arr(nums, { label: 'nums' }), vars({ candidate: 'None', count: 0 })] }];
  let cand = null;
  let count = 0;
  let asked = false;
  nums.forEach((x, i) => {
    if (count === 0) {
      cand = x;
      f.push({ line: 3, say: `count is 0, so ${x} becomes the new candidate.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { x: i } }), vars({ candidate: cand, count })] });
    }
    const before = count;
    count += x === cand ? 1 : -1;
    const step = { line: 4, say: `x = ${x} ${x === cand ? 'supports' : 'fights'} candidate ${cand}: count ${before} -> ${count}.`, views: [arr(nums, { label: 'nums', marks: { [i]: x === cand ? 'done' : 'bad' }, pointers: { x: i } }), vars({ candidate: cand, count })] };
    if (!asked && x !== cand && before === 1) {
      asked = true;
      f.push({ line: 4, say: `x = ${x}, candidate = ${cand}, count = 1.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { x: i } }), vars({ candidate: cand, count: before })], ask: { q: `${x} is different from ${cand}. What is count after this step?`, options: opts(0, 2, 1, -1), answer: '0', why: 'A different number cancels one supporter: 1 - 1 = 0. The next number will become the new candidate.' } });
    }
    f.push(step);
  });
  f.push({ line: 5, say: `The survivor is ${cand}. Only two variables: O(n) time and O(1) extra space.`, views: [arr(nums, { label: 'nums' }), vars({ candidate: cand, count }), text(`Answer: ${cand}`)] });
  return f;
}

// ---------- syntax ----------

const SYN_SET_MAP = {
  type: 'syntax',
  title: 'Sets and maps in your language (a first look)',
  body: 'A **set** stores values with no duplicates and answers "is it there?" in about one step. A **map** stores key → value pairs. Day 5 covers them fully; this is enough for today.',
  code: {
    py: ['seen = set()', 'seen.add(7)', 'if 7 in seen: ...', '', 'pos = {}                # a dict (map)', 'pos[7] = 0              # key 7 -> value 0', 'if 7 in pos:', '    print(pos[7])'],
    java: ['Set<Integer> seen = new HashSet<>();', 'seen.add(7);', 'if (seen.contains(7)) { ... }', '', 'Map<Integer, Integer> pos = new HashMap<>();', 'pos.put(7, 0);                 // key 7 -> value 0', 'if (pos.containsKey(7)) {', '    System.out.println(pos.get(7));', '}'],
    cpp: ['unordered_set<int> seen;', 'seen.insert(7);', 'if (seen.count(7)) { ... }', '', 'unordered_map<int, int> pos;', 'pos[7] = 0;                    // key 7 -> value 0', 'if (pos.count(7)) {', '    cout << pos[7] << endl;', '}'],
    js: ['const seen = new Set();', 'seen.add(7);', 'if (seen.has(7)) { ... }', '', 'const pos = new Map();', 'pos.set(7, 0);                 // key 7 -> value 0', 'if (pos.has(7)) {', '    console.log(pos.get(7));', '}'],
  },
  notes: {
    py: { 2: '`in` on a set or dict takes about one step. On a list it walks the whole list: O(n).' },
    java: { 0: '`Integer`, not `int`: collections hold objects.', 2: '`contains` takes about one step.' },
    cpp: { 0: '`unordered_set` is the fast (hash) one. Plain `set` is sorted and slower (log n).', 2: '`count` returns 1 if present, 0 if not.' },
    js: { 0: 'Use `Set` and `Map`, not plain objects, when keys are numbers.', 2: '`has` takes about one step.' },
  },
};

// ---------- the lesson ----------

const BIG_O = P('How fast is your code? Big-O', [
  {
    type: 'story',
    title: 'Finding a name in a register',
    body: [
      'Your class register has 60 names. Checking them one by one takes up to 60 looks. A school register with 6,000 names takes up to 6,000. The work **grows in step with** the number of names.',
      'Programmers do not measure speed in seconds (that depends on the computer). They ask: **if the input gets bigger, how fast does the work grow?** That is **time complexity**, written in **Big-O**.',
      'Checking every name is **O(n)**: n names, about n steps.',
    ],
    note: 'Big-O = how work grows',
  },
  {
    type: 'explain',
    title: 'How to find the Big-O of code',
    body: [
      '**1.** Find the line that runs the most times (usually the innermost one).',
      '**2.** Count how many times it runs, as a formula in n (the input size).',
      '**3.** Keep only the biggest part and drop constant numbers: `3n + 5` becomes **O(n)**, `n²/2 + n` becomes **O(n²)**.',
      'A loop over the array is O(n). A loop inside a loop over the same array is O(n²). A step that does not depend on n (like `x = nums[0]`) is O(1).',
    ],
    code: ['x = nums[0]                # O(1): one step', '', 'for x in nums: ...         # O(n)', '', 'for i in range(n):         # O(n²)', '    for j in range(n): ...', '', 'while n > 1: n //= 2       # O(log n): halves each time'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: one loop vs a loop inside a loop',
    intro: 'Pick n and watch both counters. Try n = 3, then n = 6: the nested loop explodes.',
    code: GROW_CODE,
    simulate: simulateGrow,
    input: 4,
    inputLabel: 'n (1 to 10)',
    parseInput: (t) => parseNumber(t, { min: 1, max: 10 }),
    formatInput: String,
  },
  {
    type: 'explain',
    title: 'The constraints tell you what is fast enough',
    body: [
      'A judge runs roughly **10⁸ simple steps per second** (100 million). Every problem lists constraints like `1 <= n <= 10⁵`. Plug n into your Big-O:',
      'With n = 10⁵, O(n²) = 10¹⁰ steps: about 100 seconds, **Time Limit Exceeded**. O(n log n) is about 1.7 million steps: instant.',
      'So before coding, read the constraints and ask: "which Big-O fits?" Small n (≤ 20) even allows O(2ⁿ).',
    ],
    code: ['n ≤ 10       ->  O(n!) or O(2ⁿ) is fine', 'n ≤ 20       ->  O(2ⁿ)', 'n ≤ 500      ->  O(n³)', 'n ≤ 5,000    ->  O(n²)', 'n ≤ 10⁶      ->  O(n log n) or O(n)', 'n ≤ 10⁹      ->  O(log n) or O(1)'],
    note: '~10⁸ steps per second',
  },
  {
    type: 'quiz',
    title: 'Quick check',
    code: ['for i in range(n):', '    for j in range(5):', '        total += nums[i] * j'],
    ask: { q: 'What is the time complexity?', options: opts('O(n)', 'O(n²)', 'O(5n²)', 'O(1)'), answer: 'O(n)', why: 'The inner loop always runs 5 times, not n times. 5n steps, drop the constant: O(n).', hint: 'How many times does the inner loop run? Does it depend on n?' },
  },
]);

const BRUTE_THEN_OPTIMISE = P('Brute force first, then optimise', [
  {
    type: 'story',
    title: 'Two ways to spot a repeated face',
    body: [
      'At a party, you want to know if anyone came twice. **Slow way:** compare every guest with every other guest. **Smart way:** keep a guest book; when someone arrives, check the book, then write their name in.',
      'In interviews, always say the slow (brute force) idea first. It proves you understand the problem. Then improve it, and say **what you traded**: the guest book costs memory.',
    ],
    note: 'slow + correct, then fast',
  },
  {
    type: 'dryrun',
    title: 'Dry run: brute force compares every pair',
    intro: 'Contains Duplicate, the slow way. Try numbers with no repeats to see the worst case.',
    code: BRUTE_CODE,
    simulate: simulateBrute,
    input: [4, 1, 7, 3, 7],
    inputLabel: 'Your numbers (2 to 6 of them)',
    parseInput: (t) => parseList(t, { minLen: 2, maxLen: 6 }),
    formatInput: listText,
  },
  SYN_SET_MAP,
  {
    type: 'dryrun',
    title: 'Dry run: the guest book (a set)',
    intro: 'Same problem in one pass. Each number is checked against the set and then added.',
    code: SET_CODE,
    simulate: simulateSeen,
    input: [4, 1, 7, 3, 7],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { minLen: 1, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'Searching a list instead of a set',
    body: [
      '`x in some_list` (or `list.contains(x)` in Java, `includes` in JS) looks at every element: O(n). Inside a loop that makes the whole thing O(n²) again, even though it looks like one loop.',
      'Use a set or map whenever you need "have I seen this?" inside a loop.',
    ],
    wrong: { py: ['seen = []', 'for x in nums:', '    if x in seen: ...      # walks the list: O(n)', '    seen.append(x)'], java: ['List<Integer> seen = new ArrayList<>();', 'for (int x : nums) {', '    if (seen.contains(x)) ...   // O(n) each time', '    seen.add(x);', '}'], cpp: ['vector<int> seen;', 'for (int x : nums) {', '    if (find(seen.begin(), seen.end(), x) != seen.end()) ...  // O(n)', '    seen.push_back(x);', '}'], js: ['const seen = [];', 'for (const x of nums) {', '    if (seen.includes(x)) ...    // O(n) each time', '    seen.push(x);', '}'] },
    right: { py: ['seen = set()', 'for x in nums:', '    if x in seen: ...      # about one step', '    seen.add(x)'], java: ['Set<Integer> seen = new HashSet<>();', 'for (int x : nums) {', '    if (seen.contains(x)) ...   // about one step', '    seen.add(x);', '}'], cpp: ['unordered_set<int> seen;', 'for (int x : nums) {', '    if (seen.count(x)) ...       // about one step', '    seen.insert(x);', '}'], js: ['const seen = new Set();', 'for (const x of nums) {', '    if (seen.has(x)) ...         // about one step', '    seen.add(x);', '}'] },
  },
]);

const MEMORY_FOR_SPEED = P('Trading memory for speed', [
  {
    type: 'explain',
    title: 'Space complexity',
    body: [
      '**Space complexity** counts the extra memory your code uses as n grows (not counting the input itself).',
      'A few variables: **O(1)** space. A set or map that may hold every element: **O(n)** space. A 2D table of n × n: **O(n²)** space.',
      'The guest-book trick turned O(n²) time into O(n) time by paying O(n) space. That trade is the most common optimisation in coding rounds.',
    ],
    code: ['# brute force        time O(n²)   space O(1)', '# set / map          time O(n)    space O(n)', '# sort first         time O(n log n)  space O(1) or O(n)'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: Two Sum with a map',
    intro: 'For each x, the partner we need is `target - x`. The map remembers each value and its index, so finding the partner takes one step. Try `3 2 4 | 6`.',
    code: TWO_SUM_CODE,
    simulate: simulateTwoSum,
    input: { nums: [2, 7, 11, 15], k: 9 },
    inputLabel: 'numbers | target',
    parseInput: (t) => parseListAndNumber(t, { minLen: 2, maxLen: 7 }, { min: -99, max: 199 }),
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: majority with O(1) space',
    intro: 'Majority Element can be done with a counting map (O(n) space). This voting trick needs only two variables. It works because the majority appears more than n/2 times. Try your own input, keeping one number in the majority.',
    code: VOTE_CODE,
    simulate: simulateVote,
    input: [2, 2, 1, 1, 1, 2, 2],
    inputLabel: 'Numbers (one value must appear more than half the time)',
    parseInput: (t) => {
      const r = parseList(t, { minLen: 1, maxLen: 9 });
      if (!r.ok) return r;
      const counts = {};
      r.value.forEach((x) => { counts[x] = (counts[x] || 0) + 1; });
      return Object.values(counts).some((c) => c > r.value.length / 2) ? r : { ok: false, error: 'One value must appear more than half of the time.' };
    },
    formatInput: listText,
  },
  {
    type: 'quiz',
    title: 'Quick check',
    ask: { q: 'n is up to 10⁵. Your idea compares every pair. What should you expect?', options: opts('Time Limit Exceeded', 'Accepted', 'Wrong Answer', 'Memory Limit Exceeded'), answer: 'Time Limit Exceeded', why: 'Every pair is about n²/2 = 5 × 10⁹ steps, far more than 10⁸ per second. Use a set/map or sorting.' },
  },
]);

export default {
  id: 'time-and-space-complexity',
  days: { 4: [BIG_O, BRUTE_THEN_OPTIMISE, MEMORY_FOR_SPEED] },
  uses: {
    'two-sum': 'a map from value to index',
    'contains-duplicate': 'a set of seen values',
    'majority-element': 'counting, or the voting trick',
  },
};
