module.exports = {
  slug: 'two-sum',
  title: 'Two Sum',
  difficulty: 'Easy',
  tags: ['Arrays', 'Hash Maps'],
  leetcode: 'https://leetcode.com/problems/two-sum/',
  statement: `You are given a list of integers \`nums\` and an integer \`target\`.

Find the **two different positions** whose values add up to \`target\` and return those two indices. Exactly one such pair exists, and you may not use the same position twice. The indices can be returned in any order.`,
  constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', '-10^9 <= target <= 10^9', 'Exactly one valid answer exists.'],
  signature: {
    functionName: 'twoSum',
    params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
    returnType: 'int[]',
    compareMode: 'unordered',
  },
  examples: [
    { args: [[2, 7, 11, 15], 9], output: [0, 1], explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
    { args: [[3, 2, 4], 6], output: [1, 2] },
    { args: [[3, 3], 6], output: [0, 1] },
  ],
  edgeCases: [
    [[-3, 4, 3, 90], 0],
    [[0, 4, 3, 0], 0],
    [[1000000000, -1000000000, 5], 0],
    [[5, 75, 25], 100],
  ],
  generate(rng) {
    const out = [];
    for (const n of [10, 100, 1000, 10000, 10000]) {
      // Distinct values make the pair unique once we check no other pair hits the target.
      for (;;) {
        const nums = rng.distinct(n, -1e9, 1e9);
        const i = rng.int(0, n - 1);
        let j = rng.int(0, n - 1);
        if (j === i) j = (i + 1) % n;
        const target = nums[i] + nums[j];
        if (target < -1e9 || target > 1e9) continue;
        const seen = new Set();
        let pairs = 0;
        for (const x of nums) {
          if (seen.has(target - x)) pairs += 1;
          seen.add(x);
        }
        if (pairs === 1) {
          out.push([nums, target]);
          break;
        }
      }
    }
    return out;
  },
  reference: `class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}
        for i, x in enumerate(nums):
            if target - x in seen:
                return [seen[target - x], i]
            seen[x] = i`,
  hints: [
    'For each number x, the partner you need is target - x.',
    'Checking every pair is O(n²). Can you remember the numbers you have already seen, so finding the partner is instant?',
  ],
  complexity: { time: 'O(n)', space: 'O(n)' },
  editorial: `**Brute force.** Try every pair (i, j). That is O(n²) and too slow for n = 10^4 in slower languages.

**One pass with a hash map.** Walk the array once. Before storing \`nums[i]\`, check whether \`target - nums[i]\` is already in the map. If it is, the stored index and \`i\` are the answer. Checking before storing guarantees you never pair a position with itself.`,
};
