/* Batch 2: sliding window, prefix sums and Kadane variants. */
const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

module.exports = [
  {
    slug: 'maximum-average-subarray-i',
    title: 'Maximum Average Subarray I',
    difficulty: 'Easy',
    tags: ['Arrays', 'Sliding Window'],
    leetcode: 'https://leetcode.com/problems/maximum-average-subarray-i/',
    statement: 'Among all contiguous slices of exactly `k` elements, return the largest average. Answers within 10^-5 are accepted.',
    constraints: ['1 <= k <= n <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    signature: { functionName: 'findMaxAverage', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'double', compareMode: 'float' },
    examples: [{ args: [[1, 12, -5, -6, 50, 3], 4], output: 12.75 }, { args: [[5], 1], output: 5 }],
    edgeCases: [[[-1, -2, -3], 3], [[0, 4, 0, 3, 2], 1]],
    generate: (rng) => [[rng.array(100000, -10000, 10000), 1000], [rng.array(100000, -10000, 10000), 100000]],
    reference: `class Solution:
    def findMaxAverage(self, nums: List[int], k: int) -> float:
        s = best = sum(nums[:k])
        for i in range(k, len(nums)):
            s += nums[i] - nums[i - k]
            best = max(best, s)
        return best / k`,
    hints: ['When the window slides by one, only one element leaves and one enters.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Fixed-size sliding window: maintain the window sum in O(1) per step and track the maximum sum, then divide by k.',
  },
  {
    slug: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    statement: '`prices[i]` is a stock price on day `i`. Buy on one day and sell on a **later** day. Return the largest profit, or 0 if no profit is possible.',
    constraints: ['1 <= prices.length <= 10^5', '0 <= prices[i] <= 10^4'],
    signature: { functionName: 'maxProfit', params: [{ name: 'prices', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[7, 1, 5, 3, 6, 4]], output: 5, explanation: 'Buy at 1, sell at 6.' }, { args: [[7, 6, 4, 3, 1]], output: 0 }],
    edgeCases: [[[5]], [[1, 2]], [[2, 4, 1]]],
    generate: (rng) => [[rng.array(100000, 0, 10000)], [Array.from({ length: 100000 }, (_, i) => 100000 - i)]],
    reference: `class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        low, best = float('inf'), 0
        for p in prices:
            low = min(low, p)
            best = max(best, p - low)
        return best`,
    hints: ['For each day as the selling day, which buying day is best?'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Track the lowest price so far; selling today earns price - lowest.',
  },
  {
    slug: 'longest-repeating-character-replacement',
    title: 'Longest Repeating Character Replacement',
    difficulty: 'Medium',
    tags: ['Strings', 'Sliding Window', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/longest-repeating-character-replacement/',
    statement: 'You may change at most `k` characters of `s` (uppercase letters) to any other uppercase letter. Return the length of the longest stretch of identical letters you can produce.',
    constraints: ['1 <= s.length <= 10^5', '0 <= k <= s.length'],
    signature: { functionName: 'characterReplacement', params: [{ name: 's', type: 'string' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: ['ABAB', 2], output: 4 }, { args: ['AABABBA', 1], output: 4 }],
    edgeCases: [['A', 0], ['ABCDE', 0], ['ABCDE', 5]],
    generate: (rng) => [[rng.string(100000, 'AB'), 50], [rng.string(100000, UPPER), 1000]],
    reference: `class Solution:
    def characterReplacement(self, s: str, k: int) -> int:
        count, best, left, top = defaultdict(int), 0, 0, 0
        for right, c in enumerate(s):
            count[c] += 1
            top = max(top, count[c])
            while right - left + 1 - top > k:
                count[s[left]] -= 1
                left += 1
            best = max(best, right - left + 1)
        return best`,
    hints: ['A window is fixable if its length minus its most common letter count is at most k.'],
    complexity: { time: 'O(n)', space: 'O(26)' },
    editorial: 'Grow the window to the right; when it needs more than k changes, shrink from the left. The best window length is the answer.',
  },
  {
    slug: 'permutation-in-string',
    title: 'Permutation in String',
    difficulty: 'Medium',
    tags: ['Strings', 'Sliding Window', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/permutation-in-string/',
    statement: 'Return `true` if some rearrangement of `s1` appears as a contiguous piece of `s2`.',
    constraints: ['1 <= s1.length, s2.length <= 10^4', 'lowercase English letters'],
    signature: { functionName: 'checkInclusion', params: [{ name: 's1', type: 'string' }, { name: 's2', type: 'string' }], returnType: 'bool' },
    examples: [{ args: ['ab', 'eidbaooo'], output: true }, { args: ['ab', 'eidboaoo'], output: false }],
    edgeCases: [['a', 'a'], ['abc', 'ab'], ['adc', 'dcda']],
    generate: (rng) => {
      const s2 = rng.string(10000, 'abcde');
      const start = rng.int(0, 9000);
      return [[rng.shuffle(s2.slice(start, start + 50).split('')).join(''), s2], [rng.string(30, 'abcde'), s2]];
    },
    reference: `class Solution:
    def checkInclusion(self, s1: str, s2: str) -> bool:
        k = len(s1)
        need, win = Counter(s1), Counter(s2[:k])
        if win == need: return True
        for i in range(k, len(s2)):
            win[s2[i]] += 1
            win[s2[i - k]] -= 1
            if win == need: return True
        return False`,
    hints: ['Slide a window of length len(s1) over s2 and compare letter counts.'],
    complexity: { time: 'O(26 · n)', space: 'O(26)' },
    editorial: 'Fixed-size window with letter counts; a match of counts means a permutation is present.',
  },
  {
    slug: 'max-consecutive-ones-iii',
    title: 'Max Consecutive Ones III',
    difficulty: 'Medium',
    tags: ['Arrays', 'Sliding Window'],
    leetcode: 'https://leetcode.com/problems/max-consecutive-ones-iii/',
    statement: '`nums` contains only 0s and 1s. If you may flip at most `k` zeros to ones, what is the longest run of consecutive ones you can get?',
    constraints: ['1 <= nums.length <= 10^5', '0 <= k <= nums.length'],
    signature: { functionName: 'longestOnes', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2], output: 6 }, { args: [[0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3], output: 10 }],
    edgeCases: [[[0], 0], [[0, 0], 2], [[1, 1], 0]],
    generate: (rng) => [[rng.array(100000, 0, 1), 100], [rng.array(100000, 0, 1), 0]],
    reference: `class Solution:
    def longestOnes(self, nums: List[int], k: int) -> int:
        left = zeros = best = 0
        for right, x in enumerate(nums):
            zeros += x == 0
            while zeros > k:
                zeros -= nums[left] == 0
                left += 1
            best = max(best, right - left + 1)
        return best`,
    hints: ['Find the longest window containing at most k zeros.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Variable window: count zeros inside; shrink from the left while there are more than k.',
  },
  {
    slug: 'fruit-into-baskets',
    title: 'Fruit Into Baskets',
    difficulty: 'Medium',
    tags: ['Arrays', 'Sliding Window', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/fruit-into-baskets/',
    statement: '`fruits[i]` is the fruit type of tree `i` in a row. Starting anywhere, walk right picking one fruit per tree; you have two baskets and each holds only one type. You stop at the first tree whose type fits neither basket. Return the most fruit you can pick.',
    constraints: ['1 <= fruits.length <= 10^5', '0 <= fruits[i] < fruits.length'],
    signature: { functionName: 'totalFruit', params: [{ name: 'fruits', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[1, 2, 1]], output: 3 }, { args: [[0, 1, 2, 2]], output: 3 }, { args: [[1, 2, 3, 2, 2]], output: 4 }],
    edgeCases: [[[0]], [[3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]]],
    generate: (rng) => [[rng.array(100000, 0, 3)], [rng.array(100000, 0, 99999)]],
    reference: `class Solution:
    def totalFruit(self, fruits: List[int]) -> int:
        count, left, best = defaultdict(int), 0, 0
        for right, f in enumerate(fruits):
            count[f] += 1
            while len(count) > 2:
                count[fruits[left]] -= 1
                if count[fruits[left]] == 0: del count[fruits[left]]
                left += 1
            best = max(best, right - left + 1)
        return best`,
    hints: ['This is the longest window with at most two distinct values.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Sliding window with a count map; shrink while the map holds more than 2 types.',
  },
  {
    slug: 'minimum-size-subarray-sum',
    title: 'Minimum Size Subarray Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Sliding Window', 'Prefix Sum', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/minimum-size-subarray-sum/',
    statement: 'All numbers in `nums` are positive. Return the length of the shortest contiguous slice whose sum is at least `target`, or 0 if there is none.',
    constraints: ['1 <= target <= 10^9', '1 <= nums.length <= 10^5', '1 <= nums[i] <= 10^4'],
    signature: { functionName: 'minSubArrayLen', params: [{ name: 'target', type: 'int' }, { name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [7, [2, 3, 1, 2, 4, 3]], output: 2 }, { args: [4, [1, 4, 4]], output: 1 }, { args: [11, [1, 1, 1, 1, 1, 1, 1, 1]], output: 0 }],
    edgeCases: [[1, [1]], [15, [1, 2, 3, 4, 5]]],
    generate: (rng) => [[rng.int(1e5, 1e6), rng.array(100000, 1, 10000)], [1e9, rng.array(100000, 1, 10000)]],
    reference: `class Solution:
    def minSubArrayLen(self, target: int, nums: List[int]) -> int:
        left = s = 0
        best = float('inf')
        for right, x in enumerate(nums):
            s += x
            while s >= target:
                best = min(best, right - left + 1)
                s -= nums[left]
                left += 1
        return 0 if best == float('inf') else best`,
    hints: ['Because all values are positive, growing a window only increases its sum.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Expand right; while the sum reaches target, record the length and shrink from the left.',
  },
  {
    slug: 'subarray-product-less-than-k',
    title: 'Subarray Product Less Than K',
    difficulty: 'Medium',
    tags: ['Arrays', 'Sliding Window'],
    leetcode: 'https://leetcode.com/problems/subarray-product-less-than-k/',
    statement: 'Count the contiguous slices of `nums` (positive integers) whose product is strictly less than `k`.',
    constraints: ['1 <= nums.length <= 3 * 10^4', '1 <= nums[i] <= 1000', '0 <= k <= 10^6'],
    signature: { functionName: 'numSubarrayProductLessThanK', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[10, 5, 2, 6], 100], output: 8 }, { args: [[1, 2, 3], 0], output: 0 }],
    edgeCases: [[[1, 1, 1], 2], [[1000], 1000]],
    generate: (rng) => [[rng.array(30000, 1, 5), 1e6], [rng.array(30000, 1, 1000), 5000]],
    reference: `class Solution:
    def numSubarrayProductLessThanK(self, nums: List[int], k: int) -> int:
        if k <= 1: return 0
        prod, left, count = 1, 0, 0
        for right, x in enumerate(nums):
            prod *= x
            while prod >= k:
                prod //= nums[left]
                left += 1
            count += right - left + 1
        return count`,
    hints: ['For a fixed right end, every valid window [left..right] adds right - left + 1 new slices.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Window with a running product; shrink while product >= k, then all slices ending at right with start >= left are valid.',
  },
  {
    slug: 'minimum-window-substring',
    title: 'Minimum Window Substring',
    difficulty: 'Hard',
    tags: ['Strings', 'Sliding Window', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/minimum-window-substring/',
    statement: 'Return the shortest contiguous piece of `s` that contains every character of `t`, including repeats. If none exists, return `""`. If several shortest pieces exist, any of them is accepted.',
    constraints: ['1 <= s.length, t.length <= 10^5', 'English letters'],
    signature: { functionName: 'minWindow', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returnType: 'string' },
    checker: (args, out, exp) => {
      const [s, t] = args;
      if (typeof out !== 'string' || out.length !== exp.length) return false;
      if (out === '') return exp === '';
      if (!s.includes(out)) return false;
      const need = {};
      for (const c of t) need[c] = (need[c] || 0) + 1;
      for (const c of out) if (need[c]) need[c] -= 1;
      return Object.values(need).every((v) => v === 0);
    },
    examples: [{ args: ['ADOBECODEBANC', 'ABC'], output: 'BANC' }, { args: ['a', 'a'], output: 'a' }, { args: ['a', 'aa'], output: '' }],
    edgeCases: [['ab', 'b'], ['bba', 'ab']],
    generate: (rng) => [[rng.string(100000, 'abcdefgh'), rng.string(20, 'abcdefgh')], [rng.string(100000, 'ab'), 'c']],
    reference: `class Solution:
    def minWindow(self, s: str, t: str) -> str:
        need = Counter(t); missing = len(t)
        left = start = 0; best = float('inf')
        for right, c in enumerate(s):
            if need[c] > 0: missing -= 1
            need[c] -= 1
            while missing == 0:
                if right - left + 1 < best:
                    best, start = right - left + 1, left
                need[s[left]] += 1
                if need[s[left]] > 0: missing += 1
                left += 1
        return '' if best == float('inf') else s[start:start + best]`,
    hints: ['Expand until the window covers t, then shrink from the left as far as possible.', 'Track how many characters of t are still missing instead of comparing full counts.'],
    complexity: { time: 'O(|s| + |t|)', space: 'O(alphabet)' },
    editorial: 'Variable window with a "missing" counter. Every time the window becomes valid, shrink it to minimal and record it.',
  },
  {
    slug: 'sliding-window-maximum',
    title: 'Sliding Window Maximum',
    difficulty: 'Hard',
    tags: ['Arrays', 'Sliding Window', 'Queues', 'Heaps'],
    leetcode: 'https://leetcode.com/problems/sliding-window-maximum/',
    statement: 'A window of size `k` slides from the left end of `nums` to the right end, one step at a time. Return the maximum of each window position.',
    constraints: ['1 <= k <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    signature: { functionName: 'maxSlidingWindow', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int[]' },
    examples: [{ args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], output: [3, 3, 5, 5, 6, 7] }, { args: [[1], 1], output: [1] }],
    edgeCases: [[[9, 8, 7, 6], 2], [[1, 2, 3], 3]],
    generate: (rng) => [[rng.array(100000, -10000, 10000), 1000], [Array.from({ length: 100000 }, (_, i) => 100000 - i), 500]],
    reference: `class Solution:
    def maxSlidingWindow(self, nums: List[int], k: int) -> List[int]:
        dq, out = deque(), []
        for i, x in enumerate(nums):
            while dq and nums[dq[-1]] <= x:
                dq.pop()
            dq.append(i)
            if dq[0] <= i - k:
                dq.popleft()
            if i >= k - 1:
                out.append(nums[dq[0]])
        return out`,
    hints: ['A smaller element to the left of a larger one can never be a window maximum again.', 'Keep indices in a deque with decreasing values.'],
    complexity: { time: 'O(n)', space: 'O(k)' },
    editorial: '**Monotonic deque.** Pop smaller values from the back before pushing, pop the front when it leaves the window; the front is always the maximum.',
  },
  {
    slug: 'count-number-of-nice-subarrays',
    title: 'Count Number of Nice Subarrays',
    difficulty: 'Medium',
    tags: ['Arrays', 'Sliding Window', 'Prefix Sum', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/count-number-of-nice-subarrays/',
    statement: 'A contiguous slice is "nice" if it contains exactly `k` odd numbers. Count the nice slices of `nums`.',
    constraints: ['1 <= nums.length <= 5 * 10^4', '1 <= nums[i] <= 10^5', '1 <= k <= nums.length'],
    signature: { functionName: 'numberOfSubarrays', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[1, 1, 2, 1, 1], 3], output: 2 }, { args: [[2, 4, 6], 1], output: 0 }, { args: [[2, 2, 2, 1, 2, 2, 1, 2, 2, 2], 2], output: 16 }],
    edgeCases: [[[1], 1], [[2], 1]],
    generate: (rng) => [[rng.array(50000, 1, 100000), 3], [rng.array(50000, 1, 4), 1000]],
    reference: `class Solution:
    def numberOfSubarrays(self, nums: List[int], k: int) -> int:
        seen = defaultdict(int); seen[0] = 1
        odd = count = 0
        for x in nums:
            odd += x & 1
            count += seen[odd - k]
            seen[odd] += 1
        return count`,
    hints: ['Replace each number by 1 if odd and 0 if even. Now count slices with sum k.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Prefix count of odd numbers plus a hash map of how often each prefix value occurred (the Subarray Sum Equals K trick). "At most k minus at most k-1" windows also works.',
  },
  {
    slug: 'range-sum-query-immutable',
    title: 'Range Sum Query - Immutable',
    difficulty: 'Easy',
    tags: ['Arrays', 'Prefix Sum', 'Design'],
    leetcode: 'https://leetcode.com/problems/range-sum-query-immutable/',
    statement: 'Build a class `NumArray` created from `nums` that answers many `sumRange(left, right)` queries: the sum of `nums[left..right]` inclusive. Make each query fast.',
    constraints: ['1 <= nums.length <= 10^4', '-10^5 <= nums[i] <= 10^5', 'up to 10^4 queries'],
    signature: {
      kind: 'design',
      className: 'NumArray',
      constructorParams: [{ name: 'nums', type: 'int[]' }],
      methods: [{ name: 'sumRange', params: [{ name: 'left', type: 'int' }, { name: 'right', type: 'int' }], returnType: 'int' }],
    },
    examples: [{ args: [['NumArray', 'sumRange', 'sumRange', 'sumRange'], [[[-2, 0, 3, -5, 2, -1]], [0, 2], [2, 5], [0, 5]]], output: [null, 1, -1, -3] }],
    generate: (rng) => {
      const n = 10000;
      const ops = ['NumArray'];
      const args = [[rng.array(n, -1e5, 1e5)]];
      for (let q = 0; q < 10000; q += 1) {
        const a = rng.int(0, n - 1);
        const b = rng.int(a, n - 1);
        ops.push('sumRange');
        args.push([a, b]);
      }
      return [[ops, args]];
    },
    reference: `class NumArray:
    def __init__(self, nums: List[int]):
        self.pre = [0]
        for x in nums:
            self.pre.append(self.pre[-1] + x)
    def sumRange(self, left: int, right: int) -> int:
        return self.pre[right + 1] - self.pre[left]`,
    hints: ['Precompute prefix sums once in the constructor.'],
    complexity: { time: 'O(n) build, O(1) per query', space: 'O(n)' },
    editorial: 'pre[i] = sum of the first i values, so sumRange(l, r) = pre[r + 1] - pre[l].',
  },
  {
    slug: 'find-pivot-index',
    title: 'Find Pivot Index',
    difficulty: 'Easy',
    tags: ['Arrays', 'Prefix Sum'],
    leetcode: 'https://leetcode.com/problems/find-pivot-index/',
    statement: 'Return the leftmost index `i` where the sum of everything to the left of `i` equals the sum of everything to its right (excluding `nums[i]` itself). Return -1 if no such index exists.',
    constraints: ['1 <= nums.length <= 10^4', '-1000 <= nums[i] <= 1000'],
    signature: { functionName: 'pivotIndex', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[1, 7, 3, 6, 5, 6]], output: 3 }, { args: [[1, 2, 3]], output: -1 }, { args: [[2, 1, -1]], output: 0 }],
    edgeCases: [[[0]], [[0, 0, 0]]],
    generate: (rng) => {
      const left = rng.array(4000, -1000, 1000);
      const right = rng.shuffle(left);
      return [[[...left, 7, ...right]], [rng.array(10000, -1000, 1000)]];
    },
    reference: `class Solution:
    def pivotIndex(self, nums: List[int]) -> int:
        total, left = sum(nums), 0
        for i, x in enumerate(nums):
            if left == total - left - x:
                return i
            left += x
        return -1`,
    hints: ['Right sum = total - left sum - nums[i].'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Compute the total once and scan with a running left sum.',
  },
  {
    slug: 'subarray-sum-equals-k',
    title: 'Subarray Sum Equals K',
    difficulty: 'Medium',
    tags: ['Arrays', 'Prefix Sum', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/subarray-sum-equals-k/',
    statement: 'Count the contiguous non-empty slices of `nums` whose sum is exactly `k`. Values may be negative.',
    constraints: ['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000', '-10^7 <= k <= 10^7'],
    signature: { functionName: 'subarraySum', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[1, 1, 1], 2], output: 2 }, { args: [[1, 2, 3], 3], output: 2 }],
    edgeCases: [[[0, 0, 0], 0], [[-1, -1, 1], 0], [[5], 5]],
    generate: (rng) => [[rng.array(20000, -1000, 1000), 500], [rng.array(20000, -2, 2), 0]],
    reference: `class Solution:
    def subarraySum(self, nums: List[int], k: int) -> int:
        seen = defaultdict(int); seen[0] = 1
        s = count = 0
        for x in nums:
            s += x
            count += seen[s - k]
            seen[s] += 1
        return count`,
    hints: ['sum(i..j) = prefix[j+1] - prefix[i]. For each prefix, how many earlier prefixes equal prefix - k?', 'Negative numbers break the sliding window idea.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Hash map from prefix sum to how many times it occurred; each new prefix s adds seen[s - k] slices.',
  },
  {
    slug: 'product-of-array-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    tags: ['Arrays', 'Prefix Sum'],
    leetcode: 'https://leetcode.com/problems/product-of-array-except-self/',
    statement: 'Return an array where position `i` holds the product of every element of `nums` except `nums[i]`. Do it in O(n) without using division.',
    constraints: ['2 <= nums.length <= 10^5', '-30 <= nums[i] <= 30', 'Every prefix and suffix product fits in a 32-bit int.'],
    signature: { functionName: 'productExceptSelf', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int[]' },
    examples: [{ args: [[1, 2, 3, 4]], output: [24, 12, 8, 6] }, { args: [[-1, 1, 0, -3, 3]], output: [0, 0, 9, 0, 0] }],
    edgeCases: [[[0, 0]], [[2, 3]]],
    generate: (rng) => {
      const a = Array.from({ length: 100000 }, () => rng.pick([1, 1, 1, -1, 1]));
      // At most 12 multipliers of size <= 3 keeps every product below 2^31 (3^12 = 531441).
      for (let i = 0; i < 12; i += 1) a[rng.int(0, 99999)] = rng.pick([2, -2, 3]);
      return [[a], [[...rng.array(10, -3, 3), 0, ...rng.array(10, -3, 3)]]];
    },
    reference: `class Solution:
    def productExceptSelf(self, nums: List[int]) -> List[int]:
        n = len(nums); out = [1] * n
        p = 1
        for i in range(n):
            out[i] = p; p *= nums[i]
        p = 1
        for i in range(n - 1, -1, -1):
            out[i] *= p; p *= nums[i]
        return out`,
    hints: ['The answer at i is (product of everything left of i) × (product of everything right of i).'],
    complexity: { time: 'O(n)', space: 'O(1) besides the output' },
    editorial: 'One left-to-right pass stores prefix products, one right-to-left pass multiplies in suffix products.',
  },
  {
    slug: 'contiguous-array',
    title: 'Contiguous Array',
    difficulty: 'Medium',
    tags: ['Arrays', 'Prefix Sum', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/contiguous-array/',
    statement: '`nums` contains only 0s and 1s. Return the length of the longest contiguous slice with equally many 0s and 1s.',
    constraints: ['1 <= nums.length <= 10^5'],
    signature: { functionName: 'findMaxLength', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[0, 1]], output: 2 }, { args: [[0, 1, 0]], output: 2 }, { args: [[0, 1, 1, 1, 1, 1, 0, 0, 0]], output: 6 }],
    edgeCases: [[[0]], [[1, 1, 1]]],
    generate: (rng) => [[rng.array(100000, 0, 1)]],
    reference: `class Solution:
    def findMaxLength(self, nums: List[int]) -> int:
        first = {0: -1}; s = best = 0
        for i, x in enumerate(nums):
            s += 1 if x else -1
            if s in first:
                best = max(best, i - first[s])
            else:
                first[s] = i
        return best`,
    hints: ['Count 0 as -1 and 1 as +1. A balanced slice has sum 0.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Equal prefix sums at two indices mean the slice between them sums to 0. Remember the first index of each prefix sum.',
  },
  {
    slug: 'continuous-subarray-sum',
    title: 'Continuous Subarray Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Prefix Sum', 'Hash Maps', 'Math'],
    leetcode: 'https://leetcode.com/problems/continuous-subarray-sum/',
    statement: 'Return `true` if `nums` has a contiguous slice of **at least two** elements whose sum is a multiple of `k` (0 counts as a multiple).',
    constraints: ['1 <= nums.length <= 10^5', '0 <= nums[i] <= 10^9', '1 <= k <= 2^31 - 1'],
    signature: { functionName: 'checkSubarraySum', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'bool' },
    examples: [{ args: [[23, 2, 4, 6, 7], 6], output: true }, { args: [[23, 2, 6, 4, 7], 6], output: true }, { args: [[23, 2, 6, 4, 7], 13], output: false }],
    edgeCases: [[[0], 1], [[0, 0], 1], [[5, 0, 0, 0], 3], [[1, 0], 2]],
    generate: (rng) => [[rng.array(100000, 1, 1e9), 2147483647], [rng.array(100000, 0, 1e9), 1000]],
    reference: `class Solution:
    def checkSubarraySum(self, nums: List[int], k: int) -> bool:
        first = {0: -1}; s = 0
        for i, x in enumerate(nums):
            s = (s + x) % k
            if s in first:
                if i - first[s] >= 2: return True
            else:
                first[s] = i
        return False`,
    hints: ['Two prefix sums with the same remainder mod k differ by a multiple of k.'],
    complexity: { time: 'O(n)', space: 'O(min(n, k))' },
    editorial: 'Store the first index of each prefix remainder; a repeat at least two positions later is a valid slice.',
  },
  {
    slug: 'maximum-product-subarray',
    title: 'Maximum Product Subarray',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/maximum-product-subarray/',
    statement: 'Return the largest product of a contiguous non-empty slice of `nums`.',
    constraints: ['1 <= nums.length <= 2 * 10^4', '-10 <= nums[i] <= 10', 'The answer fits in a 32-bit int.'],
    signature: { functionName: 'maxProduct', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[2, 3, -2, 4]], output: 6 }, { args: [[-2, 0, -1]], output: 0 }],
    edgeCases: [[[-2]], [[-2, 3, -4]], [[0, 2]]],
    generate: (rng) => {
      const a = Array.from({ length: 20000 }, () => rng.pick([1, 1, 1, -1, 0, 2, -2, 1]));
      for (let i = 0; i < 20000; i += 25) a[i] = 0;
      return [[a]];
    },
    reference: `class Solution:
    def maxProduct(self, nums: List[int]) -> int:
        best = hi = lo = nums[0]
        for x in nums[1:]:
            cands = (x, hi * x, lo * x)
            hi, lo = max(cands), min(cands)
            best = max(best, hi)
        return best`,
    hints: ['A very negative product can become the largest after one more negative number.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Track both the largest and smallest product ending at each index; a negative number swaps their roles.',
  },
  {
    slug: 'maximum-sum-circular-subarray',
    title: 'Maximum Sum Circular Subarray',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming', 'Queues'],
    leetcode: 'https://leetcode.com/problems/maximum-sum-circular-subarray/',
    statement: '`nums` is circular: its end connects back to its start. Return the largest sum of a non-empty contiguous slice, where a slice may wrap around but may not use any element twice.',
    constraints: ['1 <= n <= 3 * 10^4', '-3 * 10^4 <= nums[i] <= 3 * 10^4'],
    signature: { functionName: 'maxSubarraySumCircular', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[1, -2, 3, -2]], output: 3 }, { args: [[5, -3, 5]], output: 10 }, { args: [[-3, -2, -3]], output: -2 }],
    edgeCases: [[[7]], [[-1]], [[3, -1, 2, -1]]],
    generate: (rng) => [[rng.array(30000, -30000, 30000)], [rng.array(30000, -5, 30)]],
    reference: `class Solution:
    def maxSubarraySumCircular(self, nums: List[int]) -> int:
        total = 0
        cur_max = cur_min = 0
        best_max, best_min = -float('inf'), float('inf')
        for x in nums:
            cur_max = max(x, cur_max + x); best_max = max(best_max, cur_max)
            cur_min = min(x, cur_min + x); best_min = min(best_min, cur_min)
            total += x
        return best_max if best_max < 0 else max(best_max, total - best_min)`,
    hints: ['A wrapping slice is the whole array minus a non-wrapping slice in the middle.', 'What if every number is negative?'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Answer = max(Kadane max, total - Kadane min), except when all values are negative (then the min slice is the whole array and the answer is the Kadane max).',
  },
  {
    slug: 'maximum-subarray-sum-with-one-deletion',
    title: 'Maximum Subarray Sum with One Deletion',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/maximum-subarray-sum-with-one-deletion/',
    statement: 'Choose a contiguous slice of `arr`, then optionally delete one element from it; the slice must stay non-empty. Return the largest possible sum.',
    constraints: ['1 <= arr.length <= 10^5', '-10^4 <= arr[i] <= 10^4'],
    signature: { functionName: 'maximumSum', params: [{ name: 'arr', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[1, -2, 0, 3]], output: 4 }, { args: [[1, -2, -2, 3]], output: 3 }, { args: [[-1, -1, -1, -1]], output: -1 }],
    edgeCases: [[[5]], [[-5]], [[2, -10, 3]]],
    generate: (rng) => [[rng.array(100000, -10000, 10000)], [rng.array(100000, -10000, 100)]],
    reference: `class Solution:
    def maximumSum(self, arr: List[int]) -> int:
        keep, deleted, best = arr[0], float('-inf'), arr[0]
        for x in arr[1:]:
            deleted = max(deleted + x, keep)
            keep = max(keep + x, x)
            best = max(best, keep, deleted)
        return best`,
    hints: ['Track two Kadane values: best slice ending here with no deletion, and with one deletion used.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'deleted[i] = max(deleted[i-1] + x, keep[i-1]) (delete x itself), keep[i] = max(keep[i-1] + x, x).',
  },
  {
    slug: 'best-time-to-buy-and-sell-stock-ii',
    title: 'Best Time to Buy and Sell Stock II',
    difficulty: 'Medium',
    tags: ['Arrays', 'Greedy', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/',
    statement: 'You may buy and sell the stock as many times as you like, holding at most one share at a time (buying and selling on the same day is allowed). Return the maximum total profit.',
    constraints: ['1 <= prices.length <= 3 * 10^4', '0 <= prices[i] <= 10^4'],
    signature: { functionName: 'maxProfit', params: [{ name: 'prices', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[7, 1, 5, 3, 6, 4]], output: 7 }, { args: [[1, 2, 3, 4, 5]], output: 4 }, { args: [[7, 6, 4, 3, 1]], output: 0 }],
    edgeCases: [[[3]]],
    generate: (rng) => [[rng.array(30000, 0, 10000)]],
    reference: `class Solution:
    def maxProfit(self, prices: List[int]) -> int:
        return sum(max(0, b - a) for a, b in zip(prices, prices[1:]))`,
    hints: ['Any rising stretch can be split into one-day gains.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Collect every positive day-to-day difference.',
  },
  {
    slug: 'k-concatenation-maximum-sum',
    title: 'K-Concatenation Maximum Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/k-concatenation-maximum-sum/',
    statement: 'Repeat `arr` `k` times back to back. Return the largest sum of a contiguous slice of the result, where the empty slice (sum 0) is allowed. Return it modulo 10^9 + 7.',
    constraints: ['1 <= arr.length <= 10^5', '1 <= k <= 10^5', '-10^4 <= arr[i] <= 10^4'],
    signature: { functionName: 'kConcatenationMaxSum', params: [{ name: 'arr', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[1, 2], 3], output: 9 }, { args: [[1, -2, 1], 5], output: 2 }, { args: [[-1, -2], 7], output: 0 }],
    edgeCases: [[[5], 1], [[-5, 10, -5], 100000]],
    generate: (rng) => [[rng.array(100000, -10000, 10000), 100000], [rng.array(100000, -100, 10000), 100000], [rng.array(1000, -10000, 10000), 1]],
    reference: `class Solution:
    def kConcatenationMaxSum(self, arr: List[int], k: int) -> int:
        def kadane(a):
            best = cur = 0
            for x in a:
                cur = max(0, cur + x); best = max(best, cur)
            return best
        if k == 1:
            return kadane(arr) % (10 ** 9 + 7)
        total = sum(arr)
        two = kadane(arr + arr)
        return (two + max(0, total) * (k - 2)) % (10 ** 9 + 7)`,
    hints: ['Only k = 1 or the best slice of two copies matters, plus full copies in the middle if the total is positive.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'For k ≥ 2 the answer is Kadane over two copies plus (k - 2) × total when total > 0. Take the result modulo 10^9 + 7 at the end.',
  },
];
