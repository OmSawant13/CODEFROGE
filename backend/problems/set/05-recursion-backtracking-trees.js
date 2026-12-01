/* Batch 5: recursion, backtracking and binary trees.
 * Checkers must be self-contained (they are stored as source text). */
const { randomTree, bstFrom, balancedBst, toLevelOrder } = require('../_lib');

// Rebuild a node tree from LeetCode level order (for generators only).
function fromLevel(v) {
  if (!v.length || v[0] === null) return null;
  const root = { v: v[0], l: null, r: null };
  const q = [root];
  let i = 1;
  for (let h = 0; h < q.length && i < v.length; h += 1) {
    const n = q[h];
    if (i < v.length && v[i] !== null) { n.l = { v: v[i], l: null, r: null }; q.push(n.l); }
    i += 1;
    if (i < v.length && v[i] !== null) { n.r = { v: v[i], l: null, r: null }; q.push(n.r); }
    i += 1;
  }
  return root;
}
const preorder = (n, out = []) => { if (n) { out.push(n.v); preorder(n.l, out); preorder(n.r, out); } return out; };
const inorder = (n, out = []) => { if (n) { inorder(n.l, out); out.push(n.v); inorder(n.r, out); } return out; };
const skewed = (vals) => {
  let root = null;
  for (let i = vals.length - 1; i >= 0; i -= 1) root = { v: vals[i], l: null, r: root };
  return toLevelOrder(root);
};

function sudokuPuzzle(rng, holes) {
  const base = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => ((r * 3 + Math.floor(r / 3) + c) % 9) + 1));
  const digits = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const band = () => rng.shuffle([0, 1, 2]).flatMap((b) => rng.shuffle([0, 1, 2]).map((x) => b * 3 + x));
  const rows = band();
  const cols = band();
  const grid = rows.map((r) => cols.map((c) => String(digits[base[r][c] - 1])));
  const cells = rng.shuffle(Array.from({ length: 81 }, (_, i) => i)).slice(0, holes);
  for (const i of cells) grid[Math.floor(i / 9)][i % 9] = '.';
  return grid;
}

