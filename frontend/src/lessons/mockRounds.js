/*
 * Lesson: Mock interview rounds (25+ LPA, plan Days 55-58).
 * Timed mixed-topic synthesis: in-place matrix & hashset tricks (Mock 1), LRU Cache O(1) design
 * & two-stack amortized queue (Mock 2), tree/graph/Trie synthesis (Mock 3), and greedy jump
 * intervals, decode DP & bit-modulo counting (Mock 4).
 */
import { P, arr, grid, vars, text, opts, parseList, listText, markRange } from './_kit.js';

// ---------- Day 55: Mock 1 ----------

const SPIRAL_CODE = [
  'top, bot, left, right = 0, m - 1, 0, n - 1',
  'while top <= bot and left <= right:',
  '    walk top row (left..right);    top += 1',
  '    walk right col (top..bot);     right -= 1',
  '    if top <= bot: walk bottom row; bot -= 1',
  '    if left <= right: walk left col; left += 1',
];
function simulateSpiral() {
  const mat = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
  ];
  let top = 0;
  let bot = 2;
  let left = 0;
  let right = 3;
  const out = [];
  const marks = {};
  const f = [{ line: 0, say: 'Peel one ring at a time using 4 shrinking walls: top, bot, left, right.', views: [grid(mat, { label: 'matrix' }), vars({ top, bot, left, right })] }];
  let asked = false;
  while (top <= bot && left <= right) {
    for (let c = left; c <= right; c += 1) {
      out.push(mat[top][c]);
      marks[`${top},${c}`] = 'done';
    }
    top += 1;
    for (let r = top; r <= bot; r += 1) {
      out.push(mat[r][right]);
      marks[`${r},${right}`] = 'done';
    }
    right -= 1;
    f.push({ line: 3, say: `Top & right edges done -> out = [${out.join(', ')}].`, views: [grid(mat, { label: 'matrix', marks: { ...marks } }), vars({ top, bot, left, right }), arr(out, { label: 'out' })] });
    if (top <= bot) {
      for (let c = right; c >= left; c -= 1) {
        out.push(mat[bot][c]);
        marks[`${bot},${c}`] = 'done';
      }
      bot -= 1;
    } else if (!asked) {
      asked = true;
    }
    if (!asked) {
      asked = true;
      f.push({
        line: 4,
        say: `Bottom edge done (top=${top}, bot=${bot}, left=${left}, right=${right}).`,
        views: [grid(mat, { label: 'matrix', marks: { ...marks } }), vars({ top, bot, left, right })],
        ask: {
          q: 'Why do the bottom and left sweeps check `if top <= bot` and `if left <= right` even though the `while` loop checked them?',
          options: opts('top += 1 and right -= 1 just happened inside the loop', 'to skip corner numbers', 'because matrices are always square'),
          answer: 'top += 1 and right -= 1 just happened inside the loop',
          why: 'On a rectangular 3×4 or 1×4 matrix, incrementing `top` can make `top > bot` mid-iteration — without the guard, the bottom pass re-reads the top row backwards!',
        },
      });
    }
    if (left <= right) {
      for (let r = bot; r >= top; r -= 1) {
        out.push(mat[r][left]);
        marks[`${r},${left}`] = 'done';
      }
      left += 1;
    }
  }
  f.push({ line: 1, say: `Spiral complete: [${out.join(', ')}].`, views: [text(`[${out.join(', ')}]`)] });
  return f;
}

// ---------- Day 56: Mock 2 ----------

