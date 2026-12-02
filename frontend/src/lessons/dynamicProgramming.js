/*
 * Lesson: Dynamic programming (25+ LPA, plan Days 48-53).
 * Turning overlapping recursion into a DP table: 1D (Stairs, House Robber), 0/1 Knapsack
 * (backward loop) vs Unbounded Knapsack (Coin Change, outer coins for combinations),
 * 2D tables (LCS, Edit Distance, Grids), state-machine stocks and Maximal Square.
 */
import { P, arr, grid, vars, text, opts, parseList, parseListAndNumber, parseNumber, parseWord, listText, markRange } from './_kit.js';

// ---------- Day 48 ----------

const STAIRS_CODE = [
  'dp = [0] * (n + 1)',
  'dp[0], dp[1] = 1, 1',
  'for i in range(2, n + 1):',
  '    dp[i] = dp[i - 1] + dp[i - 2]',
  'return dp[n]',
];
function simulateStairs(n) {
  const dp = new Array(n + 1).fill(null);
  dp[0] = 1;
  if (n >= 1) dp[1] = 1;
  const f = [{ line: 1, say: `Base cases: dp[0] = 1 (one way to stay at ground), dp[1] = 1 (one 1-step).`, views: [arr(dp, { label: 'dp (ways to reach step i)', marks: { 0: 'done', ...(n >= 1 ? { 1: 'done' } : {}) } })] }];
  let asked = false;
  for (let i = 2; i <= n; i += 1) {
    if (!asked && i === 3) {
      asked = true;
      f.push({
        line: 3,
        say: `To land on step ${i}, your LAST jump came either from step ${i - 1} (+1) or step ${i - 2} (+2).`,
        views: [arr(dp, { label: 'dp', marks: { [i - 1]: 'current', [i - 2]: 'current' }, pointers: { i } }), vars({ 'dp[i-1]': dp[i - 1], 'dp[i-2]': dp[i - 2] })],
        ask: {
          q: `How many ways reach step ${i}?`,
          options: opts(dp[i - 1] + dp[i - 2], dp[i - 1] * dp[i - 2], dp[i - 1] + 1),
          answer: String(dp[i - 1] + dp[i - 2]),
          why: `Add the two mutually exclusive previous steps: ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i - 1] + dp[i - 2]}.`,
        },
      });
    }
    dp[i] = dp[i - 1] + dp[i - 2];
    f.push({ line: 3, say: `dp[${i}] = dp[${i - 1}] + dp[${i - 2}] = ${dp[i]}.`, views: [arr(dp, { label: 'dp', marks: { ...markRange(0, i - 1, 'done'), [i]: 'new' } })] });
  }
  f.push({ line: 4, say: `Ways to reach step ${n}: ${dp[n]}.`, views: [text(`Answer: ${dp[n]}`)] });
  return f;
}

// ---------- Day 49 ----------

const ROB_CODE = [
  'prev2 = prev1 = 0',
  'for x in nums:',
  '    cur = max(prev1, prev2 + x)    # skip x, or rob x + best two back',
  '    prev2, prev1 = prev1, cur',
  'return prev1',
];
function simulateRobber(nums) {
  const dp = [];
  let p2 = 0;
  let p1 = 0;
  const f = [{ line: 0, say: 'At each house: either SKIP it (keep prev1) or ROB it (x + prev2 from two houses ago, since adjacent houses trigger the alarm).', views: [arr(nums, { label: 'house cash (nums)' }), vars({ prev2: 0, prev1: 0 })] }];
  let asked = false;
  nums.forEach((x, i) => {
    const rob = p2 + x;
    const skip = p1;
    const cur = Math.max(skip, rob);
    if (!asked && i === 2) {
      asked = true;
      f.push({
        line: 2,
        say: `House ${i} holds $${x}.`,
        views: [arr(nums, { label: 'house cash', marks: { [i]: 'current' }, pointers: { i } }), vars({ 'skip (prev1)': skip, 'rob (prev2 + x)': rob })],
        ask: {
          q: `Should we rob house ${i} ($${x} + $${p2} = $${rob}) or skip it ($${skip})?`,
          options: opts(rob > skip ? `rob ($${rob})` : `skip ($${skip})`, rob > skip ? `skip ($${skip})` : `rob ($${rob})`),
          answer: rob > skip ? `rob ($${rob})` : `skip ($${skip})`,
          why: `Take max(skip=${skip}, rob=${rob}) = ${cur}.`,
        },
      });
    }
    p2 = p1;
    p1 = cur;
    dp.push(cur);
    f.push({ line: 3, say: `House ${i} ($${x}): max(skip ${skip}, rob ${rob}) = ${cur}.`, views: [arr(nums, { label: 'house cash', marks: { [i]: 'current' } }), arr(dp, { label: 'best cash up to i', marks: { [i]: 'new' } })] });
  });
  f.push({ line: 4, say: `Maximum loot without adjacent houses: ${p1}.`, views: [text(`Answer: ${p1}`)] });
  return f;
}

