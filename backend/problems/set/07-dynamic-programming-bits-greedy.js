/* Batch 7: dynamic programming, bit manipulation and greedy.
 * Checkers must be self-contained (they are stored as source text). */
const { charGrid, intGrid, LOWER } = require('../_lib');

module.exports = [
  {
    slug: 'min-cost-climbing-stairs',
    title: 'Min Cost Climbing Stairs',
    difficulty: 'Easy',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/min-cost-climbing-stairs/',
    statement: 'Stepping on stair `i` costs `cost[i]`. You may start on stair 0 or 1, and after paying you climb 1 or 2 stairs. Return the minimum cost to get past the last stair.',
    constraints: ['2 <= cost.length <= 1000', '0 <= cost[i] <= 999'],
    signature: { functionName: 'minCostClimbingStairs', params: [{ name: 'cost', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[10, 15, 20]], output: 15 }, { args: [[1, 100, 1, 1, 1, 100, 1, 1, 100, 1]], output: 6 }],
    edgeCases: [[[0, 0]], [[5, 1]]],
    generate: (rng) => [[rng.array(1000, 0, 999)]],
    reference: `class Solution:
    def minCostClimbingStairs(self, cost: List[int]) -> int:
        a = b = 0
        for i in range(2, len(cost) + 1):
            a, b = b, min(b + cost[i - 1], a + cost[i - 2])
        return b`,
    hints: ['best(i) = min(best(i-1) + cost[i-1], best(i-2) + cost[i-2]).'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Bottom-up DP over the cheapest cost to stand on each step, keeping two variables.',
  },
  {
    slug: 'house-robber',
    title: 'House Robber',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/house-robber/',
    statement: 'Houses in a row hold `nums[i]` money. You cannot take from two adjacent houses. Return the most money you can take.',
    constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 400'],
    signature: { functionName: 'rob', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[1, 2, 3, 1]], output: 4 }, { args: [[2, 7, 9, 3, 1]], output: 12 }],
    edgeCases: [[[5]], [[2, 1, 1, 2]]],
    generate: (rng) => [[rng.array(100, 0, 400)]],
    reference: `class Solution:
    def rob(self, nums: List[int]) -> int:
        take = skip = 0
        for x in nums:
            take, skip = skip + x, max(take, skip)
        return max(take, skip)`,
    hints: ['For each house: rob it (and skip the previous one) or skip it.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'best(i) = max(best(i-1), best(i-2) + nums[i]).',
  },
  {
    slug: 'house-robber-ii',
    title: 'House Robber II',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/house-robber-ii/',
    statement: 'Same as House Robber, but the houses stand in a **circle**, so the first and last house are also adjacent.',
    constraints: ['1 <= nums.length <= 100', '0 <= nums[i] <= 1000'],
    signature: { functionName: 'rob', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[2, 3, 2]], output: 3 }, { args: [[1, 2, 3, 1]], output: 4 }, { args: [[1, 2, 3]], output: 3 }],
    edgeCases: [[[7]], [[1, 5]]],
    generate: (rng) => [[rng.array(100, 0, 1000)], [rng.array(99, 0, 1000)]],
    reference: `class Solution:
    def rob(self, nums: List[int]) -> int:
        def line(a):
            take = skip = 0
            for x in a: take, skip = skip + x, max(take, skip)
            return max(take, skip)
        if len(nums) == 1: return nums[0]
        return max(line(nums[1:]), line(nums[:-1]))`,
    hints: ['You never take both the first and the last house. Solve the line without one, then without the other.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Answer = max(House Robber on nums[1:], House Robber on nums[:-1]).',
  },
  {
    slug: 'partition-equal-subset-sum',
    title: 'Partition Equal Subset Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/partition-equal-subset-sum/',
    statement: 'Return `true` if `nums` can be split into two groups with equal sums.',
    constraints: ['1 <= nums.length <= 200', '1 <= nums[i] <= 100'],
    signature: { functionName: 'canPartition', params: [{ name: 'nums', type: 'int[]' }], returnType: 'bool' },
    examples: [{ args: [[1, 5, 11, 5]], output: true }, { args: [[1, 2, 3, 5]], output: false }],
    edgeCases: [[[1]], [[2, 2]]],
    generate: (rng) => [[rng.array(200, 1, 100)], [rng.array(200, 1, 100).map((x) => x * 2 - 1).slice(0, 199)], [[...Array(199).fill(100), 1]]],
    reference: `class Solution:
    def canPartition(self, nums: List[int]) -> bool:
        total = sum(nums)
        if total % 2: return False
        reach = 1
        for x in nums: reach |= reach << x
        return bool(reach >> (total // 2) & 1)`,
    hints: ['You need a subset summing to total / 2: a 0/1 knapsack on sums.'],
    complexity: { time: 'O(n · sum)', space: 'O(sum)' },
    editorial: 'Boolean DP over reachable sums, iterating sums downward per item (or a bitset shifted by each value).',
  },
  {
    slug: 'target-sum',
    title: 'Target Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming', 'Backtracking'],
    leetcode: 'https://leetcode.com/problems/target-sum/',
    statement: 'Put a `+` or `-` in front of every number in `nums`. Count the sign choices whose total equals `target`.',
    constraints: ['1 <= nums.length <= 20', '0 <= nums[i] <= 1000', 'sum(nums) <= 1000', '-1000 <= target <= 1000'],
    signature: { functionName: 'findTargetSumWays', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[1, 1, 1, 1, 1], 3], output: 5 }, { args: [[1], 1], output: 1 }],
    edgeCases: [[[0, 0, 0], 0], [[1], 2], [[100], -200]],
    generate: (rng) => [[rng.array(20, 0, 50), rng.int(-20, 20)], [rng.array(20, 0, 3), 1]],
    reference: `class Solution:
    def findTargetSumWays(self, nums: List[int], target: int) -> int:
        ways = Counter({0: 1})
        for x in nums:
            nxt = Counter()
            for s, c in ways.items():
                nxt[s + x] += c; nxt[s - x] += c
            ways = nxt
        return ways[target]`,
    hints: ['Track how many ways reach each running total.', 'Or: the plus-group P must satisfy P = (sum + target) / 2, a subset-count problem.'],
    complexity: { time: 'O(n · sum)', space: 'O(sum)' },
    editorial: 'DP over reachable sums with counts; the subset-sum transformation gives a 1-D knapsack.',
  },
  {
    slug: 'coin-change-ii',
    title: 'Coin Change II',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/coin-change-ii/',
    statement: 'With unlimited coins of each value in `coins`, count the combinations (order does not matter) that make exactly `amount`.',
    constraints: ['1 <= coins.length <= 300', '1 <= coins[i] <= 5000', 'coins are distinct', '0 <= amount <= 5000', 'the answer fits in a 32-bit int'],
    signature: { functionName: 'change', params: [{ name: 'amount', type: 'int' }, { name: 'coins', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [5, [1, 2, 5]], output: 4 }, { args: [3, [2]], output: 0 }, { args: [10, [10]], output: 1 }],
    edgeCases: [[0, [7]]],
    generate: (rng) => [[500, rng.distinct(10, 5, 100)], [5000, rng.distinct(20, 200, 5000)], [300, [3, 7, 11, 19]]],
    reference: `class Solution:
    def change(self, amount: int, coins: List[int]) -> int:
        ways = [1] + [0] * amount
        for c in coins:
            for v in range(c, amount + 1):
                ways[v] += ways[v - c]
        return ways[amount]`,
    hints: ['Loop over coins in the outer loop so each combination is counted once, regardless of order.'],
    complexity: { time: 'O(amount · coins)', space: 'O(amount)' },
    editorial: 'Unbounded knapsack counting: for each coin, ways[v] += ways[v - coin].',
  },
  {
    slug: 'longest-increasing-subsequence',
    title: 'Longest Increasing Subsequence',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/longest-increasing-subsequence/',
    statement: 'Return the length of the longest **strictly increasing** subsequence of `nums` (elements in order, not necessarily adjacent). Can you do O(n log n)?',
    constraints: ['1 <= nums.length <= 2500', '-10^4 <= nums[i] <= 10^4'],
    signature: { functionName: 'lengthOfLIS', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[10, 9, 2, 5, 3, 7, 101, 18]], output: 4 }, { args: [[0, 1, 0, 3, 2, 3]], output: 4 }, { args: [[7, 7, 7, 7]], output: 1 }],
    generate: (rng) => [[rng.array(2500, -10000, 10000)], [Array.from({ length: 2500 }, (_, i) => i)]],
    reference: `class Solution:
    def lengthOfLIS(self, nums: List[int]) -> int:
        tails = []
        for x in nums:
            i = bisect_left(tails, x)
            if i == len(tails): tails.append(x)
            else: tails[i] = x
        return len(tails)`,
    hints: ['O(n²): dp[i] = 1 + max dp[j] for j < i with nums[j] < nums[i].', 'O(n log n): keep the smallest possible tail for each length.'],
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    editorial: '"Patience sorting": tails[k] is the smallest tail of an increasing subsequence of length k + 1; binary search where each value goes.',
  },
  {
    slug: 'longest-common-subsequence',
    title: 'Longest Common Subsequence',
    difficulty: 'Medium',
    tags: ['Strings', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/longest-common-subsequence/',
    statement: 'Return the length of the longest sequence of characters that appears, in order (not necessarily contiguously), in both `text1` and `text2`.',
    constraints: ['1 <= text1.length, text2.length <= 1000', 'lowercase English letters'],
    signature: { functionName: 'longestCommonSubsequence', params: [{ name: 'text1', type: 'string' }, { name: 'text2', type: 'string' }], returnType: 'int' },
    examples: [{ args: ['abcde', 'ace'], output: 3 }, { args: ['abc', 'abc'], output: 3 }, { args: ['abc', 'def'], output: 0 }],
    generate: (rng) => [[rng.string(1000, 'abcd'), rng.string(1000, 'abcd')], [rng.string(1000, LOWER), rng.string(700, LOWER)]],
    reference: `class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        prev = [0] * (len(text2) + 1)
        for a in text1:
            cur = [0]
            for j, b in enumerate(text2):
                cur.append(prev[j] + 1 if a == b else max(prev[j + 1], cur[j]))
            prev = cur
        return prev[-1]`,
    hints: ['dp[i][j] = LCS of the first i and first j characters.'],
    complexity: { time: 'O(m·n)', space: 'O(n)' },
    editorial: 'If the last characters match, extend dp[i-1][j-1]; otherwise take the better of dropping one character from either string.',
  },
  {
    slug: 'edit-distance',
    title: 'Edit Distance',
    difficulty: 'Medium',
    tags: ['Strings', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/edit-distance/',
    statement: 'Return the minimum number of single-character inserts, deletes and replacements needed to turn `word1` into `word2`.',
    constraints: ['0 <= word1.length, word2.length <= 500', 'lowercase English letters'],
    signature: { functionName: 'minDistance', params: [{ name: 'word1', type: 'string' }, { name: 'word2', type: 'string' }], returnType: 'int' },
    examples: [{ args: ['horse', 'ros'], output: 3 }, { args: ['intention', 'execution'], output: 5 }],
    edgeCases: [['', ''], ['', 'abc'], ['abc', '']],
    generate: (rng) => [[rng.string(500, 'abc'), rng.string(500, 'abc')], [rng.string(500, LOWER), rng.string(300, LOWER)]],
    reference: `class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        prev = list(range(len(word2) + 1))
        for i, a in enumerate(word1, 1):
            cur = [i]
            for j, b in enumerate(word2, 1):
                cur.append(prev[j - 1] if a == b else 1 + min(prev[j - 1], prev[j], cur[j - 1]))
            prev = cur
        return prev[-1]`,
    hints: ['dp[i][j] = cost to convert the first i letters into the first j letters.'],
    complexity: { time: 'O(m·n)', space: 'O(n)' },
    editorial: 'Levenshtein DP: matching letters are free, otherwise 1 + min(replace, delete, insert).',
  },
  {
    slug: 'unique-paths',
    title: 'Unique Paths',
    difficulty: 'Medium',
    tags: ['Dynamic Programming', 'Math'],
    leetcode: 'https://leetcode.com/problems/unique-paths/',
    statement: 'A robot starts at the top-left of an `m × n` grid and moves only right or down. Count the paths to the bottom-right corner.',
    constraints: ['1 <= m, n <= 100', 'the answer is at most 2 * 10^9'],
    signature: { functionName: 'uniquePaths', params: [{ name: 'm', type: 'int' }, { name: 'n', type: 'int' }], returnType: 'int' },
    examples: [{ args: [3, 7], output: 28 }, { args: [3, 2], output: 3 }],
    edgeCases: [[1, 1], [1, 100], [17, 17], [100, 2], [23, 12]],
    reference: `class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        row = [1] * n
        for _ in range(m - 1):
            for j in range(1, n): row[j] += row[j - 1]
        return row[-1]`,
    hints: ['paths(r, c) = paths(r-1, c) + paths(r, c-1).'],
    complexity: { time: 'O(m·n)', space: 'O(n)' },
    editorial: 'Grid DP with one row, or the closed form C(m + n - 2, m - 1).',
  },
  {
    slug: 'minimum-path-sum',
    title: 'Minimum Path Sum',
    difficulty: 'Medium',
    tags: ['Matrix', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/minimum-path-sum/',
    statement: 'Moving only right or down from the top-left to the bottom-right of `grid`, return the smallest possible sum of the cells you visit.',
    constraints: ['1 <= m, n <= 200', '0 <= grid[i][j] <= 200'],
    signature: { functionName: 'minPathSum', params: [{ name: 'grid', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], output: 7 }, { args: [[[1, 2, 3], [4, 5, 6]]], output: 12 }],
    edgeCases: [[[[5]]]],
    generate: (rng) => [[intGrid(rng, 200, 200, 0, 200)], [intGrid(rng, 1, 200, 0, 200)]],
    reference: `class Solution:
    def minPathSum(self, grid: List[List[int]]) -> int:
        n = len(grid[0]); row = [float('inf')] * n; row[0] = 0
        for r in grid:
            row[0] += r[0]
            for j in range(1, n): row[j] = min(row[j], row[j - 1]) + r[j]
        return row[-1]`,
    hints: ['best(r, c) = grid[r][c] + min(best(r-1, c), best(r, c-1)).'],
    complexity: { time: 'O(m·n)', space: 'O(n)' },
    editorial: 'Same shape as Unique Paths, taking a minimum instead of a sum.',
  },
  {
    slug: 'longest-palindromic-substring',
    title: 'Longest Palindromic Substring',
    difficulty: 'Medium',
    tags: ['Strings', 'Dynamic Programming', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/longest-palindromic-substring/',
    statement: 'Return the longest contiguous piece of `s` that reads the same forwards and backwards. If several have the maximum length, any of them is accepted.',
    constraints: ['1 <= s.length <= 1000', 'digits and English letters'],
    signature: { functionName: 'longestPalindrome', params: [{ name: 's', type: 'string' }], returnType: 'string' },
    checker: (args, out, exp) => typeof out === 'string' && out.length === exp.length && args[0].includes(out) && out === [...out].reverse().join(''),
    examples: [{ args: ['babad'], output: 'bab', explanation: '"aba" is also accepted.' }, { args: ['cbbd'], output: 'bb' }],
    edgeCases: [['a'], ['ac'], ['aaaa']],
    generate: (rng) => [[rng.string(1000, 'ab')], [rng.string(1000, LOWER)], ['x' + 'ab'.repeat(400) + 'y']],
    reference: `class Solution:
    def longestPalindrome(self, s: str) -> str:
        best = ''
        for center in range(2 * len(s) - 1):
            l, r = center // 2, center // 2 + center % 2
            while l >= 0 and r < len(s) and s[l] == s[r]: l -= 1; r += 1
            if r - l - 1 > len(best): best = s[l + 1:r]
        return best`,
    hints: ['Every palindrome has a center (a letter or a gap between letters). Expand outward from each.'],
    complexity: { time: 'O(n²)', space: 'O(1)' },
    editorial: 'Expand around all 2n - 1 centers. Manacher’s algorithm does it in O(n).',
  },
  {
    slug: 'word-break',
    title: 'Word Break',
    difficulty: 'Medium',
    tags: ['Strings', 'Dynamic Programming', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/word-break/',
    statement: 'Return `true` if `s` can be split into a sequence of one or more words from `wordDict` (words may be reused).',
    constraints: ['1 <= s.length <= 300', '1 <= wordDict.length <= 1000', '1 <= word length <= 20', 'words are distinct'],
    signature: { functionName: 'wordBreak', params: [{ name: 's', type: 'string' }, { name: 'wordDict', type: 'list<string>' }], returnType: 'bool' },
    examples: [{ args: ['leetcode', ['leet', 'code']], output: true }, { args: ['applepenapple', ['apple', 'pen']], output: true }, { args: ['catsandog', ['cats', 'dog', 'sand', 'and', 'cat']], output: false }],
    generate: (rng) => {
      const words = [...new Set(Array.from({ length: 200 }, () => rng.string(rng.int(1, 6), 'abc')))];
      let s = ''; while (s.length < 290) s += rng.pick(words);
      return [[s.slice(0, 300), words], ['a'.repeat(299) + 'b', ['a', 'aa', 'aaa', 'aaaa', 'aaaaa']]];
    },
    reference: `class Solution:
    def wordBreak(self, s: str, wordDict: List[str]) -> bool:
        words = set(wordDict); lens = {len(w) for w in words}
        ok = [True] + [False] * len(s)
        for i in range(1, len(s) + 1):
            ok[i] = any(L <= i and ok[i - L] and s[i - L:i] in words for L in lens)
        return ok[-1]`,
    hints: ['ok[i] = can the first i characters be segmented?'],
    complexity: { time: 'O(n · distinct word lengths)', space: 'O(n)' },
    editorial: 'Prefix DP: ok[i] is true when some word ends at i and the prefix before it is ok.',
  },
  {
    slug: 'best-time-to-buy-and-sell-stock-iii',
    title: 'Best Time to Buy and Sell Stock III',
    difficulty: 'Hard',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/',
    statement: 'You may complete **at most two** buy-then-sell transactions, holding at most one share at a time. Return the maximum profit.',
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^5'],
    signature: { functionName: 'maxProfit', params: [{ name: 'prices', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[3, 3, 5, 0, 0, 3, 1, 4]], output: 6 }, { args: [[1, 2, 3, 4, 5]], output: 4 }, { args: [[7, 6, 4, 3, 1]], output: 0 }],
    edgeCases: [[[1]]],
    generate: (rng) => [[rng.array(100000, 0, 100000)]],
    reference: `class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        b1 = b2 = float('-inf'); s1 = s2 = 0
        for p in prices:
            b1 = max(b1, -p); s1 = max(s1, b1 + p)
            b2 = max(b2, s1 - p); s2 = max(s2, b2 + p)
        return s2`,
    hints: ['Track the best balance after each of the four steps: buy 1, sell 1, buy 2, sell 2.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'A 4-state machine updated per day; each state uses the previous state’s best value.',
  },
  {
    slug: 'maximal-square',
    title: 'Maximal Square',
    difficulty: 'Medium',
    tags: ['Matrix', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/maximal-square/',
    statement: 'In a grid of `"0"` and `"1"`, return the area of the largest square made entirely of `"1"`s.',
    constraints: ['1 <= m, n <= 300'],
    signature: { functionName: 'maximalSquare', params: [{ name: 'matrix', type: 'char[][]' }], returnType: 'int' },
    examples: [{ args: [[['1', '0', '1', '0', '0'], ['1', '0', '1', '1', '1'], ['1', '1', '1', '1', '1'], ['1', '0', '0', '1', '0']]], output: 4 }, { args: [[['0', '1'], ['1', '0']]], output: 1 }, { args: [[['0']]], output: 0 }],
    generate: (rng) => [[charGrid(rng, 300, 300, ['1', '0'], [4, 1])], [charGrid(rng, 300, 300, ['1', '0'], [1, 1])]],
    reference: `class Solution:
    def maximalSquare(self, matrix: List[List[str]]) -> int:
        n = len(matrix[0]); prev = [0] * (n + 1); best = 0
        for row in matrix:
            cur = [0] * (n + 1)
            for j in range(1, n + 1):
                if row[j - 1] == '1':
                    cur[j] = 1 + min(prev[j], prev[j - 1], cur[j - 1]); best = max(best, cur[j])
            prev = cur
        return best * best`,
    hints: ['side(r, c) = 1 + min(side above, side left, side diagonal) when the cell is 1.'],
    complexity: { time: 'O(m·n)', space: 'O(n)' },
    editorial: 'DP over the largest square ending at each cell; the answer is the largest side squared.',
  },
  {
    slug: 'single-number',
    title: 'Single Number',
    difficulty: 'Easy',
    tags: ['Arrays', 'Bit Manipulation'],
    leetcode: 'https://leetcode.com/problems/single-number/',
    statement: 'Every value in `nums` appears twice except one, which appears once. Return it using O(n) time and O(1) extra space.',
    constraints: ['1 <= nums.length <= 3 * 10^4', '-3 * 10^4 <= nums[i] <= 3 * 10^4'],
    signature: { functionName: 'singleNumber', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[2, 2, 1]], output: 1 }, { args: [[4, 1, 2, 1, 2]], output: 4 }, { args: [[1]], output: 1 }],
    generate: (rng) => { const v = rng.distinct(15000, -30000, 30000); return [[rng.shuffle([...v, ...v.slice(1)])]]; },
    reference: `class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        return functools.reduce(lambda a, b: a ^ b, nums)`,
    hints: ['x ^ x = 0 and x ^ 0 = x.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'XOR everything: pairs cancel and the single value remains.',
  },
  {
    slug: 'counting-bits',
    title: 'Counting Bits',
    difficulty: 'Easy',
    tags: ['Bit Manipulation', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/counting-bits/',
    statement: 'Return an array where position `i` (for 0 ≤ i ≤ n) is the number of 1 bits in the binary form of `i`. Can you do it in O(n)?',
    constraints: ['0 <= n <= 10^5'],
    signature: { functionName: 'countBits', params: [{ name: 'n', type: 'int' }], returnType: 'int[]' },
    examples: [{ args: [2], output: [0, 1, 1] }, { args: [5], output: [0, 1, 1, 2, 1, 2] }],
    edgeCases: [[0], [100000]],
    reference: `class Solution:
    def countBits(self, n: int) -> List[int]:
        out = [0] * (n + 1)
        for i in range(1, n + 1): out[i] = out[i >> 1] + (i & 1)
        return out`,
    hints: ['bits(i) = bits(i / 2) + (i is odd).'],
    complexity: { time: 'O(n)', space: 'O(1) besides the output' },
    editorial: 'DP over i using the already-computed value of i >> 1 (or i & (i - 1)).',
  },
  {
    slug: 'jump-game',
    title: 'Jump Game',
    difficulty: 'Medium',
    tags: ['Arrays', 'Greedy', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/jump-game/',
    statement: 'You start at index 0; `nums[i]` is the farthest you may jump forward from index `i`. Return `true` if you can reach the last index.',
    constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i] <= 10^5'],
    signature: { functionName: 'canJump', params: [{ name: 'nums', type: 'int[]' }], returnType: 'bool' },
    examples: [{ args: [[2, 3, 1, 1, 4]], output: true }, { args: [[3, 2, 1, 0, 4]], output: false }],
    edgeCases: [[[0]], [[0, 1]]],
    generate: (rng) => [[rng.array(10000, 0, 3)], [rng.array(10000, 1, 5)], [[...rng.array(5000, 1, 2), 0, 0, 0, ...rng.array(5000, 1, 2)]]],
    reference: `class Solution:
    def canJump(self, nums: List[int]) -> bool:
        reach = 0
        for i, x in enumerate(nums):
            if i > reach: return False
            reach = max(reach, i + x)
        return True`,
    hints: ['Track the farthest index reachable so far.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Greedy: if the scan ever passes the farthest reachable index, the end is unreachable.',
  },
  {
    slug: 'gas-station',
    title: 'Gas Station',
    difficulty: 'Medium',
    tags: ['Arrays', 'Greedy'],
    leetcode: 'https://leetcode.com/problems/gas-station/',
    statement: 'Stations stand on a circular road. Station `i` gives `gas[i]` fuel, and driving to station `i + 1` costs `cost[i]`. With an empty tank, from which station can you drive around the circle once? Return that index, or -1 if it is impossible. If several stations work, any of them is accepted.',
    constraints: ['1 <= n <= 10^5', '0 <= gas[i], cost[i] <= 10^4'],
    signature: { functionName: 'canCompleteCircuit', params: [{ name: 'gas', type: 'int[]' }, { name: 'cost', type: 'int[]' }], returnType: 'int' },
    checker: (args, out, exp) => {
      const [gas, cost] = args;
      if (exp === -1) return out === -1;
      if (!Number.isInteger(out) || out < 0 || out >= gas.length) return false;
      let tank = 0;
      for (let k = 0; k < gas.length; k += 1) {
        const i = (out + k) % gas.length;
        tank += gas[i] - cost[i];
        if (tank < 0) return false;
      }
      return true;
    },
    examples: [{ args: [[1, 2, 3, 4, 5], [3, 4, 5, 1, 2]], output: 3 }, { args: [[2, 3, 4], [3, 4, 3]], output: -1 }],
    edgeCases: [[[5], [4]], [[0], [1]]],
    generate: (rng) => {
      const g = rng.array(100000, 0, 10000);
      const c = g.map((x) => Math.max(0, x + rng.int(-3, 2)));
      return [[g, c], [rng.array(100000, 0, 10000), rng.array(100000, 0, 10000)]];
    },
    reference: `class Solution:
    def canCompleteCircuit(self, gas: List[int], cost: List[int]) -> int:
        if sum(gas) < sum(cost): return -1
        start = tank = 0
        for i in range(len(gas)):
            tank += gas[i] - cost[i]
            if tank < 0: start, tank = i + 1, 0
        return start`,
    hints: ['If total gas ≥ total cost, a solution exists.', 'If you run dry going from a to b, no station between a and b can be the start either.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'One greedy pass: whenever the tank goes negative, restart from the next station. The last restart is a valid answer when the totals allow it.',
  },
];