const QSTACK_CODE = [
  'def push(x): in_st.append(x)       # always O(1)',
  'def pop():',
  '    if not out_st:                 # only pour when out_st is EMPTY!',
  '        while in_st: out_st.append(in_st.pop())',
  '    return out_st.pop()',
];
function simulateQueueStacks() {
  const inSt = [];
  const outSt = [];
  const ops = [['push', 1], ['push', 2], ['push', 3], ['pop'], ['push', 4], ['pop']];
  const f = [{ line: 0, say: 'Queue = FIFO using two LIFO stacks (`in` and `out`). Pour `in -> out` ONLY when `out` is empty to reverse order once per item.', views: [arr(inSt, { label: 'in_st' }), arr(outSt, { label: 'out_st (top on right)' })] }];
  let asked = false;
  ops.forEach(([op, v]) => {
    if (op === 'push') {
      inSt.push(v);
      f.push({ line: 0, say: `push(${v}): onto in_st -> [${inSt.join(', ')}].`, views: [arr(inSt, { label: 'in_st', marks: { [inSt.length - 1]: 'new' } }), arr(outSt, { label: 'out_st' })] });
    } else {
      if (!outSt.length) {
        while (inSt.length) outSt.push(inSt.pop());
        f.push({ line: 3, say: `out_st was empty! Pour everything from in_st -> out_st = [${outSt.join(', ')}] (oldest item 1 is now on TOP).`, views: [arr(inSt, { label: 'in_st' }), arr(outSt, { label: 'out_st', marks: { [outSt.length - 1]: 'current' } })] });
      }
      const popped = outSt.pop();
      const frame = { line: 4, say: `pop() -> returns ${popped} from top of out_st.`, views: [arr(inSt, { label: 'in_st' }), arr(outSt, { label: 'out_st' }), vars({ popped })] };
      if (!asked) {
        asked = true;
        frame.ask = {
          q: 'Why is `pop()` amortized O(1) even though the `while` pour sometimes moves N elements?',
          options: opts('each item moves from in_st to out_st AT MOST ONCE in its lifetime', 'stacks are faster than arrays', 'in_st is cleared every push'),
          answer: 'each item moves from in_st to out_st AT MOST ONCE in its lifetime',
          why: 'Every element is pushed to `in`, poured once to `out`, and popped from `out` = 3 operations total per item -> O(1) amortized per call!',
        };
      }
      f.push(frame);
    }
  });
  return f;
}

// ---------- Day 58: Mock 4 ----------

