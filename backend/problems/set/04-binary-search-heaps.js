/* Batch 4: binary search and heaps.
 * Note: checkers are stored as source text and run on their own, so they must be
 * self-contained (no helpers from this file). */

module.exports = [
  {
    slug: 'search-insert-position',
    title: 'Search Insert Position',
    difficulty: 'Easy',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/search-insert-position/',
    statement: '`nums` is sorted with distinct values. Return the index of `target` if present, otherwise the index where it would be inserted to keep the order. Use O(log n) time.',
    constraints: ['1 <= nums.length <= 10^4', '-10^4 <= nums[i], target <= 10^4'],
    signature: { functionName: 'searchInsert', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[1, 3, 5, 6], 5], output: 2 }, { args: [[1, 3, 5, 6], 2], output: 1 }, { args: [[1, 3, 5, 6], 7], output: 4 }],
    edgeCases: [[[1], 0], [[1], 1], [[1], 2]],
    generate: (rng) => {
      const a = rng.distinct(10000, -10000, 10000).sort((x, y) => x - y);
      return [[a, rng.pick(a)], [a, rng.int(-10000, 10000)], [a, 10000]];
    },
    reference: `class Solution:
    def searchInsert(self, nums: List[int], target: int) -> int:
        return bisect_left(nums, target)`,
    hints: ['You want the first index whose value is >= target.'],
    complexity: { time: 'O(log n)', space: 'O(1)' },
    editorial: 'Lower-bound binary search: keep [lo, hi) and move lo past values smaller than target.',
  },
  {
    slug: 'first-bad-version',
    title: 'First Bad Version',
    difficulty: 'Easy',
    tags: ['Binary Search'],
    leetcode: 'https://leetcode.com/problems/first-bad-version/',
    statement: 'Versions `1..n` were released in order. From some version on, every version is bad. Using the provided `isBadVersion(version)` API, return the first bad version while calling the API as few times as possible.\n\nIn the examples, `bad` is the hidden first bad version; your function only receives `n`.',
    constraints: ['1 <= bad <= n <= 2^31 - 1'],
    signature: {
      functionName: 'firstBadVersion',
      params: [{ name: 'n', type: 'int' }, { name: 'bad', type: 'int', hidden: true }],
      returnType: 'int',
      api: 'isBadVersion',
      apiParam: 'bad',
    },
    examples: [{ args: [5, 4], output: 4 }, { args: [1, 1], output: 1 }],
    edgeCases: [[2147483647, 2147483647], [2147483647, 1], [2, 2]],
    generate: (rng) => Array.from({ length: 4 }, () => { const n = rng.int(1, 2147483647); return [n, rng.int(1, n)]; }),
    reference: `class Solution:
    def firstBadVersion(self, n: int) -> int:
        lo, hi = 1, n
        while lo < hi:
            mid = (lo + hi) // 2
            if isBadVersion(mid): hi = mid
            else: lo = mid + 1
        return lo`,
    hints: ['Bad versions form a suffix. Binary search for its start.', 'In Java and C++, (lo + hi) / 2 can overflow; use lo + (hi - lo) / 2.'],
    complexity: { time: 'O(log n)', space: 'O(1)' },
    editorial: 'If mid is bad the answer is at or before mid, otherwise after it. Shrink until lo == hi.',
  },
  {
    slug: 'find-peak-element',
    title: 'Find Peak Element',
    difficulty: 'Medium',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/find-peak-element/',
    statement: 'A peak is an element strictly greater than its neighbours; positions outside the array count as -∞. Neighbouring values are never equal. Return the index of **any** peak in O(log n) time.',
    constraints: ['1 <= nums.length <= 1000', '-2^31 <= nums[i] <= 2^31 - 1', 'nums[i] != nums[i + 1]'],
    signature: { functionName: 'findPeakElement', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    checker: (args, out) => {
      const a = args[0];
      if (!Number.isInteger(out) || out < 0 || out >= a.length) return false;
      const left = out === 0 ? -Infinity : a[out - 1];
      const right = out === a.length - 1 ? -Infinity : a[out + 1];
      return a[out] > left && a[out] > right;
    },
    examples: [{ args: [[1, 2, 3, 1]], output: 2 }, { args: [[1, 2, 1, 3, 5, 6, 4]], output: 5, explanation: 'Index 1 (value 2) is also a peak.' }],
    edgeCases: [[[5]], [[1, 2]], [[2, 1]]],
    generate: (rng) => {
      const mk = (n) => { const a = [rng.int(-1e9, 1e9)]; while (a.length < n) { const x = rng.int(-1e9, 1e9); if (x !== a[a.length - 1]) a.push(x); } return [a]; };
      return [mk(1000), mk(1000), [Array.from({ length: 1000 }, (_, i) => i)]];
    },
    reference: `class Solution:
    def findPeakElement(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < nums[mid + 1]: lo = mid + 1
            else: hi = mid
        return lo`,
    hints: ['If nums[mid] < nums[mid + 1], a peak must exist to the right. Why?'],
    complexity: { time: 'O(log n)', space: 'O(1)' },
    editorial: 'Walking uphill always reaches a peak. Binary search keeps the half that goes uphill from mid.',
  },
  {
    slug: 'search-in-rotated-sorted-array',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Medium',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    statement: 'A sorted array of distinct values was rotated at an unknown point (e.g. [0,1,2,4,5,6,7] → [4,5,6,7,0,1,2]). Return the index of `target`, or -1, in O(log n) time.',
    constraints: ['1 <= nums.length <= 5000', '-10^4 <= nums[i], target <= 10^4'],
    signature: { functionName: 'search', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[4, 5, 6, 7, 0, 1, 2], 0], output: 4 }, { args: [[4, 5, 6, 7, 0, 1, 2], 3], output: -1 }, { args: [[1], 0], output: -1 }],
    edgeCases: [[[1, 3], 3], [[3, 1], 1], [[5, 1, 3], 5]],
    generate: (rng) => {
      const a = rng.distinct(5000, -10000, 10000).sort((x, y) => x - y);
      const k = rng.int(0, 4999);
      const r = [...a.slice(k), ...a.slice(0, k)];
      return [[r, rng.pick(r)], [r, rng.int(-10000, 10000)], [r, r[0]], [r, r[4999]]];
    },
    reference: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target: return mid
            if nums[lo] <= nums[mid]:
                if nums[lo] <= target < nums[mid]: hi = mid - 1
                else: lo = mid + 1
            else:
                if nums[mid] < target <= nums[hi]: lo = mid + 1
                else: hi = mid - 1
        return -1`,
    hints: ['At least one half around mid is properly sorted. Is target inside that half?'],
    complexity: { time: 'O(log n)', space: 'O(1)' },
    editorial: 'Compare nums[lo] and nums[mid] to find the sorted half, then check whether target lies in its range.',
  },
  {
    slug: 'find-minimum-in-rotated-sorted-array',
    title: 'Find Minimum in Rotated Sorted Array',
    difficulty: 'Medium',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/',
    statement: 'A sorted array of distinct values was rotated between 1 and n times. Return its minimum in O(log n) time.',
    constraints: ['1 <= n <= 5000', '-5000 <= nums[i] <= 5000'],
    signature: { functionName: 'findMin', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[3, 4, 5, 1, 2]], output: 1 }, { args: [[4, 5, 6, 7, 0, 1, 2]], output: 0 }, { args: [[11, 13, 15, 17]], output: 11 }],
    edgeCases: [[[1]], [[2, 1]]],
    generate: (rng) => {
      const a = rng.distinct(5000, -5000, 5000).sort((x, y) => x - y);
      return [0, 1, 2500, 4999].map((k) => [[...a.slice(k), ...a.slice(0, k)]]);
    },
    reference: `class Solution:
    def findMin(self, nums: List[int]) -> int:
        lo, hi = 0, len(nums) - 1
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] > nums[hi]: lo = mid + 1
            else: hi = mid
        return nums[lo]`,
    hints: ['Compare nums[mid] with nums[hi]: which side must contain the drop?'],
    complexity: { time: 'O(log n)', space: 'O(1)' },
    editorial: 'If nums[mid] > nums[hi], the rotation point is to the right of mid; otherwise mid or something left of it is the minimum.',
  },
  {
    slug: 'koko-eating-bananas',
    title: 'Koko Eating Bananas',
    difficulty: 'Medium',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/koko-eating-bananas/',
    statement: 'There are piles of bananas; `piles[i]` is a pile size. Each hour Koko picks one pile and eats up to `k` bananas from it (if the pile has fewer, she finishes it and waits). Return the smallest integer `k` that lets her finish every pile within `h` hours.',
    constraints: ['1 <= piles.length <= 10^4', 'piles.length <= h <= 10^9', '1 <= piles[i] <= 10^9'],
    signature: { functionName: 'minEatingSpeed', params: [{ name: 'piles', type: 'int[]' }, { name: 'h', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[3, 6, 7, 11], 8], output: 4 }, { args: [[30, 11, 23, 4, 20], 5], output: 30 }, { args: [[30, 11, 23, 4, 20], 6], output: 23 }],
    edgeCases: [[[1000000000], 2], [[1, 1, 1], 1000000000]],
    generate: (rng) => [[rng.array(10000, 1, 1e9), 1e9], [rng.array(10000, 1, 1e9), 10000], [rng.array(10000, 1, 1e6), 50000]],
    reference: `class Solution:
    def minEatingSpeed(self, piles: List[int], h: int) -> int:
        lo, hi = 1, max(piles)
        while lo < hi:
            k = (lo + hi) // 2
            if sum((p + k - 1) // k for p in piles) <= h: hi = k
            else: lo = k + 1
        return lo`,
    hints: ['If speed k works, every faster speed works too. Binary search on k.'],
    complexity: { time: 'O(n log max)', space: 'O(1)' },
    editorial: '**Binary search on the answer.** The hours needed at speed k is Σ ceil(p / k), which is monotonic in k.',
  },
  {
    slug: 'capacity-to-ship-packages-within-d-days',
    title: 'Capacity To Ship Packages Within D Days',
    difficulty: 'Medium',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/',
    statement: 'Packages must ship in the given order. Each day the ship loads packages in order until the next one would exceed its capacity. Return the smallest capacity that ships everything within `days` days.',
    constraints: ['1 <= days <= weights.length <= 5 * 10^4', '1 <= weights[i] <= 500'],
    signature: { functionName: 'shipWithinDays', params: [{ name: 'weights', type: 'int[]' }, { name: 'days', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], output: 15 }, { args: [[3, 2, 2, 4, 1, 4], 3], output: 6 }, { args: [[1, 2, 3, 1, 1], 4], output: 3 }],
    edgeCases: [[[500], 1], [[1, 1, 1, 1], 4]],
    generate: (rng) => [[rng.array(50000, 1, 500), 1], [rng.array(50000, 1, 500), 50000], [rng.array(50000, 1, 500), 777]],
    reference: `class Solution:
    def shipWithinDays(self, weights: List[int], days: int) -> int:
        def need(cap):
            d, load = 1, 0
            for w in weights:
                if load + w > cap: d += 1; load = 0
                load += w
            return d
        lo, hi = max(weights), sum(weights)
        while lo < hi:
            mid = (lo + hi) // 2
            if need(mid) <= days: hi = mid
            else: lo = mid + 1
        return lo`,
    hints: ['The capacity is between max(weights) and sum(weights). Feasibility is monotonic.'],
    complexity: { time: 'O(n log Σw)', space: 'O(1)' },
    editorial: 'Binary search on capacity with a greedy day count as the check.',
  },
  {
    slug: 'split-array-largest-sum',
    title: 'Split Array Largest Sum',
    difficulty: 'Hard',
    tags: ['Arrays', 'Binary Search', 'Dynamic Programming', 'Greedy'],
    leetcode: 'https://leetcode.com/problems/split-array-largest-sum/',
    statement: 'Split `nums` into `k` non-empty contiguous parts so that the largest part sum is as small as possible. Return that smallest possible largest sum.',
    constraints: ['1 <= nums.length <= 1000', '0 <= nums[i] <= 10^6', '1 <= k <= min(50, nums.length)'],
    signature: { functionName: 'splitArray', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[7, 2, 5, 10, 8], 2], output: 18 }, { args: [[1, 2, 3, 4, 5], 2], output: 9 }],
    edgeCases: [[[0], 1], [[1, 4, 4], 3]],
    generate: (rng) => [[rng.array(1000, 0, 1e6), 50], [rng.array(1000, 0, 1e6), 1], [rng.array(1000, 0, 10), 37]],
    reference: `class Solution:
    def splitArray(self, nums: List[int], k: int) -> int:
        def parts(cap):
            p, s = 1, 0
            for x in nums:
                if s + x > cap: p += 1; s = 0
                s += x
            return p
        lo, hi = max(nums), sum(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if parts(mid) <= k: hi = mid
            else: lo = mid + 1
        return lo`,
    hints: ['This is Capacity To Ship Packages in disguise.'],
    complexity: { time: 'O(n log Σ)', space: 'O(1)' },
    editorial: 'Binary search the largest allowed part sum; greedily count how many parts that forces.',
  },
  {
    slug: 'search-a-2d-matrix',
    title: 'Search a 2D Matrix',
    difficulty: 'Medium',
    tags: ['Matrix', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/search-a-2d-matrix/',
    statement: 'Each row of `matrix` is sorted, and each row starts with a value larger than the last value of the previous row. Return whether `target` is in the matrix, in O(log(m·n)) time.',
    constraints: ['1 <= m, n <= 100', '-10^4 <= values <= 10^4'],
    signature: { functionName: 'searchMatrix', params: [{ name: 'matrix', type: 'int[][]' }, { name: 'target', type: 'int' }], returnType: 'bool' },
    examples: [{ args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], output: true }, { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], output: false }],
    edgeCases: [[[[1]], 1], [[[1]], 2]],
    generate: (rng) => {
      const vals = rng.distinct(10000, -10000, 10000).sort((a, b) => a - b);
      const m = Array.from({ length: 100 }, (_, r) => vals.slice(r * 100, r * 100 + 100));
      return [[m, rng.pick(vals)], [m, rng.int(-10000, 10000)], [m, vals[9999]]];
    },
    reference: `class Solution:
    def searchMatrix(self, matrix: List[List[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        lo, hi = 0, m * n - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            v = matrix[mid // n][mid % n]
            if v == target: return True
            if v < target: lo = mid + 1
            else: hi = mid - 1
        return False`,
    hints: ['Read the matrix row by row and it is one sorted array of m·n values.'],
    complexity: { time: 'O(log(m·n))', space: 'O(1)' },
    editorial: 'Binary search over index 0..m·n-1, mapping index i to matrix[i / n][i % n].',
  },
  {
    slug: 'find-first-and-last-position-of-element-in-sorted-array',
    title: 'Find First and Last Position of Element in Sorted Array',
    difficulty: 'Medium',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/',
    statement: '`nums` is sorted (with possible repeats). Return `[first, last]`, the first and last index of `target`, or `[-1, -1]` if it is absent. Use O(log n) time.',
    constraints: ['0 <= nums.length <= 10^5', '-10^9 <= nums[i], target <= 10^9'],
    signature: { functionName: 'searchRange', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'int[]' },
    examples: [{ args: [[5, 7, 7, 8, 8, 10], 8], output: [3, 4] }, { args: [[5, 7, 7, 8, 8, 10], 6], output: [-1, -1] }, { args: [[], 0], output: [-1, -1] }],
    edgeCases: [[[1], 1], [[2, 2], 2]],
    generate: (rng) => {
      const a = rng.array(100000, -50, 50).sort((x, y) => x - y);
      return [[a, 0], [a, 51], [a, -50]];
    },
    reference: `class Solution:
    def searchRange(self, nums: List[int], target: int) -> List[int]:
        lo = bisect_left(nums, target)
        if lo == len(nums) or nums[lo] != target:
            return [-1, -1]
        return [lo, bisect_right(nums, target) - 1]`,
    hints: ['Run two binary searches: one for the first index >= target, one for the first index > target.'],
    complexity: { time: 'O(log n)', space: 'O(1)' },
    editorial: 'Lower bound gives the first position; upper bound minus one gives the last.',
  },
  {
    slug: 'median-of-two-sorted-arrays',
    title: 'Median of Two Sorted Arrays',
    difficulty: 'Hard',
    tags: ['Arrays', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/median-of-two-sorted-arrays/',
    statement: 'Return the median of the combined values of two sorted arrays. The intended solution runs in O(log(m + n)). Answers within 10^-5 are accepted.',
    constraints: ['0 <= m, n <= 1000', '1 <= m + n <= 2000', '-10^6 <= values <= 10^6'],
    signature: { functionName: 'findMedianSortedArrays', params: [{ name: 'nums1', type: 'int[]' }, { name: 'nums2', type: 'int[]' }], returnType: 'double', compareMode: 'float' },
    examples: [{ args: [[1, 3], [2]], output: 2 }, { args: [[1, 2], [3, 4]], output: 2.5 }],
    edgeCases: [[[], [1]], [[2], []], [[1, 1], [1, 1]]],
    generate: (rng) => {
      const s = (n) => rng.array(n, -1e6, 1e6).sort((a, b) => a - b);
      return [[s(1000), s(1000)], [s(1000), s(999)], [s(0), s(17)], [s(500), s(3)]];
    },
    reference: `class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        a, b = (nums1, nums2) if len(nums1) <= len(nums2) else (nums2, nums1)
        m, n = len(a), len(b); half = (m + n + 1) // 2
        lo, hi = 0, m
        while True:
            i = (lo + hi) // 2; j = half - i
            aL = a[i - 1] if i > 0 else -inf; aR = a[i] if i < m else inf
            bL = b[j - 1] if j > 0 else -inf; bR = b[j] if j < n else inf
            if aL <= bR and bL <= aR:
                if (m + n) % 2: return float(max(aL, bL))
                return (max(aL, bL) + min(aR, bR)) / 2
            if aL > bR: hi = i - 1
            else: lo = i + 1`,
    hints: ['Merging is O(m + n). For O(log), binary search how many elements of the shorter array go in the left half.'],
    complexity: { time: 'O(log min(m, n))', space: 'O(1)' },
    editorial: 'Partition both arrays so the left halves hold (m + n + 1) / 2 elements and every left value ≤ every right value; binary search the cut in the shorter array.',
  },
  {
    slug: 'last-stone-weight',
    title: 'Last Stone Weight',
    difficulty: 'Easy',
    tags: ['Arrays', 'Heaps'],
    leetcode: 'https://leetcode.com/problems/last-stone-weight/',
    statement: 'Repeatedly smash the two heaviest stones `x <= y` together: equal stones both vanish, otherwise one stone of weight `y - x` remains. Return the weight of the last stone, or 0 if none remain.',
    constraints: ['1 <= stones.length <= 30', '1 <= stones[i] <= 1000'],
    signature: { functionName: 'lastStoneWeight', params: [{ name: 'stones', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[2, 7, 4, 1, 8, 1]], output: 1 }, { args: [[1]], output: 1 }],
    edgeCases: [[[3, 3]], [[10, 4]]],
    generate: (rng) => [[rng.array(30, 1, 1000)], [rng.array(30, 1, 5)]],
    reference: `class Solution:
    def lastStoneWeight(self, stones: List[int]) -> int:
        h = [-s for s in stones]; heapify(h)
        while len(h) > 1:
            y, x = -heappop(h), -heappop(h)
            if y != x: heappush(h, -(y - x))
        return -h[0] if h else 0`,
    hints: ['You always need the two largest. Which structure gives that quickly?'],
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    editorial: 'Max-heap simulation (Python uses negated values in a min-heap).',
  },
  {
    slug: 'kth-largest-element-in-a-stream',
    title: 'Kth Largest Element in a Stream',
    difficulty: 'Easy',
    tags: ['Heaps', 'Design'],
    leetcode: 'https://leetcode.com/problems/kth-largest-element-in-a-stream/',
    statement: 'Design `KthLargest(k, nums)` with a method `add(val)` that adds `val` to the stream and returns the current `k`-th largest value. At least `k` values exist whenever `add` returns.',
    constraints: ['1 <= k <= 10^4', '0 <= nums.length <= 10^4', '-10^4 <= values <= 10^4', 'at most 10^4 calls to add'],
    signature: {
      kind: 'design',
      className: 'KthLargest',
      constructorParams: [{ name: 'k', type: 'int' }, { name: 'nums', type: 'int[]' }],
      methods: [{ name: 'add', params: [{ name: 'val', type: 'int' }], returnType: 'int' }],
    },
    examples: [{ args: [['KthLargest', 'add', 'add', 'add', 'add', 'add'], [[3, [4, 5, 8, 2]], [3], [5], [10], [9], [4]]], output: [null, 4, 5, 5, 8, 8] }],
    generate: (rng) => {
      const ops = ['KthLargest']; const args = [[100, rng.array(10000, -10000, 10000)]];
      for (let i = 0; i < 10000; i += 1) { ops.push('add'); args.push([rng.int(-10000, 10000)]); }
      return [[ops, args]];
    },
    reference: `class KthLargest:
    def __init__(self, k: int, nums: List[int]):
        self.k, self.h = k, nums[:]
        heapify(self.h)
        while len(self.h) > k: heappop(self.h)
    def add(self, val: int) -> int:
        heappush(self.h, val)
        if len(self.h) > self.k: heappop(self.h)
        return self.h[0]`,
    hints: ['Keep only the k largest values in a min-heap; its top is the answer.'],
    complexity: { time: 'O(log k) per add', space: 'O(k)' },
    editorial: 'A min-heap of size k. New values push in and the smallest is popped when the heap grows past k.',
  },
  {
    slug: 'k-closest-points-to-origin',
    title: 'K Closest Points to Origin',
    difficulty: 'Medium',
    tags: ['Arrays', 'Heaps', 'Sorting', 'Math'],
    leetcode: 'https://leetcode.com/problems/k-closest-points-to-origin/',
    statement: 'Return the `k` points closest to the origin (Euclidean distance), in any order. The answer is guaranteed to be unique.',
    constraints: ['1 <= k <= points.length <= 10^4', '-10^4 <= x, y <= 10^4'],
    signature: { functionName: 'kClosest', params: [{ name: 'points', type: 'int[][]' }, { name: 'k', type: 'int' }], returnType: 'int[][]', compareMode: 'unordered' },
    examples: [{ args: [[[1, 3], [-2, 2]], 1], output: [[-2, 2]] }, { args: [[[3, 3], [5, -1], [-2, 4]], 2], output: [[3, 3], [-2, 4]] }],
    generate: (rng) => {
      // Distinct squared distances make the k closest unique.
      const seen = new Set(); const pts = [];
      while (pts.length < 10000) {
        const p = [rng.int(-10000, 10000), rng.int(-10000, 10000)];
        const d = p[0] * p[0] + p[1] * p[1];
        if (!seen.has(d)) { seen.add(d); pts.push(p); }
      }
      return [[pts, 100], [pts, 1], [pts, 10000]];
    },
    reference: `class Solution:
    def kClosest(self, points: List[List[int]], k: int) -> List[List[int]]:
        return heapq.nsmallest(k, points, key=lambda p: p[0] * p[0] + p[1] * p[1])`,
    hints: ['Compare squared distances; no square roots needed.', 'A max-heap of size k keeps the k best so far.'],
    complexity: { time: 'O(n log k)', space: 'O(k)' },
    editorial: 'Keep a size-k max-heap keyed by squared distance, or use quickselect for O(n) average.',
  },
  {
    slug: 'sort-characters-by-frequency',
    title: 'Sort Characters By Frequency',
    difficulty: 'Medium',
    tags: ['Strings', 'Hash Maps', 'Heaps', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/sort-characters-by-frequency/',
    statement: 'Rearrange `s` so characters appear in decreasing order of frequency, with all copies of a character together. If several answers exist, return any of them. Upper- and lowercase letters are different characters.',
    constraints: ['1 <= s.length <= 5 * 10^5', 's has letters and digits'],
    signature: { functionName: 'frequencySort', params: [{ name: 's', type: 'string' }], returnType: 'string' },
    checker: (args, out) => {
      const s = args[0];
      if (typeof out !== 'string' || out.length !== s.length) return false;
      if ([...s].sort().join('') !== [...out].sort().join('')) return false;
      let prev = Infinity; const done = new Set(); let i = 0;
      while (i < out.length) {
        const c = out[i]; let j = i;
        while (j < out.length && out[j] === c) j += 1;
        if (done.has(c) || j - i > prev) return false;
        done.add(c); prev = j - i; i = j;
      }
      return true;
    },
    examples: [{ args: ['tree'], output: 'eert', explanation: '"eetr" is also accepted.' }, { args: ['cccaaa'], output: 'cccaaa' }, { args: ['Aabb'], output: 'bbAa' }],
    edgeCases: [['z'], ['ab']],
    generate: (rng) => [[rng.string(500000, 'abcdefghijABCDEFGHIJ0123456789')], [rng.string(1000, 'xy')]],
    reference: `class Solution:
    def frequencySort(self, s: str) -> str:
        return ''.join(c * n for c, n in Counter(s).most_common())`,
    hints: ['Count characters, then output them from most to least frequent.'],
    complexity: { time: 'O(n + k log k)', space: 'O(n)' },
    editorial: 'Count with a hash map, sort the distinct characters by count (or bucket them), and repeat each character count times.',
  },
  {
    slug: 'reorganize-string',
    title: 'Reorganize String',
    difficulty: 'Medium',
    tags: ['Strings', 'Hash Maps', 'Heaps', 'Greedy'],
    leetcode: 'https://leetcode.com/problems/reorganize-string/',
    statement: 'Rearrange the letters of `s` so that no two adjacent letters are equal. Return any valid arrangement, or `""` if it is impossible.',
    constraints: ['1 <= s.length <= 500', 'lowercase English letters'],
    signature: { functionName: 'reorganizeString', params: [{ name: 's', type: 'string' }], returnType: 'string' },
    checker: (args, out, exp) => {
      if (exp === '') return out === '';
      if (typeof out !== 'string' || out.length !== args[0].length) return false;
      if ([...args[0]].sort().join('') !== [...out].sort().join('')) return false;
      for (let i = 1; i < out.length; i += 1) if (out[i] === out[i - 1]) return false;
      return true;
    },
    examples: [{ args: ['aab'], output: 'aba' }, { args: ['aaab'], output: '' }],
    edgeCases: [['a'], ['aa'], ['vvvlo']],
    generate: (rng) => [[rng.string(500, 'abcdef')], ['a'.repeat(250) + rng.string(250, 'bcd')], ['a'.repeat(251) + rng.string(249, 'bcd')]],
    reference: `class Solution:
    def reorganizeString(self, s: str) -> str:
        h = [(-n, c) for c, n in Counter(s).items()]; heapify(h)
        out = []; prev = None
        while h:
            n, c = heappop(h)
            out.append(c)
            if prev: heappush(h, prev)
            prev = (n + 1, c) if n + 1 < 0 else None
        return ''.join(out) if len(out) == len(s) else ''`,
    hints: ['It is impossible exactly when one letter appears more than ceil(n / 2) times.', 'Always place the most frequent letter that is not the previous one.'],
    complexity: { time: 'O(n log 26)', space: 'O(26)' },
    editorial: 'Greedy with a max-heap: pop the most frequent letter, place it, and hold it out for one turn so it cannot be placed twice in a row.',
  },
  {
    slug: 'furthest-building-you-can-reach',
    title: 'Furthest Building You Can Reach',
    difficulty: 'Medium',
    tags: ['Arrays', 'Heaps', 'Greedy'],
    leetcode: 'https://leetcode.com/problems/furthest-building-you-can-reach/',
    statement: 'You walk from building 0 to the right. Stepping down or level is free. Climbing up by `d` costs either `d` bricks or one ladder. Return the furthest building index you can reach.',
    constraints: ['1 <= heights.length <= 10^5', '1 <= heights[i] <= 10^6', '0 <= bricks <= 10^9', '0 <= ladders <= heights.length'],
    signature: { functionName: 'furthestBuilding', params: [{ name: 'heights', type: 'int[]' }, { name: 'bricks', type: 'int' }, { name: 'ladders', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[4, 2, 7, 6, 9, 14, 12], 5, 1], output: 4 }, { args: [[4, 12, 2, 7, 3, 18, 20, 3, 19], 10, 2], output: 7 }, { args: [[14, 3, 19, 3], 17, 0], output: 3 }],
    edgeCases: [[[5], 0, 0], [[1, 2], 0, 0]],
    generate: (rng) => [[rng.array(100000, 1, 1e6), 1e9, 100], [rng.array(100000, 1, 1e6), 5e7, 1000], [rng.array(100000, 1, 100), 0, 0]],
    reference: `class Solution:
    def furthestBuilding(self, heights: List[int], bricks: int, ladders: int) -> int:
        h = []
        for i in range(len(heights) - 1):
            d = heights[i + 1] - heights[i]
            if d > 0:
                heappush(h, d)
                if len(h) > ladders:
                    bricks -= heappop(h)
                    if bricks < 0: return i
        return len(heights) - 1`,
    hints: ['Use ladders on the biggest climbs. You only know which climbs are biggest in hindsight.'],
    complexity: { time: 'O(n log L)', space: 'O(L)' },
    editorial: 'Tentatively use a ladder for every climb, tracked in a min-heap. When ladders run out, pay bricks for the smallest climb so far. Stop when bricks go negative.',
  },
  {
    slug: 'maximum-number-of-events-that-can-be-attended',
    title: 'Maximum Number of Events That Can Be Attended',
    difficulty: 'Medium',
    tags: ['Arrays', 'Heaps', 'Greedy', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/maximum-number-of-events-that-can-be-attended/',
    statement: 'Event `i` runs from day `startDay` to `endDay` inclusive. You can attend one event per day, on any single day of its range. Return the most events you can attend.',
    constraints: ['1 <= events.length <= 10^5', '1 <= startDay <= endDay <= 10^5'],
    signature: { functionName: 'maxEvents', params: [{ name: 'events', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[1, 2], [2, 3], [3, 4]]], output: 3 }, { args: [[[1, 2], [2, 3], [3, 4], [1, 2]]], output: 4 }],
    edgeCases: [[[[1, 1], [1, 1]]], [[[1, 100000]]]],
    generate: (rng) => [[Array.from({ length: 100000 }, () => { const s = rng.int(1, 100000); return [s, Math.min(100000, s + rng.int(0, 10))]; })], [Array.from({ length: 1000 }, () => { const s = rng.int(1, 50); return [s, s + rng.int(0, 3)]; })]],
    reference: `class Solution:
    def maxEvents(self, events: List[List[int]]) -> int:
        events.sort(); h = []; i = day = count = 0; n = len(events)
        while i < n or h:
            if not h: day = max(day, events[i][0])
            while i < n and events[i][0] <= day:
                heappush(h, events[i][1]); i += 1
            heappop(h); count += 1; day += 1
            while h and h[0] < day: heappop(h)
        return count`,
    hints: ['On each day, of all events that have started, attend the one that ends soonest.'],
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    editorial: 'Sort by start; sweep days with a min-heap of end days of started events. Drop expired ones and attend the earliest-ending event each day.',
  },
  {
    slug: 'ipo',
    title: 'IPO',
    difficulty: 'Hard',
    tags: ['Arrays', 'Heaps', 'Greedy', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/ipo/',
    statement: 'You start with capital `w` and may finish at most `k` projects. Project `i` needs at least `capital[i]` to start and adds `profits[i]` to your capital when done. Return the largest capital you can end with.',
    constraints: ['1 <= k <= 10^5', '0 <= w <= 10^9', '1 <= n <= 10^5', '0 <= profits[i] <= 10^4', '0 <= capital[i] <= 10^9'],
    signature: {
      functionName: 'findMaximizedCapital',
      params: [{ name: 'k', type: 'int' }, { name: 'w', type: 'int' }, { name: 'profits', type: 'int[]' }, { name: 'capital', type: 'int[]' }],
      returnType: 'int',
    },
    examples: [{ args: [2, 0, [1, 2, 3], [0, 1, 1]], output: 4 }, { args: [3, 0, [1, 2, 3], [0, 1, 2]], output: 6 }],
    edgeCases: [[1, 0, [1], [1]]],
    generate: (rng) => [[100000, 0, rng.array(100000, 0, 10000), rng.array(100000, 0, 1e5)], [10, 5, rng.array(1000, 0, 10000), rng.array(1000, 0, 1e9)]],
    reference: `class Solution:
    def findMaximizedCapital(self, k: int, w: int, profits: List[int], capital: List[int]) -> int:
        projects = sorted(zip(capital, profits)); h = []; i = 0
        for _ in range(k):
            while i < len(projects) and projects[i][0] <= w:
                heappush(h, -projects[i][1]); i += 1
            if not h: break
            w -= heappop(h)
        return w`,
    hints: ['At each step, among projects you can afford, take the most profitable one.'],
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    editorial: 'Sort projects by capital; move affordable ones into a max-heap of profits; take the best k times.',
  },
  {
    slug: 'merge-k-sorted-lists',
    title: 'Merge k Sorted Lists',
    difficulty: 'Hard',
    tags: ['Linked Lists', 'Heaps', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/merge-k-sorted-lists/',
    statement: 'Merge `k` sorted linked lists into one sorted list and return it.',
    constraints: ['0 <= k <= 10^4', '0 <= each list length <= 500', 'total nodes <= 10^4', '-10^4 <= Node.val <= 10^4'],
    signature: { functionName: 'mergeKLists', params: [{ name: 'lists', type: 'ListNode[]' }], returnType: 'ListNode' },
    examples: [{ args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], output: [1, 1, 2, 3, 4, 4, 5, 6] }, { args: [[]], output: [] }, { args: [[[]]], output: [] }],
    edgeCases: [[[[], [1]]]],
    generate: (rng) => {
      const mk = (k, len) => Array.from({ length: k }, () => rng.array(rng.int(0, len), -10000, 10000).sort((a, b) => a - b));
      return [[mk(20, 500)], [mk(10000, 1)], [mk(500, 20)]];
    },
    reference: `class Solution:
    def mergeKLists(self, lists: List[Optional[ListNode]]) -> Optional[ListNode]:
        h = [(node.val, i, node) for i, node in enumerate(lists) if node]
        heapify(h)
        dummy = tail = ListNode()
        while h:
            _, i, node = heappop(h)
            tail.next = node; tail = node
            if node.next: heappush(h, (node.next.val, i, node.next))
        return dummy.next`,
    hints: ['The next node in the result is the smallest head among the k lists.'],
    complexity: { time: 'O(N log k)', space: 'O(k)' },
    editorial: 'Min-heap of the current heads; pop the smallest, append it, push its successor. Divide-and-conquer pairwise merging also gives O(N log k).',
  },
  {
    slug: 'task-scheduler',
    title: 'Task Scheduler',
    difficulty: 'Medium',
    tags: ['Arrays', 'Heaps', 'Greedy', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/task-scheduler/',
    statement: 'Each letter in `tasks` is a task taking one time unit. Two runs of the **same** task must be at least `n` units apart; idle units are allowed. Return the minimum total units to run every task.',
    constraints: ['1 <= tasks.length <= 10^4', 'tasks are uppercase letters', '0 <= n <= 100'],
    signature: { functionName: 'leastInterval', params: [{ name: 'tasks', type: 'char[]' }, { name: 'n', type: 'int' }], returnType: 'int' },
    examples: [{ args: [['A', 'A', 'A', 'B', 'B', 'B'], 2], output: 8 }, { args: [['A', 'C', 'A', 'B', 'D', 'B'], 1], output: 6 }, { args: [['A', 'A', 'A', 'B', 'B', 'B'], 3], output: 10 }],
    edgeCases: [[['A'], 100], [['A', 'A'], 0]],
    generate: (rng) => [[rng.string(10000, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ').split(''), 50], [rng.string(10000, 'AB').split(''), 100], [rng.string(100, 'ABC').split(''), 2]],
    reference: `class Solution:
    def leastInterval(self, tasks: List[str], n: int) -> int:
        counts = Counter(tasks).values()
        top = max(counts)
        ties = sum(1 for c in counts if c == top)
        return max(len(tasks), (top - 1) * (n + 1) + ties)`,
    hints: ['The most frequent task decides the skeleton: top - 1 full blocks of length n + 1, then a last block.'],
    complexity: { time: 'O(n)', space: 'O(26)' },
    editorial: 'Answer = max(total tasks, (maxCount - 1) × (n + 1) + number of tasks with maxCount). A heap simulation also works.',
  },
];
