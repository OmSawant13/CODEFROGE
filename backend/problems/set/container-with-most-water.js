module.exports = {
  slug: 'container-with-most-water',
  title: 'Container With Most Water',
  difficulty: 'Medium',
  tags: ['Arrays', 'Two Pointers', 'Greedy'],
  leetcode: 'https://leetcode.com/problems/container-with-most-water/',
  statement: `\`height[i]\` is the height of a vertical wall standing at x = i. Choose two walls; together with the x-axis they hold water up to the **shorter** wall.

Return the largest amount of water any two walls can hold (width × shorter height).`,
  constraints: ['2 <= height.length <= 10^5', '0 <= height[i] <= 10^4'],
  signature: { functionName: 'maxArea', params: [{ name: 'height', type: 'int[]' }], returnType: 'int' },
  examples: [
    { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], output: 49, explanation: 'Walls at x=1 (8) and x=8 (7): width 7 × height 7.' },
    { args: [[1, 1]], output: 1 },
  ],
  edgeCases: [[[0, 0]], [[4, 3, 2, 1, 4]], [[1, 2, 1]], [[10000, 1, 10000]]],
  generate(rng) {
    return [10, 1000, 100000].map((n) => [rng.array(n, 0, 10000)]).concat([
      [Array.from({ length: 100000 }, (_, i) => i % 10001)],
    ]);
  },
  reference: `class Solution:
    def maxArea(self, height: List[int]) -> int:
        i, j, best = 0, len(height) - 1, 0
        while i < j:
            best = max(best, (j - i) * min(height[i], height[j]))
            if height[i] < height[j]:
                i += 1
            else:
                j -= 1
        return best`,
  hints: [
    'Start with the widest pair: the first and last wall.',
    'Moving the taller wall inward can never help. Why?',
  ],
  complexity: { time: 'O(n)', space: 'O(1)' },
  editorial: `**Two pointers.** Start at both ends. The area is limited by the shorter wall, so moving the taller one inward only loses width without raising the limit. Always move the shorter wall, recording the best area along the way.`,
};