const JUMP2_CODE = [
  'jumps = end = farthest = 0',
  'for i in range(len(nums) - 1):          # stop before last index',
  '    farthest = max(farthest, i + nums[i])',
  '    if i == end:                        # finished current jump wave',
  '        jumps += 1; end = farthest',
  'return jumps',
];
function simulateJump2(nums) {
  let jumps = 0;
  let end = 0;
  let farthest = 0;
  const f = [{ line: 0, say: 'Think of Jump Game II as BFS layers over indices: `[0..end]` is everything reachable in `jumps` steps. Stretch `farthest` as you walk the layer.', views: [arr(nums, { label: 'nums', pointers: { i: 0 } }), vars({ jumps, end, farthest })] }];
  let asked = false;
  for (let i = 0; i < nums.length - 1; i += 1) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i === end) {
      if (!asked && jumps === 1) {
        asked = true;
        f.push({
          line: 4,
          say: `Reached end=${end} of jump wave ${jumps}. Best discovered reach during this wave is ${farthest}.`,
          views: [arr(nums, { label: 'nums', marks: markRange(0, Math.min(farthest, nums.length - 1), 'done'), pointers: { i } }), vars({ jumps, end, farthest })],
          ask: {
            q: `Why does the loop stop at \`len(nums) - 2\` instead of \`len(nums) - 1\`?`,
            options: opts('if end lands exactly on the last index we are already done, no extra jump needed', 'last index is always 0', 'off by two'),
            answer: 'if end lands exactly on the last index we are already done, no extra jump needed',
            why: 'If `i == len(nums) - 1` ran, landing right on `end == len(nums) - 1` would wrongly add one extra jump even though you have already arrived!',
          },
        });
      }
      jumps += 1;
      end = farthest;
      f.push({ line: 4, say: `End of wave -> jump #${jumps}! New boundary end = ${end}.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), vars({ jumps, end, farthest })] });
    } else {
      f.push({ line: 2, say: `i=${i}: farthest stretches to ${farthest} (wave ends at ${end}).`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), vars({ jumps, end, farthest })] });
    }
  }
  f.push({ line: 5, say: `Minimum jumps to reach the end: ${jumps}.`, views: [text(`Minimum jumps: ${jumps}`)] });
  return f;
}

// ---------- syntax ----------

const SYN_LRU = {
  type: 'syntax',
  title: 'LRU Cache O(1) structure in your language',
  code: {
    py: ['from collections import OrderedDict', '# OrderedDict keeps insertion order AND supports O(1) move_to_end / popitem(last=False)', 'od.move_to_end(key); od.popitem(last=False)'],
    java: ['// HashMap<Integer, Node> + custom Doubly Linked List (dummy head <-> tail):', 'remove(node); insertAtMRU(node);   // O(1) recency refresh!'],
    cpp: ['// list<pair<int,int>> lru + unordered_map<int, list<...>::iterator> mp;', 'lru.splice(lru.begin(), lru, mp[key]);   // O(1) pointer splice to front!'],
    js: ['// JS Map preserves insertion order in O(1)!', 'const v = cache.get(k); cache.delete(k); cache.set(k, v);  // refresh to newest', 'if (cache.size > cap) cache.delete(cache.keys().next().value); // evict oldest'],
  },
  notes: {
    py: { 1: 'In interviews, know how to write the Doubly Linked List + `dict` from scratch too!' },
    java: { 1: 'Dummy `head` and `tail` sentinel nodes eliminate every null-pointer edge case.' },
    cpp: { 1: '`std::list::splice` moves a node in `O(1)` without invalidating its iterator.' },
    js: { 1: '`delete` + `set` moves a key to the end in `O(1)` cleanly.' },
  },
};

// ---------- the lesson ----------

const MOCK1 = P('Mock 1: In-place matrices & O(n) hashing', [
  {
    type: 'explain',
    title: 'Longest Consecutive Sequence, Set Zeroes & Rotate Image',
    body: [
      '**Longest Consecutive Sequence:** dump `nums` into a `set`. Only start counting a streak from `x` if **`x - 1 not in s`** (so each streak is walked ONCE -> `O(n)` total, not `O(n²)`!).',
      '**Set Matrix Zeroes (`O(1)` space):** store "zero this row/col?" flags inside row `0` and column `0` themselves (plus 1 boolean `col0` for column 0 overlap). Fill interior backwards/bottom-up so markers aren\'t overwritten early.',
      '**Rotate Image 90° clockwise:** transpose across main diagonal (`swap(m[r][c], m[c][r])` for `c > r`), then reverse every row!',
    ],
    code: [
      '# Rotate 90 degrees clockwise in-place:',
      'for r in range(n):',
      '    for c in range(r + 1, n):',
      '        matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]',
      'for row in matrix: row.reverse()',
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: Spiral Matrix',
    code: SPIRAL_CODE,
    simulate: simulateSpiral,
    input: 0,
  },
]);

const MOCK2 = P('Mock 2: LRU Cache, Linked Lists & Stacks', [
  {
    type: 'story',
    title: 'Why LRU Cache needs TWO data structures',
    body: [
      'An **LRU Cache** needs `get(key)` and `put(key, val)` both in strict **`O(1)`**. A HashMap gives `O(1)` lookup by key, **not** recency order. A Doubly Linked List gives `O(1)` unlink + move-to-front + tail eviction, **not** key lookup.',
      'Glue them together: the HashMap maps `key -> Node*` inside the Doubly Linked List! Wait: `Node` must store **both `key` and `val`**, so when you evict the LRU tail node you know which `key` to delete from the map!',
      'Mock 2 companions: **Add Two Numbers** (`dummy` head + `carry = total // 10`), **Sort List** (slow/fast split + merge sort in `O(n log n)`), and **Queue using Stacks**.',
    ],
    views: [vars({ 'HashMap': 'key -> Node*', 'Doubly Linked List': 'MRU <-> ... <-> LRU (evict!)' })],
    note: 'store key inside Node too!',
  },
  SYN_LRU,
  {
    type: 'dryrun',
    title: 'Dry run: Queue using two Stacks',
    code: QSTACK_CODE,
    simulate: simulateQueueStacks,
    input: 0,
  },
]);

