module.exports = {
  slug: 'kth-largest-element-in-an-array',
  title: 'Kth Largest Element in an Array',
  difficulty: 'Medium',
  tags: ['Arrays', 'Heaps'],
  leetcode: 'https://leetcode.com/problems/kth-largest-element-in-an-array/',
  statement: `Return the \`k\`-th largest value in \`nums\`. It is the k-th largest in sorted order, so duplicates count separately.

Can you do it without fully sorting the array?`,
  constraints: ['1 <= k <= nums.length <= 10^5', '-10^4 <= nums[i] <= 10^4'],
  signature: {
    functionName: 'findKthLargest',
    params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }],
    returnType: 'int',
  },
  examples: [
    { args: [[3, 2, 1, 5, 6, 4], 2], output: 5 },
    { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], output: 4 },
  ],
  edgeCases: [[[42], 1], [[1, 1, 1], 2], [[-1, -2, -3], 3]],
  generate(rng) {
    return [100, 10000, 100000].map((n) => [rng.array(n, -10000, 10000), rng.int(1, n)]);
  },
  reference: `class Solution:
    def findKthLargest(self, nums: List[int], k: int) -> int:
        heap = []
        for x in nums:
            heapq.heappush(heap, x)
            if len(heap) > k:
                heapq.heappop(heap)
        return heap[0]`,
  hints: ['Keep only the k largest values seen so far. Which of those k is the answer?'],
  complexity: { time: 'O(n log k)', space: 'O(k)' },
  editorial: `**Min-heap of size k.** Push each value; when the heap grows past k, pop the smallest. The heap then holds the k largest values and its top is the k-th largest. Quickselect does it in O(n) on average.`,
};
