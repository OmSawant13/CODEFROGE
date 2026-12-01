module.exports = {
  slug: 'coin-change',
  title: 'Coin Change',
  difficulty: 'Medium',
  tags: ['Arrays', 'Dynamic Programming'],
  leetcode: 'https://leetcode.com/problems/coin-change/',
  statement: `You have unlimited coins of each value in \`coins\`. Return the **fewest coins** that add up to exactly \`amount\`, or \`-1\` if it cannot be done.`,
  constraints: ['1 <= coins.length <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
  signature: {
    functionName: 'coinChange',
    params: [{ name: 'coins', type: 'int[]' }, { name: 'amount', type: 'int' }],
    returnType: 'int',
  },
  examples: [
    { args: [[1, 2, 5], 11], output: 3, explanation: '11 = 5 + 5 + 1.' },
    { args: [[2], 3], output: -1 },
    { args: [[1], 0], output: 0 },
  ],
  edgeCases: [[[186, 419, 83, 408], 6249], [[2147483647], 2], [[3, 7], 5], [[1], 10000]],
  generate(rng) {
    const out = [];
    for (let k = 0; k < 6; k += 1) {
      out.push([rng.distinct(rng.int(1, 12), 1, k < 3 ? 50 : 5000), rng.int(0, 10000)]);
    }
    return out;
  },
  reference: `class Solution:
    def coinChange(self, coins: List[int], amount: int) -> int:
        INF = amount + 1
        dp = [0] + [INF] * amount
        for v in range(1, amount + 1):
            for c in coins:
                if c <= v and dp[v - c] + 1 < dp[v]:
                    dp[v] = dp[v - c] + 1
        return dp[amount] if dp[amount] != INF else -1`,
  hints: [
    'Greedy (always take the biggest coin) fails for coins [1, 3, 4] and amount 6. Why?',
    'If you knew the answer for every smaller amount, how would you get the answer for this one?',
  ],
  complexity: { time: 'O(amount × coins)', space: 'O(amount)' },
  editorial: `**Bottom-up DP.** dp[v] is the fewest coins for amount v, with dp[0] = 0. For each v, try every coin c ≤ v as the last coin: dp[v] = min(dp[v - c] + 1). Amounts that stay unreachable return -1.`,
};