// ---------- Day 50 ----------

const COIN_CODE = [
  'dp = [inf] * (amount + 1); dp[0] = 0',
  'for a in range(1, amount + 1):',
  '    for c in coins:',
  '        if a - c >= 0:',
  '            dp[a] = min(dp[a], 1 + dp[a - c])',
  'return dp[amount] if dp[amount] < inf else -1',
];
function simulateCoins({ nums: coins, k: amount }) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  const show = () => dp.map((v) => (v === Infinity ? '∞' : v));
  const f = [{ line: 0, say: `Minimum coins for amounts 0..${amount} using [${coins.join(', ')}]. dp[0] = 0 coins.`, views: [arr(show(), { label: 'dp (min coins per amount)', marks: { 0: 'done' } })] }];
  let asked = false;
  for (let a = 1; a <= amount; a += 1) {
    for (const c of coins) {
      if (a - c >= 0 && dp[a - c] + 1 < dp[a]) {
        dp[a] = dp[a - c] + 1;
      }
    }
    const frame = {
      line: 4,
      say: `Amount ${a}: ${dp[a] === Infinity ? 'unreachable (∞)' : `best is ${dp[a]} coin(s)`}.`,
      views: [arr(show(), { label: 'dp', marks: { ...markRange(0, a - 1, 'done'), [a]: dp[a] === Infinity ? 'bad' : 'new' }, pointers: { a } })],
    };
    if (!asked && a === amount && amount >= 3 && dp[a] !== Infinity) {
      asked = true;
      frame.ask = {
        q: `Notice we already know dp[0..${a - 1}]. Why do we try EVERY coin \`c\` for amount \`${a}\` instead of greedily always taking the biggest coin?`,
        options: opts('greedy fails on coins like [1, 3, 4] for target 6', 'biggest coin is always slower in Python', 'dp requires odd amounts'),
        answer: 'greedy fails on coins like [1, 3, 4] for target 6',
        why: 'With coins [1, 3, 4] and amount 6, greedy picks 4 + 1 + 1 (3 coins), while DP tries `1 + dp[6-3]` = `3 + 3` (2 coins!).',
      };
    }
    f.push(frame);
  }
  const ans = dp[amount] === Infinity ? -1 : dp[amount];
  f.push({ line: 5, say: ans === -1 ? `Cannot make ${amount}: return -1.` : `Minimum coins for ${amount}: ${ans}.`, views: [text(`Answer: ${ans}`)] });
  return f;
}

// ---------- Day 51 ----------

