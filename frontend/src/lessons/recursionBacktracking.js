/*
 * Lesson: Recursion and backtracking (6 LPA, plan Days 33-36).
 * Base case and smaller subproblem, call trees, Choose -> Explore -> Un-choose,
 * duplicate skipping in sorted backtracking, and 2D board / N-Queens constraints.
 */
import { P, arr, grid, tree, vars, text, opts, parseList, parseListAndNumber, parseNumber, parseWord, listText } from './_kit.js';

// ---------- Day 33 ----------

const FIB_CODE = [
  'def fib(n):',
  '    if n <= 1: return n         # base case stops recursion',
  '    return fib(n - 1) + fib(n - 2)',
];
function simulateFib(n) {
  // Heap-indexed call tree up to depth 3 (n <= 4 keeps tree readable).
  const nodes = [];
  const marks = {};
  const notes = {};
  let calls = 0;
  const f = [{ line: 0, say: `Compute fib(${n}) top-down. Every node waits for its two children to return before adding them.`, views: [vars({ n, calls })] }];
  let asked = false;
  function dfs(k, idx) {
    if (idx >= 15) return k <= 1 ? k : dfsNaive(k);
    nodes[idx] = `f(${k})`;
    calls += 1;
    if (k <= 1) {
      marks[idx] = 'new';
      notes[idx] = `=${k}`;
      f.push({ line: 1, say: `Base case fib(${k}) -> returns ${k} immediately.`, views: [tree(nodes, { label: 'recursion call tree', marks: { ...marks }, notes: { ...notes } }), vars({ calls })] });
      return k;
    }
    marks[idx] = 'current';
    f.push({ line: 2, say: `Need fib(${k - 1}) and fib(${k - 2}) before fib(${k}) can finish.`, views: [tree(nodes, { label: 'recursion call tree', marks: { ...marks }, notes: { ...notes } }), vars({ calls })] });
    const a = dfs(k - 1, 2 * idx + 1);
    const b = dfs(k - 2, 2 * idx + 2);
    const val = a + b;
    marks[idx] = 'done';
    notes[idx] = `=${val}`;
    if (!asked && k === 2) {
      asked = true;
      f.push({
        line: 2,
        say: `fib(2) got 1 from fib(1) and 0 from fib(0).`,
        views: [tree(nodes, { label: 'recursion call tree', marks: { ...marks }, notes: { ...notes } }), vars({ calls })],
        ask: {
          q: `How many recursive calls happened in total to compute this small part? Notice f(2) or f(1) repeats! Why?`,
          options: opts('plain recursion recomputes identical subtrees', 'base case was missing', 'recursion always runs in O(n)'),
          answer: 'plain recursion recomputes identical subtrees',
          why: 'fib(4) calls fib(2) twice, fib(5) calls fib(3) twice — later in DP we save results so each state runs once!',
        },
      });
    } else {
      f.push({ line: 2, say: `fib(${k}) = ${a} + ${b} = ${val}.`, views: [tree(nodes, { label: 'recursion call tree', marks: { ...marks }, notes: { ...notes } }), vars({ calls })] });
    }
    return val;
  }
  function dfsNaive(k) {
    return k <= 1 ? k : dfsNaive(k - 1) + dfsNaive(k - 2);
  }
  const ans = dfs(n, 0);
  f.push({ line: 2, say: `Done: fib(${n}) = ${ans} in ${calls} shown call(s).`, views: [tree(nodes, { label: 'finished call tree', marks, notes }), text(`fib(${n}) = ${ans}`)] });
  return f;
}

// ---------- Day 34 ----------