module.exports = [
  {
    slug: 'fibonacci-number',
    title: 'Fibonacci Number',
    difficulty: 'Easy',
    tags: ['Math', 'Recursion', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/fibonacci-number/',
    statement: 'F(0) = 0, F(1) = 1 and F(n) = F(n - 1) + F(n - 2). Return F(n).',
    constraints: ['0 <= n <= 30'],
    signature: { functionName: 'fib', params: [{ name: 'n', type: 'int' }], returnType: 'int' },
    examples: [{ args: [2], output: 1 }, { args: [3], output: 2 }, { args: [4], output: 3 }],
    edgeCases: [[0], [1], [30]],
    generate: (rng) => [[rng.int(5, 29)]],
    reference: `class Solution:
    def fib(self, n: int) -> int:
        a, b = 0, 1
        for _ in range(n):
            a, b = b, a + b
        return a`,
    hints: ['Plain recursion recomputes the same values exponentially many times. Remember them, or build up from the bottom.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Iterate keeping the last two values. Memoised recursion is the stepping stone to dynamic programming.',
  },
  {
    slug: 'power-of-two',
    title: 'Power of Two',
    difficulty: 'Easy',
    tags: ['Math', 'Bit Manipulation', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/power-of-two/',
    statement: 'Return `true` if `n` equals 2^x for some integer x ≥ 0.',
    constraints: ['-2^31 <= n <= 2^31 - 1'],
    signature: { functionName: 'isPowerOfTwo', params: [{ name: 'n', type: 'int' }], returnType: 'bool' },
    examples: [{ args: [1], output: true }, { args: [16], output: true }, { args: [3], output: false }],
    edgeCases: [[0], [-16], [1073741824], [2147483647], [-2147483648]],
    generate: (rng) => [[rng.int(1, 2147483647)], [2 ** rng.int(0, 30)]],
    reference: `class Solution:
    def isPowerOfTwo(self, n: int) -> bool:
        return n > 0 and n & (n - 1) == 0`,
    hints: ['A power of two has exactly one 1 bit.'],
    complexity: { time: 'O(1)', space: 'O(1)' },
    editorial: 'n > 0 and n & (n - 1) == 0, because n - 1 flips the lowest set bit and everything below it.',
  },
  {
    slug: 'reverse-string',
    title: 'Reverse String',
    difficulty: 'Easy',
    tags: ['Strings', 'Two Pointers', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/reverse-string/',
    statement: 'Reverse the character array `s` **in place** using O(1) extra memory.',
    constraints: ['1 <= s.length <= 10^5', 's[i] is a printable ASCII character'],
    signature: { functionName: 'reverseString', params: [{ name: 's', type: 'char[]' }], returnType: 'void', outputParam: 's' },
    examples: [{ args: [['h', 'e', 'l', 'l', 'o']], output: ['o', 'l', 'l', 'e', 'h'] }, { args: [['H', 'a', 'n', 'n', 'a', 'h']], output: ['h', 'a', 'n', 'n', 'a', 'H'] }],
    edgeCases: [[['x']]],
    generate: (rng) => [[rng.string(100000, 'abcXYZ019!? ').split('')]],
    reference: `class Solution:
    def reverseString(self, s: List[str]) -> None:
        i, j = 0, len(s) - 1
        while i < j:
            s[i], s[j] = s[j], s[i]; i += 1; j -= 1`,
    hints: ['Swap the two ends and move inward.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Two pointers swapping toward the middle.',
  },
  {
    slug: 'subsets',
    title: 'Subsets',
    difficulty: 'Medium',
    tags: ['Arrays', 'Backtracking', 'Bit Manipulation'],
    leetcode: 'https://leetcode.com/problems/subsets/',
    statement: 'All values in `nums` are distinct. Return every subset (the power set), including the empty one, with no duplicates, in any order.',
    constraints: ['1 <= nums.length <= 10', '-10 <= nums[i] <= 10'],
    signature: { functionName: 'subsets', params: [{ name: 'nums', type: 'int[]' }], returnType: 'list<list<int>>', compareMode: 'unordered-nested' },
    examples: [{ args: [[1, 2, 3]], output: [[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]] }, { args: [[0]], output: [[], [0]] }],
    generate: (rng) => [[rng.distinct(10, -10, 10)], [rng.distinct(5, -10, 10)]],
    reference: `class Solution:
    def subsets(self, nums: List[int]) -> List[List[int]]:
        out = [[]]
        for x in nums:
            out += [s + [x] for s in out]
        return out`,
    hints: ['Each element is either in or out: 2^n subsets.'],
    complexity: { time: 'O(n · 2^n)', space: 'O(n · 2^n)' },
    editorial: 'Backtracking that decides include/exclude per element, or iteratively double the list of subsets for each new element.',
  },
  {
    slug: 'permutations',
    title: 'Permutations',
    difficulty: 'Medium',
    tags: ['Arrays', 'Backtracking'],
    leetcode: 'https://leetcode.com/problems/permutations/',
    statement: 'All values in `nums` are distinct. Return every ordering of them, in any order.',
    constraints: ['1 <= nums.length <= 6', '-10 <= nums[i] <= 10'],
    signature: { functionName: 'permute', params: [{ name: 'nums', type: 'int[]' }], returnType: 'list<list<int>>', compareMode: 'unordered' },
    examples: [{ args: [[1, 2, 3]], output: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] }, { args: [[0, 1]], output: [[0, 1], [1, 0]] }, { args: [[1]], output: [[1]] }],
    generate: (rng) => [[rng.distinct(6, -10, 10)], [rng.distinct(4, -10, 10)]],
    reference: `class Solution:
    def permute(self, nums: List[int]) -> List[List[int]]:
        return [list(p) for p in itertools.permutations(nums)]`,
    hints: ['Choose the first element, then recursively permute the rest.'],
    complexity: { time: 'O(n · n!)', space: 'O(n)' },
    editorial: 'Backtracking with a used[] array (or in-place swapping): at each depth try every unused value.',
  },
  {
    slug: 'letter-combinations-of-a-phone-number',
    title: 'Letter Combinations of a Phone Number',
    difficulty: 'Medium',
    tags: ['Strings', 'Backtracking', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/letter-combinations-of-a-phone-number/',
    statement: 'On a phone keypad, 2 = abc, 3 = def, 4 = ghi, 5 = jkl, 6 = mno, 7 = pqrs, 8 = tuv, 9 = wxyz. Given `digits` (2-9), return every letter string they could type, in any order. Empty input gives an empty list.',
    constraints: ['0 <= digits.length <= 4'],
    signature: { functionName: 'letterCombinations', params: [{ name: 'digits', type: 'string' }], returnType: 'list<string>', compareMode: 'unordered' },
    examples: [{ args: ['23'], output: ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf'] }, { args: [''], output: [] }, { args: ['2'], output: ['a', 'b', 'c'] }],
    edgeCases: [['79'], ['9999']],
    generate: (rng) => [[rng.string(4, '23456789')], [rng.string(3, '79')]],
    reference: `class Solution:
    def letterCombinations(self, digits: str) -> List[str]:
        if not digits: return []
        pad = {'2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'}
        return [''.join(p) for p in itertools.product(*(pad[d] for d in digits))]`,
    hints: ['For each digit, branch on each of its letters.'],
    complexity: { time: 'O(4^n · n)', space: 'O(n)' },
    editorial: 'Backtracking over digit positions, appending each possible letter.',
  },
  {
    slug: 'combination-sum',
    title: 'Combination Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Backtracking'],
    leetcode: 'https://leetcode.com/problems/combination-sum/',
    statement: '`candidates` are distinct positive integers and each may be used any number of times. Return every unique combination that sums to `target` (combinations differing only in order are the same), in any order.',
    constraints: ['1 <= candidates.length <= 30', '2 <= candidates[i] <= 40', '1 <= target <= 40'],
    signature: { functionName: 'combinationSum', params: [{ name: 'candidates', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'list<list<int>>', compareMode: 'unordered-nested' },
    examples: [{ args: [[2, 3, 6, 7], 7], output: [[2, 2, 3], [7]] }, { args: [[2, 3, 5], 8], output: [[2, 2, 2, 2], [2, 3, 3], [3, 5]] }, { args: [[2], 1], output: [] }],
    generate: (rng) => [[rng.distinct(10, 2, 15), 30], [rng.distinct(30, 2, 40), 40]],
    reference: `class Solution:
    def combinationSum(self, candidates: List[int], target: int) -> List[List[int]]:
        out = []; candidates.sort()
        def go(start, left, path):
            if left == 0: out.append(path[:]); return
            for i in range(start, len(candidates)):
                c = candidates[i]
                if c > left: break
                path.append(c); go(i, left - c, path); path.pop()
        go(0, target, [])
        return out`,
    hints: ['To avoid reordered duplicates, only allow candidates at or after the current index.'],
    complexity: { time: 'exponential', space: 'O(target)' },
    editorial: 'Backtracking with a start index; reusing an element means recursing with the same index. Sorting lets you stop early.',
  },
  {
    slug: 'subsets-ii',
    title: 'Subsets II',
    difficulty: 'Medium',
    tags: ['Arrays', 'Backtracking'],
    leetcode: 'https://leetcode.com/problems/subsets-ii/',
    statement: '`nums` may contain duplicates. Return every **distinct** subset, in any order.',
    constraints: ['1 <= nums.length <= 10', '-10 <= nums[i] <= 10'],
    signature: { functionName: 'subsetsWithDup', params: [{ name: 'nums', type: 'int[]' }], returnType: 'list<list<int>>', compareMode: 'unordered-nested' },
    examples: [{ args: [[1, 2, 2]], output: [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]] }, { args: [[0]], output: [[], [0]] }],
    generate: (rng) => [[rng.array(10, -2, 2)], [rng.array(10, -10, 10)]],
    reference: `class Solution:
    def subsetsWithDup(self, nums: List[int]) -> List[List[int]]:
        nums.sort(); out = []
        def go(start, path):
            out.append(path[:])
            for i in range(start, len(nums)):
                if i > start and nums[i] == nums[i - 1]: continue
                path.append(nums[i]); go(i + 1, path); path.pop()
        go(0, [])
        return out`,
    hints: ['Sort, then at each depth skip a value equal to the one you just tried.'],
    complexity: { time: 'O(n · 2^n)', space: 'O(n)' },
    editorial: 'Sorted backtracking; skipping equal siblings at the same depth avoids duplicate subsets.',
  },
  {
    slug: 'palindrome-partitioning',
    title: 'Palindrome Partitioning',
    difficulty: 'Medium',
    tags: ['Strings', 'Backtracking', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/palindrome-partitioning/',
    statement: 'Split `s` into pieces so that every piece is a palindrome. Return all such splits, in any order (each split lists its pieces left to right).',
    constraints: ['1 <= s.length <= 16', 'lowercase English letters'],
    signature: { functionName: 'partition', params: [{ name: 's', type: 'string' }], returnType: 'list<list<string>>', compareMode: 'unordered' },
    examples: [{ args: ['aab'], output: [['a', 'a', 'b'], ['aa', 'b']] }, { args: ['a'], output: [['a']] }],
    edgeCases: [['aaaa'], ['abc']],
    generate: (rng) => [[rng.string(16, 'ab')], [rng.string(12, 'abc')]],
    reference: `class Solution:
    def partition(self, s: str) -> List[List[str]]:
        out = []
        def go(i, path):
            if i == len(s): out.append(path[:]); return
            for j in range(i + 1, len(s) + 1):
                piece = s[i:j]
                if piece == piece[::-1]:
                    path.append(piece); go(j, path); path.pop()
        go(0, [])
        return out`,
    hints: ['Choose the first palindromic piece, then partition what remains.'],
    complexity: { time: 'O(n · 2^n)', space: 'O(n)' },
    editorial: 'Backtracking over cut positions; precomputing which substrings are palindromes (DP) speeds up the check.',
  },
  {
    slug: 'word-search',
    title: 'Word Search',
    difficulty: 'Medium',
    tags: ['Matrix', 'Backtracking', 'Strings'],
    leetcode: 'https://leetcode.com/problems/word-search/',
    statement: 'Return `true` if `word` can be traced in the letter grid by moving between horizontally or vertically adjacent cells, using each cell at most once.',
    constraints: ['1 <= m, n <= 6', '1 <= word.length <= 15', 'English letters'],
    signature: { functionName: 'exist', params: [{ name: 'board', type: 'char[][]' }, { name: 'word', type: 'string' }], returnType: 'bool' },
    examples: [
      { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'], output: true },
      { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'SEE'], output: true },
      { args: [[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCB'], output: false },
    ],
    edgeCases: [[[['a']], 'a'], [[['a', 'a']], 'aaa']],
    generate: (rng) => {
      const grid = Array.from({ length: 6 }, () => rng.string(6, 'AB').split(''));
      return [[grid, 'ABABABABABABABA'], [grid, 'AAAAAAAAAAAAAAB'], [Array.from({ length: 6 }, () => rng.string(6, 'ABCDE').split('')), 'ABCDE']];
    },
    reference: `class Solution:
    def exist(self, board: List[List[str]], word: str) -> bool:
        R, C = len(board), len(board[0])
        def go(r, c, i):
            if i == len(word): return True
            if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[i]: return False
            ch, board[r][c] = board[r][c], '#'
            found = any(go(r + dr, c + dc, i + 1) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            board[r][c] = ch
            return found
        return any(go(r, c, 0) for r in range(R) for c in range(C))`,
    hints: ['DFS from every cell matching the first letter; mark cells as used while they are on the current path.'],
    complexity: { time: 'O(m·n·3^L)', space: 'O(L)' },
    editorial: 'Backtracking DFS that temporarily overwrites visited cells and restores them on the way back.',
  },
  {
    slug: 'n-queens',
    title: 'N-Queens',
    difficulty: 'Hard',
    tags: ['Backtracking', 'Arrays'],
    leetcode: 'https://leetcode.com/problems/n-queens/',
    statement: 'Place `n` queens on an `n × n` board so that no two attack each other. Return every solution, in any order. Each solution is a list of `n` row strings where `Q` is a queen and `.` is empty.',
    constraints: ['1 <= n <= 9'],
    signature: { functionName: 'solveNQueens', params: [{ name: 'n', type: 'int' }], returnType: 'list<list<string>>', compareMode: 'unordered' },
    examples: [{ args: [4], output: [['.Q..', '...Q', 'Q...', '..Q.'], ['..Q.', 'Q...', '...Q', '.Q..']] }, { args: [1], output: [['Q']] }],
    edgeCases: [[2], [3], [8], [9]],
    reference: `class Solution:
    def solveNQueens(self, n: int) -> List[List[str]]:
        out, cols = [], []
        used_c, d1, d2 = set(), set(), set()
        def go(r):
            if r == n:
                out.append(['.' * c + 'Q' + '.' * (n - c - 1) for c in cols]); return
            for c in range(n):
                if c in used_c or r - c in d1 or r + c in d2: continue
                used_c.add(c); d1.add(r - c); d2.add(r + c); cols.append(c)
                go(r + 1)
                used_c.remove(c); d1.remove(r - c); d2.remove(r + c); cols.pop()
        go(0)
        return out`,
    hints: ['Place one queen per row. Track used columns and both diagonals (r - c and r + c).'],
    complexity: { time: 'O(n!)', space: 'O(n)' },
    editorial: 'Row-by-row backtracking with three sets for columns and the two diagonal directions.',
  },
  {
    slug: 'sudoku-solver',
    title: 'Sudoku Solver',
    difficulty: 'Hard',
    tags: ['Matrix', 'Backtracking', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/sudoku-solver/',
    statement: 'Fill the empty cells (`.`) of the 9×9 board **in place** so that each row, each column and each 3×3 box contains the digits 1-9 exactly once. The puzzle is guaranteed to be solvable; any valid completion that keeps the given digits is accepted.',
    constraints: ['board is 9 × 9', 'board[i][j] is a digit or "."'],
    signature: { functionName: 'solveSudoku', params: [{ name: 'board', type: 'char[][]' }], returnType: 'void', outputParam: 'board' },
    checker: (args, out) => {
      const given = args[0];
      if (!Array.isArray(out) || out.length !== 9) return false;
      const seen = new Set();
      for (let r = 0; r < 9; r += 1) {
        if (!Array.isArray(out[r]) || out[r].length !== 9) return false;
        for (let c = 0; c < 9; c += 1) {
          const v = out[r][c];
          if (!/^[1-9]$/.test(v)) return false;
          if (given[r][c] !== '.' && given[r][c] !== v) return false;
          const keys = [`r${r}${v}`, `c${c}${v}`, `b${Math.floor(r / 3)}${Math.floor(c / 3)}${v}`];
          for (const k of keys) { if (seen.has(k)) return false; seen.add(k); }
        }
      }
      return true;
    },
    examples: [{
      args: [[
        ['5', '3', '.', '.', '7', '.', '.', '.', '.'], ['6', '.', '.', '1', '9', '5', '.', '.', '.'], ['.', '9', '8', '.', '.', '.', '.', '6', '.'],
        ['8', '.', '.', '.', '6', '.', '.', '.', '3'], ['4', '.', '.', '8', '.', '3', '.', '.', '1'], ['7', '.', '.', '.', '2', '.', '.', '.', '6'],
        ['.', '6', '.', '.', '.', '.', '2', '8', '.'], ['.', '.', '.', '4', '1', '9', '.', '.', '5'], ['.', '.', '.', '.', '8', '.', '.', '7', '9'],
      ]],
    }],
    generate: (rng) => [[sudokuPuzzle(rng, 40)], [sudokuPuzzle(rng, 50)], [sudokuPuzzle(rng, 55)]],
    reference: `class Solution:
    def solveSudoku(self, board: List[List[str]]) -> None:
        rows = [set() for _ in range(9)]; cols = [set() for _ in range(9)]; boxes = [set() for _ in range(9)]
        empty = []
        for r in range(9):
            for c in range(9):
                v = board[r][c]
                if v == '.': empty.append((r, c))
                else: rows[r].add(v); cols[c].add(v); boxes[r // 3 * 3 + c // 3].add(v)
        def go():
            if not empty: return True
            # most constrained cell first
            best = min(range(len(empty)), key=lambda i: 9 - len(rows[empty[i][0]] | cols[empty[i][1]] | boxes[empty[i][0] // 3 * 3 + empty[i][1] // 3]))
            empty[best], empty[-1] = empty[-1], empty[best]
            r, c = empty.pop(); b = r // 3 * 3 + c // 3
            for v in '123456789':
                if v in rows[r] or v in cols[c] or v in boxes[b]: continue
                board[r][c] = v; rows[r].add(v); cols[c].add(v); boxes[b].add(v)
                if go(): return True
                rows[r].remove(v); cols[c].remove(v); boxes[b].remove(v)
            board[r][c] = '.'; empty.append((r, c))
            return False
        go()`,
    hints: ['Backtrack cell by cell; keep sets of used digits per row, column and box.', 'Filling the most constrained cell first prunes enormously.'],
    complexity: { time: 'exponential worst case, fast in practice', space: 'O(81)' },
    editorial: 'Backtracking with constraint sets and the minimum-remaining-values heuristic.',
  },
  {
    slug: 'binary-tree-inorder-traversal',
    title: 'Binary Tree Inorder Traversal',
    difficulty: 'Easy',
    tags: ['Trees', 'Stacks', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/binary-tree-inorder-traversal/',
    statement: 'Return the node values in inorder: left subtree, node, right subtree. Try it iteratively too.',
    constraints: ['0 <= number of nodes <= 100', '-100 <= Node.val <= 100'],
    signature: { functionName: 'inorderTraversal', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'list<int>' },
    examples: [{ args: [[1, null, 2, 3]], output: [1, 3, 2] }, { args: [[]], output: [] }, { args: [[1]], output: [1] }],
    generate: (rng) => [[randomTree(rng, 100, -100, 100)], [randomTree(rng, 30, -100, 100)]],
    reference: `class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        out, st, cur = [], [], root
        while cur or st:
            while cur: st.append(cur); cur = cur.left
            cur = st.pop(); out.append(cur.val); cur = cur.right
        return out`,
    hints: ['Iteratively: push left children on a stack until you fall off, then visit and go right.'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'Recursion is three lines; the iterative version simulates the call stack explicitly.',
  },
  {
    slug: 'binary-tree-preorder-traversal',
    title: 'Binary Tree Preorder Traversal',
    difficulty: 'Easy',
    tags: ['Trees', 'Stacks', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/binary-tree-preorder-traversal/',
    statement: 'Return the node values in preorder: node, left subtree, right subtree.',
    constraints: ['0 <= number of nodes <= 100', '-100 <= Node.val <= 100'],
    signature: { functionName: 'preorderTraversal', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'list<int>' },
    examples: [{ args: [[1, null, 2, 3]], output: [1, 2, 3] }, { args: [[]], output: [] }],
    generate: (rng) => [[randomTree(rng, 100, -100, 100)]],
    reference: `class Solution:
    def preorderTraversal(self, root: Optional[TreeNode]) -> List[int]:
        out, st = [], [root] if root else []
        while st:
            n = st.pop(); out.append(n.val)
            if n.right: st.append(n.right)
            if n.left: st.append(n.left)
        return out`,
    hints: ['With a stack, push the right child before the left one.'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'Visit, then push right and left so left is processed first.',
  },
  {
    slug: 'binary-tree-level-order-traversal',
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    tags: ['Trees', 'Queues'],
    leetcode: 'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    statement: 'Return the values level by level, top to bottom, each level left to right.',
    constraints: ['0 <= number of nodes <= 2000', '-1000 <= Node.val <= 1000'],
    signature: { functionName: 'levelOrder', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'list<list<int>>' },
    examples: [{ args: [[3, 9, 20, null, null, 15, 7]], output: [[3], [9, 20], [15, 7]] }, { args: [[1]], output: [[1]] }, { args: [[]], output: [] }],
    generate: (rng) => [[randomTree(rng, 2000, -1000, 1000)]],
    reference: `class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> List[List[int]]:
        out, q = [], deque([root] if root else [])
        while q:
            out.append([])
            for _ in range(len(q)):
                n = q.popleft(); out[-1].append(n.val)
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
        return out`,
    hints: ['BFS with a queue; process exactly len(queue) nodes per level.'],
    complexity: { time: 'O(n)', space: 'O(width)' },
    editorial: 'Breadth-first search, grouping nodes by the queue size at the start of each level.',
  },
  {
    slug: 'maximum-depth-of-binary-tree',
    title: 'Maximum Depth of Binary Tree',
    difficulty: 'Easy',
    tags: ['Trees', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    statement: 'Return the number of nodes on the longest path from the root down to a leaf.',
    constraints: ['0 <= number of nodes <= 10^4'],
    signature: { functionName: 'maxDepth', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'int' },
    examples: [{ args: [[3, 9, 20, null, null, 15, 7]], output: 3 }, { args: [[1, null, 2]], output: 2 }],
    edgeCases: [[[]]],
    generate: (rng) => [[randomTree(rng, 10000, -100, 100)], [skewed(rng.array(3000, -100, 100))]],
    reference: `class Solution:
    def maxDepth(self, root: Optional[TreeNode]) -> int:
        depth, q = 0, deque([root] if root else [])
        while q:
            depth += 1
            for _ in range(len(q)):
                n = q.popleft()
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
        return depth`,
    hints: ['depth(node) = 1 + max(depth(left), depth(right)).'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'The classic one-line recursion; BFS counting levels avoids deep recursion on skewed trees.',
  },
  {
    slug: 'same-tree',
    title: 'Same Tree',
    difficulty: 'Easy',
    tags: ['Trees', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/same-tree/',
    statement: 'Return `true` if the two trees have the same shape and the same value at every position.',
    constraints: ['0 <= number of nodes <= 100'],
    signature: { functionName: 'isSameTree', params: [{ name: 'p', type: 'TreeNode' }, { name: 'q', type: 'TreeNode' }], returnType: 'bool' },
    examples: [{ args: [[1, 2, 3], [1, 2, 3]], output: true }, { args: [[1, 2], [1, null, 2]], output: false }, { args: [[1, 2, 1], [1, 1, 2]], output: false }],
    edgeCases: [[[], []], [[1], []]],
    generate: (rng) => {
      const t = randomTree(rng, 100, -10, 10);
      const u = t.slice(); const i = u.findIndex((x, k) => k > 50 && x !== null); if (i >= 0) u[i] += 1;
      return [[t, t], [t, u]];
    },
    reference: `class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if not p or not q: return p is q
        return p.val == q.val and self.isSameTree(p.left, q.left) and self.isSameTree(p.right, q.right)`,
    hints: ['Compare the roots, then the left subtrees and the right subtrees.'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'Simultaneous recursion on both trees.',
  },
  {
    slug: 'symmetric-tree',
    title: 'Symmetric Tree',
    difficulty: 'Easy',
    tags: ['Trees', 'Recursion', 'Queues'],
    leetcode: 'https://leetcode.com/problems/symmetric-tree/',
    statement: 'Return `true` if the tree is a mirror image of itself around its center.',
    constraints: ['1 <= number of nodes <= 1000', '-100 <= Node.val <= 100'],
    signature: { functionName: 'isSymmetric', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'bool' },
    examples: [{ args: [[1, 2, 2, 3, 4, 4, 3]], output: true }, { args: [[1, 2, 2, null, 3, null, 3]], output: false }],
    edgeCases: [[[1]]],
    generate: (rng) => {
      const half = fromLevel(randomTree(rng, 400, -5, 5));
      const mirror = (n) => (n ? { v: n.v, l: mirror(n.r), r: mirror(n.l) } : null);
      const sym = toLevelOrder({ v: 0, l: half, r: mirror(half) });
      const bad = sym.slice(); const i = bad.findIndex((x, k) => k > 100 && x !== null); if (i >= 0) bad[i] = 99;
      return [[sym], [bad]];
    },
    reference: `class Solution:
    def isSymmetric(self, root: Optional[TreeNode]) -> bool:
        def mirror(a, b):
            if not a or not b: return a is b
            return a.val == b.val and mirror(a.left, b.right) and mirror(a.right, b.left)
        return mirror(root.left, root.right)`,
    hints: ['Two subtrees are mirrors when roots match and left-of-one mirrors right-of-other.'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'Recursive mirror comparison of the left and right subtrees.',
  },
  {
    slug: 'lowest-common-ancestor-of-a-binary-tree',
    title: 'Lowest Common Ancestor of a Binary Tree',
    difficulty: 'Medium',
    tags: ['Trees', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/',
    statement: 'Return the lowest node that has both `p` and `q` as descendants (a node counts as its own descendant). All values are unique and both nodes exist.\n\nIn the examples, `p` and `q` are given by value; your function receives the nodes themselves. The judge shows the value of the node you return.',
    constraints: ['2 <= number of nodes <= 10^5', 'values are unique', 'p != q'],
    signature: {
      functionName: 'lowestCommonAncestor',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'p', type: 'TreeNodeRef', in: 'root' }, { name: 'q', type: 'TreeNodeRef', in: 'root' }],
      returnType: 'TreeNode',
      returnAs: 'val',
    },
    examples: [{ args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1], output: 3 }, { args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4], output: 5 }, { args: [[1, 2], 1, 2], output: 1 }],
    generate: (rng) => {
      const vals = rng.distinct(20000, -1e9, 1e9);
      const t = randomTree(rng, 20000, 0, 0, vals);
      const [p, q] = rng.shuffle(vals).slice(0, 2);
      return [[t, p, q], [t, vals[0], vals[19999]]];
    },
    reference: `class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        parent = {root: None}; st = [root]
        while p not in parent or q not in parent:
            n = st.pop()
            for c in (n.left, n.right):
                if c: parent[c] = n; st.append(c)
        anc = set()
        while p: anc.add(p); p = parent[p]
        while q not in anc: q = parent[q]
        return q`,
    hints: ['If p and q are in different subtrees of a node, that node is the answer.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Recursively return the node if it is p or q; a node that receives non-null from both sides is the LCA. Parent pointers plus an ancestor set avoid deep recursion.',
  },
  {
    slug: 'lowest-common-ancestor-of-a-binary-search-tree',
    title: 'Lowest Common Ancestor of a Binary Search Tree',
    difficulty: 'Medium',
    tags: ['Trees', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/',
    statement: 'Same as the binary-tree version, but the tree is a binary search tree. Use the ordering to do better.\n\nThe judge shows the value of the node you return.',
    constraints: ['2 <= number of nodes <= 10^5', 'values are unique', 'p and q exist'],
    signature: {
      functionName: 'lowestCommonAncestor',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'p', type: 'TreeNodeRef', in: 'root' }, { name: 'q', type: 'TreeNodeRef', in: 'root' }],
      returnType: 'TreeNode',
      returnAs: 'val',
    },
    examples: [{ args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], output: 6 }, { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], output: 2 }],
    generate: (rng) => {
      const vals = rng.distinct(20000, -1e9, 1e9);
      const t = bstFrom(rng.shuffle(vals));
      const [p, q] = rng.shuffle(vals).slice(0, 2);
      return [[t, p, q]];
    },
    reference: `class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        lo, hi = min(p.val, q.val), max(p.val, q.val)
        while not (lo <= root.val <= hi):
            root = root.left if root.val > hi else root.right
        return root`,
    hints: ['Walk down from the root: if both values are smaller go left, if both are larger go right.'],
    complexity: { time: 'O(h)', space: 'O(1)' },
    editorial: 'The LCA is the first node whose value lies between p and q (inclusive).',
  },
  {
    slug: 'search-in-a-binary-search-tree',
    title: 'Search in a Binary Search Tree',
    difficulty: 'Easy',
    tags: ['Trees', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/search-in-a-binary-search-tree/',
    statement: 'Return the subtree rooted at the node whose value is `val`, or null if no such node exists.',
    constraints: ['1 <= number of nodes <= 5000', '1 <= Node.val, val <= 10^7'],
    signature: { functionName: 'searchBST', params: [{ name: 'root', type: 'TreeNode' }, { name: 'val', type: 'int' }], returnType: 'TreeNode' },
    examples: [{ args: [[4, 2, 7, 1, 3], 2], output: [2, 1, 3] }, { args: [[4, 2, 7, 1, 3], 5], output: [] }],
    generate: (rng) => {
      const vals = rng.distinct(5000, 1, 1e7);
      const t = bstFrom(rng.shuffle(vals));
      return [[t, rng.pick(vals)], [t, 10000001 - 1]];
    },
    reference: `class Solution:
    def searchBST(self, root: Optional[TreeNode], val: int) -> Optional[TreeNode]:
        while root and root.val != val:
            root = root.left if val < root.val else root.right
        return root`,
    hints: ['Each comparison tells you which side the value must be on.'],
    complexity: { time: 'O(h)', space: 'O(1)' },
    editorial: 'Walk down comparing with each node.',
  },
  {
    slug: 'two-sum-iv-input-is-a-bst',
    title: 'Two Sum IV - Input is a BST',
    difficulty: 'Easy',
    tags: ['Trees', 'Hash Maps', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/two-sum-iv-input-is-a-bst/',
    statement: 'Return `true` if two different nodes of the BST have values adding up to `k`.',
    constraints: ['1 <= number of nodes <= 10^4', '-10^4 <= Node.val <= 10^4', '-10^5 <= k <= 10^5'],
    signature: { functionName: 'findTarget', params: [{ name: 'root', type: 'TreeNode' }, { name: 'k', type: 'int' }], returnType: 'bool' },
    examples: [{ args: [[5, 3, 6, 2, 4, null, 7], 9], output: true }, { args: [[5, 3, 6, 2, 4, null, 7], 28], output: false }],
    edgeCases: [[[1], 2]],
    generate: (rng) => {
      const vals = rng.distinct(10000, -10000, 10000);
      const t = bstFrom(rng.shuffle(vals));
      return [[t, vals[0] + vals[1]], [t, 100000], [t, 2 * vals[5]]];
    },
    reference: `class Solution:
    def findTarget(self, root: Optional[TreeNode], k: int) -> bool:
        seen, st = set(), [root]
        while st:
            n = st.pop()
            if not n: continue
            if k - n.val in seen: return True
            seen.add(n.val); st.append(n.left); st.append(n.right)
        return False`,
    hints: ['Any traversal plus a hash set works; an inorder list gives a sorted array for two pointers.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Traverse once, checking whether k - val has been seen.',
  },
  {
    slug: 'path-sum',
    title: 'Path Sum',
    difficulty: 'Easy',
    tags: ['Trees', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/path-sum/',
    statement: 'Return `true` if some root-to-leaf path has node values adding up to `targetSum`. A leaf has no children.',
    constraints: ['0 <= number of nodes <= 5000', '-1000 <= Node.val, targetSum <= 1000'],
    signature: { functionName: 'hasPathSum', params: [{ name: 'root', type: 'TreeNode' }, { name: 'targetSum', type: 'int' }], returnType: 'bool' },
    examples: [{ args: [[5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1], 22], output: true }, { args: [[1, 2, 3], 5], output: false }, { args: [[], 0], output: false }],
    edgeCases: [[[1, 2], 1]],
    generate: (rng) => [[randomTree(rng, 5000, -10, 10), 0], [randomTree(rng, 5000, -1000, 1000), 777]],
    reference: `class Solution:
    def hasPathSum(self, root: Optional[TreeNode], targetSum: int) -> bool:
        st = [(root, 0)] if root else []
        while st:
            n, s = st.pop(); s += n.val
            if not n.left and not n.right and s == targetSum: return True
            if n.left: st.append((n.left, s))
            if n.right: st.append((n.right, s))
        return False`,
    hints: ['Subtract the current value from the target as you go down; check at leaves.'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'DFS carrying the running sum; only leaves can complete a path.',
  },
  {
    slug: 'diameter-of-binary-tree',
    title: 'Diameter of Binary Tree',
    difficulty: 'Easy',
    tags: ['Trees', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/diameter-of-binary-tree/',
    statement: 'The diameter is the number of **edges** on the longest path between any two nodes (it need not pass through the root). Return it.',
    constraints: ['1 <= number of nodes <= 10^4'],
    signature: { functionName: 'diameterOfBinaryTree', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'int' },
    examples: [{ args: [[1, 2, 3, 4, 5]], output: 3 }, { args: [[1, 2]], output: 1 }],
    edgeCases: [[[1]]],
    generate: (rng) => [[randomTree(rng, 10000, -100, 100)], [skewed(rng.array(2000, 0, 9))]],
    reference: `class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        best = 0; height = {None: 0}; st = [(root, False)]
        while st:
            n, done = st.pop()
            if not n: continue
            if done:
                l, r = height[n.left], height[n.right]
                best = max(best, l + r); height[n] = 1 + max(l, r)
            else:
                st += [(n, True), (n.left, False), (n.right, False)]
        return best`,
    hints: ['At each node, the longest path through it is height(left) + height(right).'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'Post-order height computation that also updates a global best with left + right heights.',
  },
  {
    slug: 'validate-binary-search-tree',
    title: 'Validate Binary Search Tree',
    difficulty: 'Medium',
    tags: ['Trees', 'Recursion', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/validate-binary-search-tree/',
    statement: 'Return `true` if the tree is a valid BST: every node in a left subtree is **strictly** smaller than the node, and every node in a right subtree is strictly larger.',
    constraints: ['1 <= number of nodes <= 10^4', '-2^31 <= Node.val <= 2^31 - 1'],
    signature: { functionName: 'isValidBST', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'bool' },
    examples: [{ args: [[2, 1, 3]], output: true }, { args: [[5, 1, 4, null, null, 3, 6]], output: false }],
    edgeCases: [[[2, 2, 2]], [[5, 4, 6, null, null, 3, 7]], [[2147483647]]],
    generate: (rng) => {
      const vals = rng.distinct(10000, -2147483648, 2147483647);
      const good = bstFrom(rng.shuffle(vals));
      const bad = good.slice(); const i = bad.findIndex((x, k) => k > 5000 && x !== null); if (i >= 0) bad[i] = -bad[i] - 1;
      return [[good], [bad], [balancedBst(vals.slice().sort((a, b) => a - b))]];
    },
    reference: `class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        prev, st, cur = None, [], root
        while st or cur:
            while cur: st.append(cur); cur = cur.left
            cur = st.pop()
            if prev is not None and cur.val <= prev: return False
            prev = cur.val; cur = cur.right
        return True`,
    hints: ['Checking only parent vs child is not enough. Pass down the allowed range, or check that inorder is strictly increasing.'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'An inorder traversal of a BST is strictly increasing; alternatively recurse with (low, high) bounds.',
  },
  {
    slug: 'kth-smallest-element-in-a-bst',
    title: 'Kth Smallest Element in a BST',
    difficulty: 'Medium',
    tags: ['Trees', 'Stacks'],
    leetcode: 'https://leetcode.com/problems/kth-smallest-element-in-a-bst/',
    statement: 'Return the `k`-th smallest value (1-indexed) in the BST.',
    constraints: ['1 <= k <= n <= 10^4', '0 <= Node.val <= 10^4'],
    signature: { functionName: 'kthSmallest', params: [{ name: 'root', type: 'TreeNode' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[3, 1, 4, null, 2], 1], output: 1 }, { args: [[5, 3, 6, 2, 4, null, null, 1], 3], output: 3 }],
    generate: (rng) => {
      const vals = rng.distinct(10000, 0, 10000);
      const t = bstFrom(rng.shuffle(vals));
      return [[t, 1], [t, 10000], [t, rng.int(1, 10000)]];
    },
    reference: `class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        st, cur = [], root
        while True:
            while cur: st.append(cur); cur = cur.left
            cur = st.pop(); k -= 1
            if k == 0: return cur.val
            cur = cur.right`,
    hints: ['Inorder traversal visits values in increasing order. Stop at the k-th.'],
    complexity: { time: 'O(h + k)', space: 'O(h)' },
    editorial: 'Iterative inorder traversal that stops after k visits.',
  },
  {
    slug: 'construct-binary-tree-from-preorder-and-inorder-traversal',
    title: 'Construct Binary Tree from Preorder and Inorder Traversal',
    difficulty: 'Medium',
    tags: ['Trees', 'Arrays', 'Hash Maps', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/',
    statement: 'Given the preorder and inorder traversals of a tree with unique values, rebuild the tree and return its root.',
    constraints: ['1 <= n <= 3000', 'values are unique'],
    signature: { functionName: 'buildTree', params: [{ name: 'preorder', type: 'int[]' }, { name: 'inorder', type: 'int[]' }], returnType: 'TreeNode' },
    examples: [{ args: [[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], output: [3, 9, 20, null, null, 15, 7] }, { args: [[-1], [-1]], output: [-1] }],
    generate: (rng) => [3000, 50].map((n) => {
      const t = fromLevel(randomTree(rng, n, 0, 0, rng.distinct(n, -3000, 3000)));
      return [preorder(t), inorder(t)];
    }),
    reference: `class Solution:
    def buildTree(self, preorder: List[int], inorder: List[int]) -> Optional[TreeNode]:
        pos = {v: i for i, v in enumerate(inorder)}
        it = iter(preorder)
        def go(lo, hi):
            if lo > hi: return None
            v = next(it); node = TreeNode(v)
            node.left = go(lo, pos[v] - 1)
            node.right = go(pos[v] + 1, hi)
            return node
        return go(0, len(inorder) - 1)`,
    hints: ['The first preorder value is the root. Where is it in inorder, and what does that split?'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Consume preorder left to right; each value splits its inorder range into left and right subtrees. A hash map gives inorder positions in O(1).',
  },
];