const LCS_CODE = [
  'dp = [[0] * (n + 1) for _ in range(m + 1)]',
  'for i in range(1, m + 1):',
  '    for j in range(1, n + 1):',
  '        if a[i - 1] == b[j - 1]: dp[i][j] = 1 + dp[i - 1][j - 1]',
  '        else:                    dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])',
];
function simulateLcs({ a, b }) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  const rowLabels = ['∅', ...a];
  const colLabels = ['∅', ...b];
  const f = [{ line: 0, say: `2D table: dp[i][j] = LCS of "${a}"[:i] and "${b}"[:j]. Empty prefix row/col = 0.`, views: [grid(dp, { label: `LCS("${a}", "${b}")`, rowLabels, colLabels })] }];
  let asked = false;
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const match = a[i - 1] === b[j - 1];
      if (match) dp[i][j] = 1 + dp[i - 1][j - 1];
      else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      if (!asked && match && i >= 2) {
        asked = true;
        f.push({
          line: 3,
          say: `Match '${a[i - 1]}' == '${b[j - 1]}' at (${i}, ${j}).`,
          views: [grid(dp, { label: `LCS("${a}", "${b}")`, rowLabels, colLabels, marks: { [`${i},${j}`]: 'new', [`${i - 1},${j - 1}`]: 'current' } })],
          ask: {
            q: `Characters '${a[i - 1]}' and '${b[j - 1]}' match! Where does dp[${i}][${j}] = 1 + ... come from?`,
            options: opts(`diagonal top-left dp[${i - 1}][${j - 1}]`, `directly above dp[${i - 1}][${j}]`, `left dp[${i}][${j - 1}]`),
            answer: `diagonal top-left dp[${i - 1}][${j - 1}]`,
            why: 'Since BOTH characters are consumed by this match, neither remains available — extend the best score of prefixes strictly BEFORE both (`[i-1][j-1]`).',
          },
        });
      }
    }
    f.push({ line: 4, say: `Finished row i=${i} ('${a[i - 1]}'): row = [${dp[i].join(', ')}].`, views: [grid(dp, { label: `LCS("${a}", "${b}")`, rowLabels, colLabels, marks: { [`${i},${n}`]: 'done' } })] });
  }
  f.push({ line: 4, say: `Bottom-right dp[${m}][${n}] = ${dp[m][n]}.`, views: [grid(dp, { label: 'completed table', rowLabels, colLabels, marks: { [`${m},${n}`]: 'new' } }), text(`LCS length: ${dp[m][n]}`)] });
  return f;
}
function parseTwoWords(t) {
  const [x, y, extra] = t.split('|');
  if (y === undefined || extra !== undefined) return { ok: false, error: 'Two short words separated by |, like: abcde | ace' };
  const a = parseWord(x, { minLen: 1, maxLen: 6 });
  const b = parseWord(y, { minLen: 1, maxLen: 6 });
  if (!a.ok || !b.ok) return { ok: false, error: 'Each word must be 1 to 6 lowercase letters.' };
  return { ok: true, value: { a: a.value, b: b.value } };
}

// ---------- Day 52 ----------

const GRID_PATH_CODE = [
  'dp = [[1] * cols for _ in range(rows)]',
  'for r in range(1, rows):',
  '    for c in range(1, cols):',
  '        dp[r][c] = dp[r - 1][c] + dp[r][c - 1]',
  'return dp[-1][-1]',
];
function simulateUniquePaths({ rows, cols }) {
  const dp = Array.from({ length: rows }, () => new Array(cols).fill(1));
  const f = [{ line: 0, say: 'Top row and left col each have 1 straight path (only Right or only Down allowed).', views: [grid(dp, { label: `${rows} × ${cols} paths grid` })] }];
  let asked = false;
  for (let r = 1; r < rows; r += 1) {
    for (let c = 1; c < cols; c += 1) {
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
      const frame = { line: 3, say: `(${r},${c}) = from top (${dp[r - 1][c]}) + from left (${dp[r][c - 1]}) = ${dp[r][c]}.`, views: [grid(dp, { label: 'paths grid', marks: { [`${r},${c}`]: 'new', [`${r - 1},${c}`]: 'current', [`${r},${c - 1}`]: 'current' } })] };
      if (!asked && r === 1 && c === cols - 1 && cols > 1) {
        asked = true;
        frame.ask = {
          q: `Why does dp[r][c] equal dp[r - 1][c] + dp[r][c - 1]?`,
          options: opts('every path reaches (r,c) either from above or from the left', 'you can also move diagonally', 'it multiplies the row and column'),
          answer: 'every path reaches (r,c) either from above or from the left',
          why: 'Moving only Down and Right means there are literally only two squares you could step from to enter `(r, c)`.',
        };
      }
      f.push(frame);
    }
  }
  f.push({ line: 4, say: `Total unique paths to bottom-right: ${dp[rows - 1][cols - 1]}.`, views: [text(`Paths: ${dp[rows - 1][cols - 1]}`)] });
  return f;
}

// ---------- syntax ----------

