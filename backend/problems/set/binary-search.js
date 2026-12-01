module.exports = {
  slug: 'binary-search',
  title: 'Binary Search',
  difficulty: 'Easy',
  tags: ['Arrays', 'Binary Search'],
  leetcode: 'https://leetcode.com/problems/binary-search/',
  statement: `\`nums\` is sorted in increasing order and has no duplicates. Return the index of \`target\` in \`nums\`, or \`-1\` if it is not there.

Your solution should take **O(log n)** time.`,
  constraints: ['1 <= nums.length <= 10^4', '-10^4 < nums[i], target < 10^4', 'All values in nums are distinct and sorted ascending.'],
  signature: {
    functionName: 'search',
    params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
    returnType: 'int',
  },
  examples: [
    { args: [[-1, 0, 3, 5, 9, 12], 9], output: 4, explanation: '9 is at index 4.' },
    { args: [[-1, 0, 3, 5, 9, 12], 2], output: -1, explanation: '2 is not in nums.' },
  ],
  edgeCases: [[[5], 5], [[5], -5], [[-10, -3, 0, 4, 8], -10], [[-10, -3, 0, 4, 8], 8]],
  generate(rng) {
    const out = [];
    for (const n of [7, 100, 5000, 10000]) {
      const nums = rng.distinct(n, -9999, 9999).sort((a, b) => a - b);
      out.push([nums, rng.pick(nums)]);
      out.push([nums, rng.int(-9999, 9999)]);
    }
    return out;
  },
  reference: `class Solution:
    def search(self, nums: List[int], target: int) -> int:
        lo, hi = 0, len(nums) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            if nums[mid] == target:
                return mid
            if nums[mid] < target:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1`,
  hints: ['Compare target with the middle element. Which half can you throw away?'],
  complexity: { time: 'O(log n)', space: 'O(1)' },
  editorial: `Keep a window [lo, hi] that must contain target if it exists. Look at the middle: if it is too small, the answer is to the right; if too big, to the left. Each step halves the window, so it takes about log₂(n) steps.`,
};
