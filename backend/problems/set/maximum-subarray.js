module.exports = {
  slug: 'maximum-subarray',
  title: 'Maximum Subarray',
  difficulty: 'Medium',
  tags: ['Arrays', 'Dynamic Programming'],
  leetcode: 'https://leetcode.com/problems/maximum-subarray/',
  statement: `Pick a **contiguous**, non-empty slice of \`nums\` so that its sum is as large as possible, and return that sum.`,
  constraints: ['1 <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
  signature: { functionName: 'maxSubArray', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
  examples: [
    { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], output: 6, explanation: 'The slice [4,-1,2,1] sums to 6.' },
    { args: [[1]], output: 1 },
    { args: [[5, 4, -1, 7, 8]], output: 23 },
  ],
  edgeCases: [[[-5]], [[-3, -1, -2]], [[0, 0, 0]], [[10000, -10000, 10000]]],
  generate(rng) {
    return [10, 1000, 100000, 100000].map((n) => [rng.array(n, -10000, 10000)]).concat([[rng.array(100000, -10000, -1)]]);
  },
  reference: `class Solution:
    def maxSubArray(self, nums: List[int]) -> int:
        best = cur = nums[0]
        for x in nums[1:]:
            cur = max(x, cur + x)
            best = max(best, cur)
        return best`,
  hints: [
    'Think about the best slice that ends exactly at index i.',
    'If the best slice ending at i-1 has a negative sum, is it worth extending?',
  ],
  complexity: { time: 'O(n)', space: 'O(1)' },
  editorial: `**Kadane's algorithm.** Let cur be the best sum of a slice ending at the current index. Either extend the previous slice (cur + x) or start fresh at x, whichever is bigger. The answer is the largest cur seen.`,
};