const SYN_DP = {
  type: 'syntax',
  title: 'Top-down memoization vs Bottom-up table',
  code: {
    py: ['from functools import cache', '@cache', 'def solve(i):                          # top-down memo', '    if i <= 1: return 1', '    return solve(i - 1) + solve(i - 2)', '', '# bottom-up: compute smaller indices first in a loop'],
    java: ['int[] memo = new int[n + 1];', 'Arrays.fill(memo, -1);                 // -1 marks uncomputed state', 'int solve(int i) {', '    if (i <= 1) return 1;', '    if (memo[i] != -1) return memo[i];', '    return memo[i] = solve(i - 1) + solve(i - 2);', '}'],
    cpp: ['vector<int> memo(n + 1, -1);', 'int solve(int i) {', '    if (i <= 1) return 1;', '    if (memo[i] != -1) return memo[i];', '    return memo[i] = solve(i - 1) + solve(i - 2);', '}'],
    js: ['const memo = new Array(n + 1).fill(-1);', 'function solve(i) {', '  if (i <= 1) return 1;', '  if (memo[i] !== -1) return memo[i];', '  return (memo[i] = solve(i - 1) + solve(i - 2));', '}'],
  },
  notes: {
    py: { 1: '`@cache` stores every call\'s return value automatically (pass only hashable args, e.g. indices not lists!).' },
    java: { 1: 'Never use `0` as "uncomputed" if `0` can be a valid answer!' },
    cpp: { 0: 'Use `-1` (or `INT_MIN`) so valid `0` answers aren\'t recomputed forever.' },
    js: { 0: 'Alternatively use a `new Map()` with string keys for 2D states if indices vary.' },
  },
};

// ---------- the lesson ----------

const INTRO = P('From recursion to 1D DP', [
  {
    type: 'story',
    title: 'Recursion + memory = Dynamic Programming',
    body: [
      'Remember `fib(n)` recalculating `fib(2)` over and over? **Dynamic Programming** is simply remembering past answers so every subproblem runs at most once — dropping exponential `O(2^n)` down to `O(n)`.',
      '**4-step recipe for EVERY DP problem:** (1) Define `dp[i]` clearly in English; (2) Write how `dp[i]` builds from smaller subproblems; (3) Fill base cases; (4) Pick loop direction (or `@cache` top-down).',
      '**Min Cost Climbing Stairs:** `dp[i] = cost[i] + min(dp[i - 1], dp[i - 2])`, answer `min(dp[n - 1], dp[n - 2])`.',
    ],
    views: [arr([1, 1, 2, 3, 5, 8], { label: 'every box computed once and reused', marks: { 3: 'done', 4: 'done', 5: 'new' } })],
    note: 'save every state once',
  },
  {
    type: 'dryrun',
    title: 'Dry run: Climbing Stairs',
    code: STAIRS_CODE,
    simulate: simulateStairs,
    input: 5,
    inputLabel: 'steps n (1 to 8)',
    parseInput: (t) => parseNumber(t, { min: 1, max: 8 }),
    formatInput: (v) => String(v),
  },
  SYN_DP,
]);

