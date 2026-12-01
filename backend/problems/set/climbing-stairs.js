module.exports = {
  slug: 'climbing-stairs',
  title: 'Climbing Stairs',
  difficulty: 'Easy',
  tags: ['Dynamic Programming'],
  leetcode: 'https://leetcode.com/problems/climbing-stairs/',
  statement: `A staircase has \`n\` steps. Each move you climb either **1 or 2** steps.

In how many different ways can you reach the top?`,
  constraints: ['1 <= n <= 45'],
  signature: { functionName: 'climbStairs', params: [{ name: 'n', type: 'int' }], returnType: 'int' },
  examples: [
    { args: [2], output: 2, explanation: '1+1 or 2.' },
    { args: [3], output: 3, explanation: '1+1+1, 1+2 or 2+1.' },
  ],
  edgeCases: [[1], [4], [10], [30], [44], [45]],
  generate(rng) {
    return [[rng.int(5, 20)], [rng.int(21, 40)]];
  },
  reference: `class Solution:
    def climbStairs(self, n: int) -> int:
        a, b = 1, 1
        for _ in range(n - 1):
            a, b = b, a + b
        return b`,
  hints: ['Your last move was either 1 step or 2 steps. How many ways reach each of those positions?'],
  complexity: { time: 'O(n)', space: 'O(1)' },
  editorial: `ways(n) = ways(n-1) + ways(n-2): the last move is either a single step from n-1 or a double step from n-2. That is the Fibonacci sequence; keep only the last two values.`,
};