const SUB_CODE = [
  'def dfs(i, path):',
  '    if i == len(nums):',
  '        out.append(path[:]); return    # copy!',
  '    path.append(nums[i])               # 1. choose',
  '    dfs(i + 1, path)                   # 2. explore',
  '    path.pop()                         # 3. un-choose',
  '    dfs(i + 1, path)                   # explore without nums[i]',
];
function simulateSubsets(nums) {
  const f = [{ line: 0, say: `Build all 2^${nums.length} = ${2 ** nums.length} subsets of [${nums.join(', ')}]. At each element: take it OR skip it.`, views: [arr(nums, { label: 'nums' }), vars({ path: '[]', out_count: 0 })] }];
  const out = [];
  const path = [];
  let asked = false;
  function dfs(i) {
    if (i === nums.length) {
      const snap = `[${path.join(',')}]`;
      out.push(snap);
      f.push({ line: 2, say: `Reached end (i == ${nums.length}): record copy ${snap}.`, views: [arr(path, { label: 'path', marks: Object.fromEntries(path.map((_, k) => [k, 'new'])) }), arr(out, { label: 'out', showIndex: false })] });
      return;
    }
    path.push(nums[i]);
    f.push({ line: 3, say: `Choose ${nums[i]} (i=${i}) -> path = [${path.join(', ')}].`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), arr(path, { label: 'path' }), vars({ collected: out.length })] });
    dfs(i + 1);
    const popped = path.pop();
    const frame = { line: 5, say: `Un-choose ${popped} (pop!) -> path returns to [${path.join(', ')}], now explore SKIPPING ${popped}.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'dim' }, pointers: { i } }), arr(path, { label: 'path' }), vars({ collected: out.length })] };
    if (!asked && i === 0) {
      asked = true;
      frame.ask = {
        q: `Why did we run path.pop() BEFORE the second dfs(i + 1, path)?`,
        options: opts('so the skip branch starts without that element', 'to delete the element from nums', 'to sort the subsets'),
        answer: 'so the skip branch starts without that element',
        why: '`path` is shared across recursive calls. Un-choosing cleans up our choice so the sibling branch sees the exact state before we chose it.',
      };
    }
    f.push(frame);
    dfs(i + 1);
  }
  dfs(0);
  f.push({ line: 2, say: `Collected all ${out.length} subsets.`, views: [arr(out, { label: 'all subsets', showIndex: false }), text(`Total: ${out.length} subsets`)] });
  return f;
}

// ---------- Day 35 ----------

const COMB_CODE = [
  'def dfs(start, remain, path):',
  '    if remain == 0: out.append(path[:]); return',
  '    for j in range(start, len(cands)):',
  '        if cands[j] > remain: break        # sorted pruning',
  '        path.append(cands[j])',
  '        dfs(j, remain - cands[j], path)    # pass j (reuse allowed!)',
  '        path.pop()',
];
function simulateCombSum({ nums, k: target }) {
  const cands = [...new Set(nums)].sort((a, b) => a - b);
  const out = [];
  const path = [];
  const f = [{ line: 0, say: `Sorted unique candidates [${cands.join(', ')}], target = ${target}. We pass j (not j + 1) because numbers may repeat.`, views: [arr(cands, { label: 'sorted cands' }), vars({ remain: target })] }];
  let asked = false;
  let steps = 0;
  function dfs(start, remain) {
    if (steps > 45) return;
    steps += 1;
    if (remain === 0) {
      const s = `[${path.join(',')}]`;
      out.push(s);
      f.push({ line: 1, say: `remain == 0! Save ${s}.`, views: [arr(path, { label: 'solution path', marks: Object.fromEntries(path.map((_, k) => [k, 'new'])) }), arr(out, { label: 'found combinations', showIndex: false })] });
      return;
    }
    for (let j = start; j < cands.length; j += 1) {
      if (cands[j] > remain) {
        if (!asked && path.length > 0) {
          asked = true;
          f.push({
            line: 3,
            say: `cands[${j}] = ${cands[j]} > remain (${remain}): stop this loop immediately.`,
            views: [arr(cands, { label: 'cands', marks: { [j]: 'bad' }, pointers: { j } }), arr(path, { label: 'path' }), vars({ remain })],
            ask: {
              q: 'Why can we `break` (instead of `continue`) when cands[j] > remain?',
              options: opts('cands is sorted so every later number is even bigger', 'only one solution exists', 'remain is always 0 after this'),
              answer: 'cands is sorted so every later number is even bigger',
              why: 'Sorting turns `cands[j] > remain` into a whole-subtree cutoff: nothing to the right can possibly fit either.',
            },
          });
        } else {
          f.push({ line: 3, say: `${cands[j]} > remain (${remain}): prune rest of loop.`, views: [arr(cands, { label: 'cands', marks: { [j]: 'bad' } }), arr(path, { label: 'path' }), vars({ remain })] });
        }
        break;
      }
      path.push(cands[j]);
      f.push({ line: 4, say: `Try +${cands[j]} -> path [${path.join(', ')}], remain becomes ${remain - cands[j]}.`, views: [arr(cands, { label: 'cands', marks: { [j]: 'current' }, pointers: { j } }), arr(path, { label: 'path' }), vars({ remain: remain - cands[j] })] });
      dfs(j, remain - cands[j]);
      path.pop();
    }
  }
  dfs(0, target);
  f.push({ line: 0, say: `Done. Found ${out.length} combination(s).`, views: [arr(out, { label: 'combinations', showIndex: false }), text(`Found: ${out.length}`)] });
  return f;
}

// ---------- Day 36 ----------

const WORD_CODE = [
  'def dfs(r, c, idx):',
  '    if idx == len(word): return True',
  '    if out_of_bounds or board[r][c] != word[idx]: return False',
  '    saved, board[r][c] = board[r][c], "#"',
  '    ok = any(dfs(nr, nc, idx+1) for nr, nc in 4_neighbors)',
  '    board[r][c] = saved                 # restore cell!',
  '    return ok',
];
function simulateWordSearch(word) {
  const board = [
    ['A', 'B', 'C', 'E'],
    ['S', 'F', 'C', 'S'],
    ['A', 'D', 'E', 'E'],
  ];
  const R = board.length;
  const C = board[0].length;
  const W = word.toUpperCase();
  const marks = {};
  const f = [{ line: 0, say: `Search for "${W}" on the 3×4 board. Mark visited cells with "#" temporarily so we never reuse the same cell in one path.`, views: [grid(board, { label: `board (word = "${W}")` }), vars({ idx: 0, target: W[0] })] }];
  let asked = false;
  let steps = 0;

  function viewGrid(extra = {}) {
    return grid(board, { label: `board (word = "${W}")`, marks: { ...marks, ...extra } });
  }
  function dfs(r, c, idx) {
    if (steps > 48) return false;
    steps += 1;
    if (idx === W.length) return true;
    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== W[idx]) {
      if (r >= 0 && c >= 0 && r < R && c < C && board[r][c] !== '#') {
        f.push({ line: 2, say: `(${r},${c}) is "${board[r][c]}", need "${W[idx]}": dead end.`, views: [viewGrid({ [`${r},${c}`]: 'bad' }), vars({ idx, need: W[idx] })] });
      }
      return false;
    }
    const saved = board[r][c];
    board[r][c] = '#';
    marks[`${r},${c}`] = 'current';
    f.push({ line: 3, say: `Matched "${saved}" at (${r},${c}) for word[${idx}]. Mark "#" and check 4 neighbors.`, views: [viewGrid(), vars({ matched: W.slice(0, idx + 1) })] });
    for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
      if (dfs(nr, nc, idx + 1)) {
        marks[`${r},${c}`] = 'new';
        return true;
      }
    }
    board[r][c] = saved;
    delete marks[`${r},${c}`];
    if (!asked) {
      asked = true;
      f.push({
        line: 5,
        say: `Neighbors of (${r},${c}) failed. Restoring "${saved}" back into the cell.`,
        views: [viewGrid({ [`${r},${c}`]: 'bad' }), vars({ restoring: saved })],
        ask: {
          q: `Why MUST we restore board[${r}][${c}] = "${saved}" before returning False?`,
          options: opts('a different starting path might still need this cell', 'otherwise Python crashes', 'to lowercase it'),
          answer: 'a different starting path might still need this cell',
          why: 'Marking "#" protects the CURRENT path from crossing itself. A different path starting elsewhere should still see the original letter.',
        },
      });
    } else {
      f.push({ line: 5, say: `Backtrack from (${r},${c}), restore "${saved}".`, views: [viewGrid()] });
    }
    return false;
  }

  let found = false;
  for (let r = 0; r < R && !found; r += 1) {
    for (let c = 0; c < C && !found; c += 1) {
      if (board[r][c] === W[0] && dfs(r, c, 0)) found = true;
    }
  }
  f.push({ line: found ? 1 : 6, say: found ? `Found "${W}" on the board!` : `Exhausted all starts: "${W}" is not on the board.`, views: [viewGrid(), text(found ? 'true' : 'false')] });
  return f;
}

// ---------- syntax ----------

const SYN_BT = {
  type: 'syntax',
  title: 'The Backtracking skeleton in your language',
  code: {
    py: ['def backtrack(start, path):', '    if done(path):', '        out.append(path[:])      # COPY path, never append path directly', '        return', '    for i in range(start, len(nums)):', '        path.append(nums[i])     # choose', '        backtrack(i + 1, path)   # explore', '        path.pop()               # un-choose'],
    java: ['void backtrack(int start, List<Integer> path, int[] nums, List<List<Integer>> out) {', '    if (done(path)) { out.add(new ArrayList<>(path)); return; }', '    for (int i = start; i < nums.length; i++) {', '        path.add(nums[i]);', '        backtrack(i + 1, path, nums, out);', '        path.remove(path.size() - 1);', '    }', '}'],
    cpp: ['void backtrack(int start, vector<int>& path, vector<int>& nums, vector<vector<int>>& out) {', '    if (done(path)) { out.push_back(path); return; }', '    for (int i = start; i < (int)nums.size(); i++) {', '        path.push_back(nums[i]);', '        backtrack(i + 1, path, nums, out);', '        path.pop_back();', '    }', '}'],
    js: ['function backtrack(start, path) {', '  if (done(path)) { out.push([...path]); return; }', '  for (let i = start; i < nums.length; i++) {', '    path.push(nums[i]);', '    backtrack(i + 1, path);', '    path.pop();', '  }', '}'],
  },
  notes: {
    py: { 2: '`path[:]` makes a shallow copy; without it, `out` holds empty `[]` at the end!' },
    java: { 1: '`new ArrayList<>(path)` snapshots the list before `path.remove(...)` mutates it later.' },
    cpp: { 0: 'Pass `path` by reference (`&`) for speed; `push_back(path)` copies the vector automatically.' },
    js: { 1: '`[...path]` clones the array before `path.pop()` empties it.' },
  },
};

// ---------- the lesson ----------

const REC_BASICS = P('Base case and trusting the smaller call', [
  {
    type: 'story',
    title: 'Opening nested dolls',
    body: [
      'Imagine Russian nesting dolls. To count how many dolls are inside the outer one, you do NOT need to open them all in your head: open ONE doll, ask "how many are inside the smaller one?", and add `1`. When you hit the tiny solid doll with nothing inside (**base case**), stop and return `1`.',
      'Every recursive function needs just two things: a **base case** that terminates cleanly, and a **recursive step** that moves strictly toward that base case.',
      '**Power of Two:** `n > 0 and (n == 1 or (n % 2 == 0 and isPowerOfTwo(n // 2)))`. **Reverse String:** swap `s[l], s[r]`, recurse `(l + 1, r - 1)` until `l >= r`.',
    ],
    views: [vars({ 'fib(0)': 0, 'fib(1)': 1, 'fib(n)': 'fib(n-1) + fib(n-2)' })],
    note: 'base case first, shrink every call',
  },
  {
    type: 'dryrun',
    title: 'Dry run: Fibonacci call tree',
    intro: 'Watch plain recursion branch into a call tree (`n` from 1 to 4).',
    code: FIB_CODE,
    simulate: simulateFib,
    input: 4,
    inputLabel: 'n (1 to 4)',
    parseInput: (t) => parseNumber(t, { min: 1, max: 4 }),
    formatInput: (v) => String(v),
  },
  {
    type: 'mistake',
    title: 'Forgetting the copy step when recording an answer',
    body: [
      'In Python/Java/JS, `path` is a single mutable list shared across every recursion frame.',
      'If you write `out.append(path)` without copying (`path[:]` / `new ArrayList<>(path)` / `[...path]`), every entry in `out` points to the same list — and by the time backtracking finishes popping everything, `out` contains a bunch of `[]`!',
    ],
    wrong: ['out.append(path)         # saves a reference to the shared mutating list!'],
    right: ['out.append(path[:])      # saves an independent snapshot right now'],
  },
]);