const MOCK3 = P('Mock 3: Trees, Graph Cloning & Trie + Grid', [
  {
    type: 'explain',
    title: 'Right Side View, Clone Graph, Max Path Sum & Word Search II',
    body: [
      '**Binary Tree Right Side View:** BFS level-order keeping the LAST node of each level (or right-first DFS `dfs(root.right)` then `dfs(root.left)` keeping first node seen at each `depth == len(out)`).',
      '**Clone Graph:** map `clones[node] = Node(node.val)` **BEFORE** recursing into `node.neighbors` so cycles immediately return the existing clone instead of looping forever!',
      '**Binary Tree Maximum Path Sum:** unlike diameter, paths CAN hold negative nodes! At each node: `L = max(0, gain(left))`, `R = max(0, gain(right))` (drop negative branches!), update `best = max(best, node.val + L + R)`, return `node.val + max(L, R)`.',
      '**Word Search II:** never run separate Word Search per word! Build one **Trie** of all `words` and run ONE DFS from each cell matching child Trie edges — and delete/prune matched leaf nodes so repeated grids stay fast.',
    ],
    code: [
      '# Binary Tree Max Path Sum:',
      'L = max(0, gain(node.left))',
      'R = max(0, gain(node.right))',
      'best = max(best, node.val + L + R)    # path arching through node',
      'return node.val + max(L, R)           # single leg going up to parent',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: negative gains in Max Path Sum',
    ask: {
      q: 'Node `10` has left child `-5` and right child `4`. Why do we write `L = max(0, gain(node.left))`?',
      options: opts('ignoring negative left branch gives 10 + 4 = 14 instead of 9', 'paths cannot include negative numbers inside trees', 'to make height positive'),
      answer: 'ignoring negative left branch gives 10 + 4 = 14 instead of 9',
      why: 'A path is NOT forced to extend into a leaf! Cutting off any subtree whose best downward contribution is negative strictly improves the path.',
    },
  },
]);

const MOCK4 = P('Mock 4: Timed DP, Greedy & Bit Synthesis', [
  {
    type: 'dryrun',
    title: 'Dry run: Jump Game II (greedy wave intervals)',
    code: JUMP2_CODE,
    simulate: simulateJump2,
    input: [2, 3, 1, 1, 4],
    inputLabel: 'jumps array',
    parseInput: (t) => parseList(t, { min: 0, max: 10, minLen: 2, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'explain',
    title: 'Decode Ways, Partition Labels & Single Number II',
    body: [
      '**Decode Ways:** `dp[i]` ways for `s[:i]`. Watch `"0"`: `"0"` alone is invalid (`0` ways), only `"10"` or `"20"` (`10 <= int(two) <= 26`) works!',
      '**Partition Labels:** record `last[ch]` (last index of each letter). Walk `i` tracking `end = max(end, last[s[i]])`. Whenever `i == end`, every letter inside the current slice is finished — cut a partition!',
      '**Single Number II (every element appears 3 times except one):** for each of the `32` bit positions `b = 0..31`, sum `(num >> b) & 1` across all numbers and take **`% 3`** (careful with negative 32-bit sign bit!).',
    ],
    views: [vars({ 'Decode Ways': '1D DP (careful with 0!)', 'Partition Labels': 'cut when i == max(last[c])', 'Single Number II': 'sum bits mod 3' })],
  },
  {
    type: 'quiz',
    title: 'Interview communication check',
    ask: {
      q: 'In a live 45-minute 25+ LPA round, what is the strongest order BEFORE writing production code?',
      options: opts('clarify constraints -> state brute force -> name bottleneck -> explain optimal invariant -> dry run an edge case', 'code optimal silently -> hit Run -> debug errors out loud', 'ask the interviewer for a hint immediately'),
      answer: 'clarify constraints -> state brute force -> name bottleneck -> explain optimal invariant -> dry run an edge case',
      why: 'Top-tier interviewers score problem decomposition, complexity trade-offs, and bug prevention as heavily as raw coding speed.',
    },
  },
]);

export default {
  id: 'mock-interview-rounds',
  days: {
    55: [MOCK1],
    56: [MOCK2],
    57: [MOCK3],
    58: [MOCK4],
  },
  uses: {
    'longest-consecutive-sequence': 'set lookup starting streaks only when x - 1 not in set',
    'spiral-matrix': '4 shrinking wall bounds (top, bot, left, right)',
    'set-matrix-zeroes': 'row 0 & col 0 in-place markers + col0 flag',
    'rotate-image': 'transpose matrix + reverse each row',
    'lru-cache': 'HashMap + Doubly Linked List storing key & val in O(1)',
    'add-two-numbers': 'dummy node + digit carry simulation',
    'sort-list': 'middle split + bottom-up/recursive merge sort',
    'implement-queue-using-stacks': 'in/out stacks pouring only when out is empty',
    'binary-tree-right-side-view': 'last item per BFS level (or right-first DFS)',
    'clone-graph': 'clones map populated BEFORE neighbor recursion',
    'binary-tree-maximum-path-sum': 'clamp child gain with max(0, ...) and update arching best',
    'word-search-ii': 'single Trie of words + grid DFS + leaf pruning',
    'jump-game-ii': 'BFS-like jump waves tracking end and farthest',
    'decode-ways': '1D DP handling 1-digit and 10..26 2-digit traps',
    'partition-labels': 'cut slice whenever i == max(last[ch])',
    'single-number-ii': 'count bits mod 3 across 32 bit positions',
  },
};