const ROBBER_KNAP = P('House Robber & 0/1 Knapsack', [
  {
    type: 'explain',
    title: 'Breaking circles & 0/1 Knapsack loop direction',
    body: [
      '**House Robber II (houses in a circle):** house `0` and house `n - 1` cannot BOTH be robbed. Run linear House Robber twice — once ignoring the last house (`nums[:-1]`), once ignoring the first (`nums[1:]`) — and take the max!',
      '**Partition Equal Subset Sum (0/1 Knapsack):** check if total sum is even; set `target = total // 2`. Let `dp[s]` = can we form sum `s`? Loop over each `num` in `nums`, and loop `s` **BACKWARDS** from `target` down to `num`: `dp[s] |= dp[s - num]`.',
    ],
    code: [
      '# 0/1 Knapsack (each item used AT MOST ONCE -> loop s BACKWARDS!):',
      'dp = [False] * (target + 1); dp[0] = True',
      'for num in nums:',
      '    for s in range(target, num - 1, -1):',
      '        dp[s] = dp[s] or dp[s - num]',
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: House Robber',
    code: ROB_CODE,
    simulate: simulateRobber,
    input: [2, 7, 9, 3, 1],
    inputLabel: 'house cash values',
    parseInput: (t) => parseList(t, { min: 0, max: 50, minLen: 1, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'Forward loop inside 0/1 Knapsack reuses items infinitely',
    body: [
      'If you iterate `s` forward (`num..target`) while updating a single 1D `dp[]`, setting `dp[2] = True` lets `s = 4` read `dp[2]` and reuse the SAME coin a second time!',
      'Backward `s` ensures `dp[s - num]` still reflects the PREVIOUS item row.',
    ],
    wrong: ['for s in range(num, target + 1): dp[s] |= dp[s - num]     # allows infinite reuse!'],
    right: ['for s in range(target, num - 1, -1): dp[s] |= dp[s - num] # strictly 0/1'],
  },
]);

const COINS_SUBSET = P('Coin Change & Target Sum family', [
  {
    type: 'explain',
    title: 'Combinations vs Permutations, and Target Sum -> Subset Sum',
    body: [
      '**Coin Change II (number of COMBINATIONS, order ignored):** put `for c in coins:` as the **OUTER** loop and `for a in range(c, amount + 1):` inside! Putting amount outside would count `(1, 2)` and `(2, 1)` as two different ways.',
      '**Target Sum (`+/-` signs to hit `target`):** split numbers into positive group `P` and negative group `N`. Since `P - N = target` and `P + N = total`, algebra gives **`P = (total + target) / 2`**. Just count 0/1 subsets summing to `P`!',
    ],
    views: [vars({ 'Unbounded combinations (Coin Change II)': 'coins OUTER, amount INNER', '0/1 subset count (Target Sum)': 'nums OUTER, s BACKWARDS' })],
  },
  {
    type: 'dryrun',
    title: 'Dry run: Coin Change (minimum coins)',
    intro: 'Try `1 3 4 | 6` to watch DP beat greedy (`3 + 3 = 2` coins vs `4 + 1 + 1 = 3`).',
    code: COIN_CODE,
    simulate: simulateCoins,
    input: { nums: [1, 3, 4], k: 6 },
    inputLabel: 'coin values | amount',
    parseInput: (t) => parseListAndNumber(t, { min: 1, max: 12, minLen: 1, maxLen: 5 }, { min: 0, max: 12 }),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
]);

const LIS_LCS = P('LIS, LCS & Edit Distance', [
  {
    type: 'explain',
    title: 'Subsequence DP & Edit Distance',
    body: [
      '**Longest Increasing Subsequence (LIS):** `dp[i]` = LIS ending AT index `i`. Look back at every `j < i`: if `nums[j] < nums[i]`, `dp[i] = max(dp[i], dp[j] + 1)` -> `O(n²)`. Or keep an array `tails` where `tails[len-1]` is the smallest tail of an increasing subsequence of length `len` and binary-search (`lower_bound`) each `x` -> `O(n log n)`!',
      '**Edit Distance:** `dp[i][j]` converts `a[:i]` to `b[:j]`. If `a[i-1] == b[j-1]`, copy `dp[i-1][j-1]`; otherwise `1 + min(dp[i-1][j] /*delete*/, dp[i][j-1] /*insert*/, dp[i-1][j-1] /*replace*/)`.',
    ],
    code: [
      '# O(n log n) LIS patience sorting:',
      'tails = []',
      'for x in nums:',
      '    pos = bisect_left(tails, x)',
      '    if pos == len(tails): tails.append(x)',
      '    else: tails[pos] = x',
      'return len(tails)',
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: Longest Common Subsequence (2D table)',
    intro: 'Two short words separated by `|` (try `abcde | ace`).',
    code: LCS_CODE,
    simulate: simulateLcs,
    input: { a: 'abcde', b: 'ace' },
    inputLabel: 'word a | word b',
    parseInput: parseTwoWords,
    formatInput: (v) => `${v.a} | ${v.b}`,
  },
]);

const GRID_STRINGS = P('Grid paths & Expand-around-center strings', [
  {
    type: 'dryrun',
    title: 'Dry run: Unique Paths in a grid',
    code: GRID_PATH_CODE,
    simulate: simulateUniquePaths,
    input: { rows: 3, cols: 4 },
    inputLabel: 'grid (3x4)',
  },
  {
    type: 'explain',
    title: 'Minimum Path Sum & Longest Palindromic Substring',
    body: [
      '**Minimum Path Sum:** identical 2D grid order, swapping `+` for `grid[r][c] + min(dp[r-1][c], dp[r][c-1])`. Can mutate the top row in-place for `O(cols)` space.',
      '**Longest Palindromic Substring:** instead of a `O(n²)` DP table, treat every index `i` as a center and expand `l, r` outward while `s[l] == s[r]`. Run twice per `i`: `(i, i)` for **odd** lengths and `(i, i + 1)` for **even** lengths -> `O(n²)` time, `O(1)` space!',
    ],
    code: [
      'def expand(l, r):',
      '    while l >= 0 and r < len(s) and s[l] == s[r]: l -= 1; r += 1',
      '    return s[l + 1 : r]',
      '# check expand(i, i) and expand(i, i + 1) for every i',
    ],
  },
]);

const HARD_DP = P('Word Break, Stock State-Machine & Maximal Square', [
  {
    type: 'explain',
    title: 'Three classic hard/medium-hard DP patterns',
    body: [
      '**Word Break:** `dp[i]` = can `s[:i]` be segmented using `wordDict`? `dp[0] = True`. For `i` from `1..n`, check `j` from `0..i-1`: if `dp[j]` is True and `s[j:i] in wordSet`, set `dp[i] = True; break`.',
      '**Best Time to Buy and Sell Stock III (at most 2 trades):** track 4 states scanning left-to-right: `b1 = max(b1, -p)`, `s1 = max(s1, b1 + p)`, `b2 = max(b2, s1 - p)`, `s2 = max(s2, b2 + p)`. Reinvest `s1` profits directly into `b2`!',
      '**Maximal Square (largest all-1 square):** `dp[r][c]` = side length ending at bottom-right `(r, c)`. If `matrix[r][c] == "1"`, **`dp[r][c] = 1 + min(dp[r-1][c], dp[r][c-1], dp[r-1][c-1])`** — limited by the weakest of top, left, and top-left squares.',
    ],
    code: [
      '# Maximal Square recurrence when matrix[r][c] == "1":',
      'dp[r][c] = 1 + min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1])',
      'best_side = max(best_side, dp[r][c])',
      '# area = best_side * best_side',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: Maximal Square min vs max',
    ask: {
      q: 'If top=2, left=2, top-left=1, and `(r, c)` is `"1"`, what side length can end at `(r, c)`?',
      options: opts('2 (1 + min(2, 2, 1))', '3 (1 + max(2, 2, 1))', '1'),
      answer: '2 (1 + min(2, 2, 1))',
      why: 'A 3×3 square needs ALL three neighbors to extend at least 2×2. Since top-left stops at 1, there is a `0` blocking the top-left corner of a 3×3, capping this square at 2×2.',
    },
  },
]);

export default {
  id: 'dynamic-programming',
  days: {
    48: [INTRO],
    49: [ROBBER_KNAP],
    50: [COINS_SUBSET],
    51: [LIS_LCS],
    52: [GRID_STRINGS],
    53: [HARD_DP],
  },
  uses: {
    'climbing-stairs': '1D DP: dp[i] = dp[i-1] + dp[i-2]',
    'min-cost-climbing-stairs': 'cost[i] + min(dp[i-1], dp[i-2])',
    'house-robber': 'max(prev1, prev2 + x)',
    'house-robber-ii': 'circle split into nums[:-1] and nums[1:]',
    'partition-equal-subset-sum': '0/1 Knapsack with backward sum loop',
    'target-sum': 'algebra reduces to 0/1 subset count for (total + target)/2',
    'coin-change': 'unbounded DP minimizing 1 + dp[a - c]',
    'coin-change-ii': 'outer loop coins, inner loop amount for combinations',
    'longest-increasing-subsequence': 'dp[i] = max(dp[j]+1) or O(n log n) tails + bisect',
    'longest-common-subsequence': '2D DP: 1 + diag on match, max(up, left) on mismatch',
    'edit-distance': '2D DP over delete / insert / replace costs',
    'unique-paths': 'dp[r][c] = dp[r-1][c] + dp[r][c-1]',
    'minimum-path-sum': 'grid[r][c] + min(top, left)',
    'longest-palindromic-substring': 'expand around odd (i,i) and even (i,i+1) centers',
    'word-break': 'prefix dp[i] checking dp[j] and s[j:i] in wordSet',
    'best-time-to-buy-and-sell-stock-iii': '4-variable state machine (b1, s1, b2, s2)',
    'maximal-square': '1 + min(top, left, diag) squared for area',
  },
};