const SUBSETS_PERMS = P('Choose, explore, un-choose', [
  {
    type: 'explain',
    title: 'Three patterns that cover 80% of backtracking',
    body: [
      '**Subsets (`2^n`):** pass index `start` so we only pick elements to the right (`dfs(i + 1)`). Never looks backwards, so `[1,2]` never repeats as `[2,1]`.',
      '**Permutations (`n!`):** order DOES matter (`[1,2]` and `[2,1]` are both wanted). Loop from `0..n-1` with a `used[i]` boolean array instead of `start`.',
      '**Phone Letter Combinations:** one digit per depth `idx`; loop only over that digit\'s letters (`"abc"`, `"def"`, ...).',
    ],
    views: [arr(['choose x', '-> recurse', '-> pop x'], { label: 'the rhythm of every backtrack call', showIndex: false, marks: { 0: 'current', 1: 'done', 2: 'new' } })],
  },
  {
    type: 'dryrun',
    title: 'Dry run: subsets decision tree',
    intro: 'Keep 1 to 3 numbers so you can trace every branch (`choose` then `pop` then `skip`).',
    code: SUB_CODE,
    simulate: simulateSubsets,
    input: [1, 2, 3],
    inputLabel: 'up to 3 numbers',
    parseInput: (t) => parseList(t, { min: -9, max: 9, minLen: 1, maxLen: 3 }),
    formatInput: listText,
  },
  SYN_BT,
]);

const CORE_BT = P('Reusing elements, skipping duplicates & pruning', [
  {
    type: 'explain',
    title: 'Sorting unlocks pruning AND duplicate skipping',
    body: [
      'In **Subsets II** (`nums = [1, 2, 2]`), picking the second `2` at the same tree level creates a duplicate `[1, 2]`. Fix: **sort `nums` first**, and inside the loop write `if j > start and nums[j] == nums[j - 1]: continue`. Note `j > start` (NOT `j > 0`) — it still lets you pick the second `2` one level *deeper* (`[1, 2, 2]`)!',
      'In **Palindrome Partitioning**, at index `start`, try every cut `end` from `start..n-1`. Only recurse on `end + 1` if `s[start..end]` is already a palindrome.',
    ],
    code: [
      '# Subsets II duplicate skip:',
      'nums.sort()',
      'for j in range(start, len(nums)):',
      '    if j > start and nums[j] == nums[j - 1]:',
      '        continue      # skip duplicate sibling at THIS depth',
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: combination sum (reuse + sorted pruning)',
    intro: 'Input is `candidates | target`. Pass `j` (not `j + 1`) so elements can be reused, and `break` as soon as `cand > remain`.',
    code: COMB_CODE,
    simulate: simulateCombSum,
    input: { nums: [2, 3, 6, 7], k: 7 },
    inputLabel: 'candidates | target',
    parseInput: (t) => parseListAndNumber(t, { min: 1, max: 20, minLen: 1, maxLen: 5 }, { min: 1, max: 15 }),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
  {
    type: 'quiz',
    title: 'Quick check: j > start vs j > 0',
    ask: {
      q: 'In Subsets II with sorted `nums = [1, 2, 2]`, why do we check `if j > start and nums[j] == nums[j - 1]` instead of `j > 0`?',
      options: opts('j > 0 would ban picking both 2s for [1, 2, 2]', 'j is always 0 at the base case', 'j > start sorts the output'),
      answer: 'j > 0 would ban picking both 2s for [1, 2, 2]',
      why: 'When picking the second `2` one recursion depth deeper, `start == j == 2`, so `j > start` is FALSE and `[1, 2, 2]` is allowed; when skipping back at the parent level, `j == 2 > start (1)`, so the duplicate branch is skipped.',
    },
  },
]);

const HARD_BT = P('2D grids, N-Queens & Sudoku', [
  {
    type: 'dryrun',
    title: 'Dry run: Word Search on a 3×4 grid',
    intro: 'Board is fixed (`ABCE / SFCS / ADEE`). Try `"abcced"` (found!) or `"abcb"` (cannot reuse B!).',
    code: WORD_CODE,
    simulate: simulateWordSearch,
    input: 'abcced',
    inputLabel: 'word (1 to 8 letters)',
    parseInput: (t) => parseWord(t, { minLen: 1, maxLen: 8 }),
    formatInput: (v) => v,
  },
  {
    type: 'explain',
    title: 'N-Queens & Sudoku: O(1) conflict checking with sets',
    body: [
      'In **N-Queens**, place **one queen per row `r`** (never loop over all `n²` squares!). You only need 3 sets to test safety in `O(1)` time: `cols` (`c`), `posDiag` (`r + c` stays constant along `/` diagonals), and `negDiag` (`r - c` stays constant along `\\` diagonals).',
      'In **Sudoku Solver**, track which digits `1..9` are used in `rows[r]`, `cols[c]`, and `boxes[(r // 3) * 3 + c // 3]`. Try digits only for empty `.` cells and return `True` the moment all empty cells are filled.',
    ],
    code: [
      '# N-Queens O(1) conflict sets while placing row r:',
      'if c in cols or (r - c) in diag1 or (r + c) in diag2:',
      '    continue',
      'cols.add(c); diag1.add(r - c); diag2.add(r + c)',
      'dfs(r + 1)',
      'cols.remove(c); diag1.remove(r - c); diag2.remove(r + c)',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: N-Queens diagonals',
    ask: {
      q: 'Two squares `(1, 3)` and `(2, 4)` lie on the same `\\` diagonal. Which expression gives the SAME value for both squares?',
      options: opts('r - c', 'r + c', 'r * c', 'r / c'),
      answer: 'r - c',
      why: 'Moving down-right adds +1 to BOTH `r` and `c`, so their difference `r - c` stays `-2` along the entire diagonal!',
    },
  },
]);

export default {
  id: 'recursion-and-backtracking',
  days: {
    33: [REC_BASICS],
    34: [SUBSETS_PERMS],
    35: [CORE_BT],
    36: [HARD_BT],
  },
  uses: {
    'fibonacci-number': 'two recursive calls + base case (later memoized)',
    'power-of-two': 'divide by 2 recursively until n == 1',
    'reverse-string': 'swap outer pair and recurse inward',
    subsets: 'include / exclude decision tree',
    permutations: 'used[] array over all 0..n-1 choices',
    'letter-combinations-of-a-phone-number': 'one digit per depth, loop its letters',
    'combination-sum': 'sorted pruning + pass j so numbers repeat',
    'subsets-ii': 'sort + skip j > start when nums[j] == nums[j - 1]',
    'palindrome-partitioning': 'cut at start..end only when slice is a palindrome',
    'word-search': 'grid DFS marking visited "#" and restoring on backtrack',
    'n-queens': 'place row by row checking cols, r-c, and r+c sets',
    'sudoku-solver': 'backtrack empty cells with row/col/box digit sets',
  },
};
