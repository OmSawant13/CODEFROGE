/* Batch 1: basics, hashing and two pointers. Statements are written independently; see the
 * linked LeetCode problems for the originals. */

module.exports = [
  {
    slug: 'concatenation-of-array',
    title: 'Concatenation of Array',
    difficulty: 'Easy',
    tags: ['Arrays'],
    leetcode: 'https://leetcode.com/problems/concatenation-of-array/',
    statement: 'Return a new array of length `2n` that is `nums` followed by another copy of `nums`.',
    constraints: ['1 <= n <= 1000', '1 <= nums[i] <= 1000'],
    signature: { functionName: 'getConcatenation', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int[]' },
    examples: [{ args: [[1, 2, 1]], output: [1, 2, 1, 1, 2, 1] }, { args: [[1, 3, 2, 1]], output: [1, 3, 2, 1, 1, 3, 2, 1] }],
    edgeCases: [[[7]]],
    generate: (rng) => [[rng.array(1000, 1, 1000)], [rng.array(50, 1, 1000)]],
    reference: `class Solution:
    def getConcatenation(self, nums: List[int]) -> List[int]:
        return nums + nums`,
    hints: ['Position i and position i + n hold the same value.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Allocate 2n slots and write nums[i] into both i and i + n.',
  },
  {
    slug: 'running-sum-of-1d-array',
    title: 'Running Sum of 1d Array',
    difficulty: 'Easy',
    tags: ['Arrays', 'Prefix Sum'],
    leetcode: 'https://leetcode.com/problems/running-sum-of-1d-array/',
    statement: 'Return an array where position `i` holds the sum of `nums[0]` through `nums[i]`.',
    constraints: ['1 <= nums.length <= 1000', '-10^6 <= nums[i] <= 10^6'],
    signature: { functionName: 'runningSum', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int[]' },
    examples: [{ args: [[1, 2, 3, 4]], output: [1, 3, 6, 10] }, { args: [[3, 1, 2, 10, 1]], output: [3, 4, 6, 16, 17] }],
    edgeCases: [[[-5]], [[0, 0, 0]]],
    generate: (rng) => [[rng.array(1000, -1e6, 1e6)]],
    reference: `class Solution:
    def runningSum(self, nums: List[int]) -> List[int]:
        out, s = [], 0
        for x in nums:
            s += x
            out.append(s)
        return out`,
    hints: ['Each answer is the previous answer plus one more number.'],
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    editorial: 'Keep a running total and append it after adding each element.',
  },
  {
    slug: 'fizz-buzz',
    title: 'Fizz Buzz',
    difficulty: 'Easy',
    tags: ['Math', 'Strings'],
    leetcode: 'https://leetcode.com/problems/fizz-buzz/',
    statement: 'For every number from 1 to `n`, output `"FizzBuzz"` if it is divisible by 3 and 5, `"Fizz"` if only by 3, `"Buzz"` if only by 5, and the number itself as a string otherwise.',
    constraints: ['1 <= n <= 10^4'],
    signature: { functionName: 'fizzBuzz', params: [{ name: 'n', type: 'int' }], returnType: 'list<string>' },
    examples: [{ args: [3], output: ['1', '2', 'Fizz'] }, { args: [5], output: ['1', '2', 'Fizz', '4', 'Buzz'] }],
    edgeCases: [[1], [15]],
    generate: (rng) => [[rng.int(16, 100)], [10000]],
    reference: `class Solution:
    def fizzBuzz(self, n: int) -> List[str]:
        out = []
        for i in range(1, n + 1):
            s = ('Fizz' if i % 3 == 0 else '') + ('Buzz' if i % 5 == 0 else '')
            out.append(s or str(i))
        return out`,
    hints: ['Check divisibility by 15 (or both 3 and 5) first.'],
    complexity: { time: 'O(n)', space: 'O(1) extra' },
    editorial: 'Loop from 1 to n and build each string from the two divisibility checks.',
  },
  {
    slug: 'number-of-steps-to-reduce-a-number-to-zero',
    title: 'Number of Steps to Reduce a Number to Zero',
    difficulty: 'Easy',
    tags: ['Math', 'Bit Manipulation'],
    leetcode: 'https://leetcode.com/problems/number-of-steps-to-reduce-a-number-to-zero/',
    statement: 'Starting from `num`, repeatedly halve it if it is even or subtract 1 if it is odd. Return how many steps it takes to reach 0.',
    constraints: ['0 <= num <= 10^6'],
    signature: { functionName: 'numberOfSteps', params: [{ name: 'num', type: 'int' }], returnType: 'int' },
    examples: [{ args: [14], output: 6, explanation: '14 → 7 → 6 → 3 → 2 → 1 → 0.' }, { args: [8], output: 4 }, { args: [123], output: 12 }],
    edgeCases: [[0], [1], [1000000]],
    generate: (rng) => [[rng.int(2, 1e6)], [rng.int(2, 1e6)], [524287]],
    reference: `class Solution:
    def numberOfSteps(self, num: int) -> int:
        steps = 0
        while num:
            num = num // 2 if num % 2 == 0 else num - 1
            steps += 1
        return steps`,
    hints: ['Simulate it. Can you also read the answer from the binary form of num?'],
    complexity: { time: 'O(log num)', space: 'O(1)' },
    editorial: 'Each 1 bit costs a subtraction and each bit position after the highest costs a halving, but simple simulation is already O(log n).',
  },
  {
    slug: 'richest-customer-wealth',
    title: 'Richest Customer Wealth',
    difficulty: 'Easy',
    tags: ['Arrays', 'Matrix'],
    leetcode: 'https://leetcode.com/problems/richest-customer-wealth/',
    statement: '`accounts[i][j]` is how much customer `i` has in bank `j`. A customer\'s wealth is the total across all their banks. Return the largest wealth.',
    constraints: ['1 <= m, n <= 50', '1 <= accounts[i][j] <= 100'],
    signature: { functionName: 'maximumWealth', params: [{ name: 'accounts', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[1, 2, 3], [3, 2, 1]]], output: 6 }, { args: [[[1, 5], [7, 3], [3, 5]]], output: 10 }],
    edgeCases: [[[[42]]]],
    generate: (rng) => [[Array.from({ length: 50 }, () => rng.array(50, 1, 100))]],
    reference: `class Solution:
    def maximumWealth(self, accounts: List[List[int]]) -> int:
        return max(sum(row) for row in accounts)`,
    hints: ['Sum each row, then take the maximum.'],
    complexity: { time: 'O(m·n)', space: 'O(1)' },
    editorial: 'Row sums, then the max of those sums.',
  },
  {
    slug: 'remove-element',
    title: 'Remove Element',
    difficulty: 'Easy',
    tags: ['Arrays', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/remove-element/',
    statement: 'Remove every occurrence of `val` from `nums` **in place**. Return `k`, the number of remaining elements; the first `k` positions of `nums` must hold them (in any order). What is left after position `k` does not matter.',
    constraints: ['0 <= nums.length <= 100', '0 <= nums[i], val <= 100'],
    signature: { functionName: 'removeElement', params: [{ name: 'nums', type: 'int[]' }, { name: 'val', type: 'int' }], returnType: 'int', alsoReturnParam: 'nums' },
    checker: (args, out, exp) => out[0] === exp[0] && Array.isArray(out[1]) && (() => {
      const k = exp[0];
      const a = out[1].slice(0, k).sort((x, y) => x - y);
      const b = exp[1].slice(0, k).sort((x, y) => x - y);
      return JSON.stringify(a) === JSON.stringify(b);
    })(),
    examples: [{ args: [[3, 2, 2, 3], 3], explanation: 'k = 2 and the first two elements are 2, 2.' }, { args: [[0, 1, 2, 2, 3, 0, 4, 2], 2], explanation: 'k = 5: 0, 1, 3, 0, 4 in any order.' }],
    edgeCases: [[[], 0], [[1], 1], [[4, 5], 6]],
    generate: (rng) => [[rng.array(100, 0, 5), rng.int(0, 5)], [rng.array(100, 0, 100), 7]],
    reference: `class Solution:
    def removeElement(self, nums: List[int], val: int) -> int:
        k = 0
        for x in nums:
            if x != val:
                nums[k] = x
                k += 1
        return k`,
    hints: ['Keep a write pointer and copy every element that is not val to it.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Two pointers: a read pointer scans every element, a write pointer k receives the kept ones.',
  },
  {
    slug: 'merge-sorted-array',
    title: 'Merge Sorted Array',
    difficulty: 'Easy',
    tags: ['Arrays', 'Two Pointers', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/merge-sorted-array/',
    statement: '`nums1` has length `m + n`: its first `m` values are sorted and the last `n` are zeros to be overwritten. `nums2` holds `n` sorted values. Merge `nums2` into `nums1` **in place** so that `nums1` is fully sorted.',
    constraints: ['0 <= m, n <= 200', '1 <= m + n <= 200', '-10^9 <= values <= 10^9'],
    signature: {
      functionName: 'merge',
      params: [{ name: 'nums1', type: 'int[]' }, { name: 'm', type: 'int' }, { name: 'nums2', type: 'int[]' }, { name: 'n', type: 'int' }],
      returnType: 'void',
      outputParam: 'nums1',
    },
    examples: [{ args: [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], output: [1, 2, 2, 3, 5, 6] }, { args: [[1], 1, [], 0], output: [1] }, { args: [[0], 0, [1], 1], output: [1] }],
    edgeCases: [[[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3]],
    generate: (rng) => {
      const mk = (m, n) => {
        const a = rng.array(m, -1e9, 1e9).sort((x, y) => x - y);
        const b = rng.array(n, -1e9, 1e9).sort((x, y) => x - y);
        return [[...a, ...Array(n).fill(0)], m, b, n];
      };
      return [mk(100, 100), mk(200, 0), mk(0, 200), mk(150, 50)];
    },
    reference: `class Solution:
    def merge(self, nums1: List[int], m: int, nums2: List[int], n: int) -> None:
        i, j, k = m - 1, n - 1, m + n - 1
        while j >= 0:
            if i >= 0 and nums1[i] > nums2[j]:
                nums1[k] = nums1[i]; i -= 1
            else:
                nums1[k] = nums2[j]; j -= 1
            k -= 1`,
    hints: ['Filling from the front overwrites values you still need. What about filling from the back?'],
    complexity: { time: 'O(m + n)', space: 'O(1)' },
    editorial: 'Merge from the end: compare the largest remaining values and write the bigger one into the last free slot.',
  },
  {
    slug: 'middle-of-the-linked-list',
    title: 'Middle of the Linked List',
    difficulty: 'Easy',
    tags: ['Linked Lists', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/middle-of-the-linked-list/',
    statement: 'Return the middle node of the list (the returned list starts there). If there are two middle nodes, return the **second** one.',
    constraints: ['1 <= number of nodes <= 100', '1 <= Node.val <= 100'],
    signature: { functionName: 'middleNode', params: [{ name: 'head', type: 'ListNode' }], returnType: 'ListNode' },
    examples: [{ args: [[1, 2, 3, 4, 5]], output: [3, 4, 5] }, { args: [[1, 2, 3, 4, 5, 6]], output: [4, 5, 6] }],
    edgeCases: [[[1]], [[1, 2]]],
    generate: (rng) => [[rng.array(100, 1, 100)], [rng.array(99, 1, 100)]],
    reference: `class Solution:
    def middleNode(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
        return slow`,
    hints: ['Move one pointer twice as fast as the other.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Slow/fast pointers: when the fast pointer reaches the end, the slow one is in the middle.',
  },
  {
    slug: 'contains-duplicate',
    title: 'Contains Duplicate',
    difficulty: 'Easy',
    tags: ['Arrays', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/contains-duplicate/',
    statement: 'Return `true` if some value appears at least twice in `nums`, and `false` if every value is distinct.',
    constraints: ['1 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    signature: { functionName: 'containsDuplicate', params: [{ name: 'nums', type: 'int[]' }], returnType: 'bool' },
    examples: [{ args: [[1, 2, 3, 1]], output: true }, { args: [[1, 2, 3, 4]], output: false }],
    edgeCases: [[[1]], [[1, 1]]],
    generate: (rng) => {
      const d = rng.distinct(100000, -1e9, 1e9);
      const dup = d.slice(); dup[rng.int(0, 99999)] = d[rng.int(0, 99999)];
      return [[d], [dup]];
    },
    reference: `class Solution:
    def containsDuplicate(self, nums: List[int]) -> bool:
        return len(set(nums)) != len(nums)`,
    hints: ['A set remembers what you have already seen in O(1).'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Insert into a hash set; seeing a value that is already there means a duplicate. Sorting and checking neighbours also works in O(n log n).',
  },
  {
    slug: 'majority-element',
    title: 'Majority Element',
    difficulty: 'Easy',
    tags: ['Arrays', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/majority-element/',
    statement: 'One value appears **more than n / 2** times in `nums`. Return it. Can you do it in O(1) extra space?',
    constraints: ['1 <= n <= 5 * 10^4', '-10^9 <= nums[i] <= 10^9', 'A majority element always exists.'],
    signature: { functionName: 'majorityElement', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[3, 2, 3]], output: 3 }, { args: [[2, 2, 1, 1, 1, 2, 2]], output: 2 }],
    edgeCases: [[[5]], [[1, 1, 2]]],
    generate: (rng) => {
      const mk = (n) => {
        const maj = rng.int(-1e9, 1e9);
        const cnt = Math.floor(n / 2) + 1 + rng.int(0, Math.floor(n / 4));
        return [rng.shuffle([...Array(cnt).fill(maj), ...rng.array(n - cnt, -1e9, 1e9)])];
      };
      return [mk(11), mk(1000), mk(50000)];
    },
    reference: `class Solution:
    def majorityElement(self, nums: List[int]) -> int:
        cand, count = None, 0
        for x in nums:
            if count == 0:
                cand = x
            count += 1 if x == cand else -1
        return cand`,
    hints: ['Pair up each majority element with a different element and cancel them out. What survives?'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: '**Boyer-Moore voting.** Keep a candidate and a counter; matching values add one, others subtract one, and a zero counter picks a new candidate. The majority can never be fully cancelled.',
  },
  {
    slug: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'Easy',
    tags: ['Strings', 'Hash Maps', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/valid-anagram/',
    statement: 'Return `true` if `t` uses exactly the same letters as `s`, each the same number of times.',
    constraints: ['1 <= s.length, t.length <= 5 * 10^4', 'lowercase English letters only'],
    signature: { functionName: 'isAnagram', params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }], returnType: 'bool' },
    examples: [{ args: ['anagram', 'nagaram'], output: true }, { args: ['rat', 'car'], output: false }],
    edgeCases: [['a', 'a'], ['a', 'ab'], ['ab', 'ba']],
    generate: (rng) => {
      const s = rng.string(50000, 'abcdefghijklmnopqrstuvwxyz');
      const t = rng.shuffle(s.split('')).join('');
      const u = t.slice(0, -1) + (t.endsWith('a') ? 'b' : 'a');
      return [[s, t], [s, u]];
    },
    reference: `class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return Counter(s) == Counter(t)`,
    hints: ['Count how many times each letter appears in both strings.'],
    complexity: { time: 'O(n)', space: 'O(1) (26 letters)' },
    editorial: 'Count letters in s, subtract counts for t, and check every count is zero.',
  },
  {
    slug: 'group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'Medium',
    tags: ['Strings', 'Hash Maps', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/group-anagrams/',
    statement: 'Group the words in `strs` so that each group contains words that are anagrams of each other. Return the groups in any order, with words inside a group in any order.',
    constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100', 'lowercase English letters'],
    signature: { functionName: 'groupAnagrams', params: [{ name: 'strs', type: 'string[]' }], returnType: 'list<list<string>>', compareMode: 'unordered-nested' },
    examples: [{ args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], output: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] }, { args: [['']], output: [['']] }, { args: [['a']], output: [['a']] }],
    edgeCases: [[['', '']], [['ab', 'ba', 'abc']]],
    generate: (rng) => {
      const bases = Array.from({ length: 300 }, () => rng.string(rng.int(1, 8), 'abcdef'));
      return [[Array.from({ length: 10000 }, () => rng.shuffle(rng.pick(bases).split('')).join(''))]];
    },
    reference: `class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        groups = defaultdict(list)
        for s in strs:
            groups[''.join(sorted(s))].append(s)
        return list(groups.values())`,
    hints: ['Two words are anagrams exactly when their sorted letters are equal. Use that as a key.'],
    complexity: { time: 'O(n · k log k)', space: 'O(n · k)' },
    editorial: 'Map each word to a key (its sorted letters, or its 26 letter counts) and collect words with the same key.',
  },
  {
    slug: 'top-k-frequent-elements',
    title: 'Top K Frequent Elements',
    difficulty: 'Medium',
    tags: ['Arrays', 'Hash Maps', 'Heaps', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/top-k-frequent-elements/',
    statement: 'Return the `k` values that occur most often in `nums`, in any order. The answer is guaranteed to be unique. Aim for better than O(n log n).',
    constraints: ['1 <= nums.length <= 10^5', '1 <= k <= number of distinct values', 'The answer is unique.'],
    signature: { functionName: 'topKFrequent', params: [{ name: 'nums', type: 'int[]' }, { name: 'k', type: 'int' }], returnType: 'int[]', compareMode: 'unordered' },
    examples: [{ args: [[1, 1, 1, 2, 2, 3], 2], output: [1, 2] }, { args: [[1], 1], output: [1] }],
    edgeCases: [[[4, 4, 5], 1], [[1, 2], 2]],
    generate: (rng) => {
      // Distinct frequencies make the answer unique.
      const mk = (distinct, k) => {
        const vals = rng.distinct(distinct, -1e4, 1e4);
        const nums = [];
        vals.forEach((v, i) => { for (let c = 0; c <= i; c += 1) nums.push(v); });
        return [rng.shuffle(nums), k];
      };
      return [mk(10, 3), mk(200, 50), mk(440, 10)];
    },
    reference: `class Solution:
    def topKFrequent(self, nums: List[int], k: int) -> List[int]:
        return [x for x, _ in Counter(nums).most_common(k)]`,
    hints: ['Count frequencies first.', 'A frequency is at most n, so you can bucket values by frequency instead of sorting.'],
    complexity: { time: 'O(n) with buckets', space: 'O(n)' },
    editorial: 'Count with a hash map, then either keep a size-k min-heap of (count, value) or put values into buckets indexed by count and read buckets from the top.',
  },
  {
    slug: 'two-sum-ii-input-array-is-sorted',
    title: 'Two Sum II - Input Array Is Sorted',
    difficulty: 'Medium',
    tags: ['Arrays', 'Two Pointers', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/',
    statement: '`numbers` is sorted in non-decreasing order. Find the two values that add up to `target` and return their positions as `[index1, index2]`, **1-indexed**, with `index1 < index2`. Exactly one answer exists. Use only O(1) extra space.',
    constraints: ['2 <= numbers.length <= 3 * 10^4', '-1000 <= numbers[i] <= 1000', 'Exactly one solution.'],
    signature: { functionName: 'twoSum', params: [{ name: 'numbers', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'int[]' },
    examples: [{ args: [[2, 7, 11, 15], 9], output: [1, 2] }, { args: [[2, 3, 4], 6], output: [1, 3] }, { args: [[-1, 0], -1], output: [1, 2] }],
    edgeCases: [[[1, 1], 2], [[-3, 3, 4, 90], 0]],
    generate: (rng) => {
      const out = [];
      for (const n of [50, 2000]) {
        for (;;) {
          const a = rng.distinct(n, -1000, 1000).sort((x, y) => x - y);
          const i = rng.int(0, n - 2);
          const j = rng.int(i + 1, n - 1);
          const t = a[i] + a[j];
          const set = new Set(a);
          let pairs = 0;
          for (const x of a) if (x < t - x && set.has(t - x)) pairs += 1;
          if (pairs === 1) { out.push([a, t]); break; }
        }
      }
      return out;
    },
    reference: `class Solution:
    def twoSum(self, numbers: List[int], target: int) -> List[int]:
        i, j = 0, len(numbers) - 1
        while True:
            s = numbers[i] + numbers[j]
            if s == target:
                return [i + 1, j + 1]
            if s < target:
                i += 1
            else:
                j -= 1`,
    hints: ['Start with the smallest and largest. If the sum is too small, which pointer should move?'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Two pointers from both ends. Too small a sum means the left value must grow; too large means the right value must shrink.',
  },
  {
    slug: 'valid-palindrome',
    title: 'Valid Palindrome',
    difficulty: 'Easy',
    tags: ['Strings', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/valid-palindrome/',
    statement: 'Lower-case `s` and drop every character that is not a letter or digit. Return `true` if what remains reads the same forwards and backwards.',
    constraints: ['1 <= s.length <= 2 * 10^5', 's consists of printable ASCII characters'],
    signature: { functionName: 'isPalindrome', params: [{ name: 's', type: 'string' }], returnType: 'bool' },
    examples: [{ args: ['A man, a plan, a canal: Panama'], output: true }, { args: ['race a car'], output: false }, { args: [' '], output: true }],
    edgeCases: [['0P'], ['ab_a'], ['.,']],
    generate: (rng) => {
      const half = rng.string(50000, 'abcXYZ019 ,.!');
      const pal = half + half.split('').reverse().join('');
      return [[pal], [pal.slice(0, 40000) + 'q' + pal.slice(40001)]];
    },
    reference: `class Solution:
    def isPalindrome(self, s: str) -> bool:
        t = [c.lower() for c in s if c.isalnum()]
        return t == t[::-1]`,
    hints: ['Walk two pointers inward, skipping characters that are not letters or digits.'],
    complexity: { time: 'O(n)', space: 'O(1) with two pointers' },
    editorial: 'Two pointers from both ends, skip non-alphanumerics, compare lower-cased characters.',
  },
  {
    slug: 'move-zeroes',
    title: 'Move Zeroes',
    difficulty: 'Easy',
    tags: ['Arrays', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/move-zeroes/',
    statement: 'Move every `0` in `nums` to the end **in place**, keeping the other values in their original order.',
    constraints: ['1 <= nums.length <= 10^4', '-2^31 <= nums[i] <= 2^31 - 1'],
    signature: { functionName: 'moveZeroes', params: [{ name: 'nums', type: 'int[]' }], returnType: 'void', outputParam: 'nums' },
    examples: [{ args: [[0, 1, 0, 3, 12]], output: [1, 3, 12, 0, 0] }, { args: [[0]], output: [0] }],
    edgeCases: [[[1, 2, 3]], [[0, 0, 1]]],
    generate: (rng) => [[rng.array(10000, -3, 3)], [rng.array(10000, -2147483648, 2147483647)]],
    reference: `class Solution:
    def moveZeroes(self, nums: List[int]) -> None:
        k = 0
        for i in range(len(nums)):
            if nums[i] != 0:
                nums[k], nums[i] = nums[i], nums[k]
                k += 1`,
    hints: ['Keep a pointer to where the next non-zero value should go.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Swap each non-zero element into position k and advance k; zeros end up behind.',
  },
  {
    slug: '3sum',
    title: '3Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Two Pointers', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/3sum/',
    statement: 'Return every **distinct** triple of values `[a, b, c]` taken from three different positions of `nums` with `a + b + c = 0`. No triple may appear twice. Any order is accepted.',
    constraints: ['3 <= nums.length <= 3000', '-10^5 <= nums[i] <= 10^5'],
    signature: { functionName: 'threeSum', params: [{ name: 'nums', type: 'int[]' }], returnType: 'list<list<int>>', compareMode: 'unordered-nested' },
    examples: [{ args: [[-1, 0, 1, 2, -1, -4]], output: [[-1, -1, 2], [-1, 0, 1]] }, { args: [[0, 1, 1]], output: [] }, { args: [[0, 0, 0]], output: [[0, 0, 0]] }],
    edgeCases: [[[0, 0, 0, 0]], [[-2, 0, 1, 1, 2]]],
    generate: (rng) => [[rng.array(300, -20, 20)], [rng.array(3000, -100000, 100000)], [rng.array(3000, -50, 50)]],
    reference: `class Solution:
    def threeSum(self, nums: List[int]) -> List[List[int]]:
        nums.sort()
        out = []
        for i in range(len(nums) - 2):
            if i and nums[i] == nums[i - 1]:
                continue
            j, k = i + 1, len(nums) - 1
            while j < k:
                s = nums[i] + nums[j] + nums[k]
                if s < 0:
                    j += 1
                elif s > 0:
                    k -= 1
                else:
                    out.append([nums[i], nums[j], nums[k]])
                    j += 1
                    while j < k and nums[j] == nums[j - 1]:
                        j += 1
        return out`,
    hints: ['Sort first. Fix the first value, then the rest is Two Sum II on a sorted array.', 'Skip equal neighbours to avoid duplicate triples.'],
    complexity: { time: 'O(n²)', space: 'O(1) besides the output' },
    editorial: 'Sort, then for each i run two pointers on the suffix looking for -nums[i]. Skipping equal values for i and after each match prevents duplicates.',
  },
  {
    slug: 'remove-duplicates-from-sorted-array',
    title: 'Remove Duplicates from Sorted Array',
    difficulty: 'Easy',
    tags: ['Arrays', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/remove-duplicates-from-sorted-array/',
    statement: '`nums` is sorted. Remove repeated values **in place** so each value appears once, keeping their order. Return `k`, the number of unique values; the first `k` positions must hold them.',
    constraints: ['1 <= nums.length <= 3 * 10^4', '-100 <= nums[i] <= 100', 'nums is sorted ascending'],
    signature: { functionName: 'removeDuplicates', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int', alsoReturnParam: 'nums' },
    checker: (args, out, exp) => out[0] === exp[0] && JSON.stringify(out[1].slice(0, exp[0])) === JSON.stringify(exp[1].slice(0, exp[0])),
    examples: [{ args: [[1, 1, 2]], explanation: 'k = 2, and nums starts with 1, 2.' }, { args: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], explanation: 'k = 5: 0, 1, 2, 3, 4.' }],
    edgeCases: [[[1]], [[2, 2, 2]]],
    generate: (rng) => [[rng.array(30000, -100, 100).sort((a, b) => a - b)], [rng.array(50, -5, 5).sort((a, b) => a - b)]],
    reference: `class Solution:
    def removeDuplicates(self, nums: List[int]) -> int:
        k = 1
        for i in range(1, len(nums)):
            if nums[i] != nums[k - 1]:
                nums[k] = nums[i]
                k += 1
        return k`,
    hints: ['Equal values are next to each other. Keep a write pointer for the next new value.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Copy nums[i] to position k only when it differs from the last value kept.',
  },
  {
    slug: 'sort-colors',
    title: 'Sort Colors',
    difficulty: 'Medium',
    tags: ['Arrays', 'Two Pointers', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/sort-colors/',
    statement: '`nums` contains only 0, 1 and 2. Sort it **in place** in one pass without calling a library sort.',
    constraints: ['1 <= n <= 300', 'nums[i] is 0, 1 or 2'],
    signature: { functionName: 'sortColors', params: [{ name: 'nums', type: 'int[]' }], returnType: 'void', outputParam: 'nums' },
    examples: [{ args: [[2, 0, 2, 1, 1, 0]], output: [0, 0, 1, 1, 2, 2] }, { args: [[2, 0, 1]], output: [0, 1, 2] }],
    edgeCases: [[[0]], [[2, 2, 2]], [[1, 0]]],
    generate: (rng) => [[rng.array(300, 0, 2)], [rng.array(300, 1, 2)]],
    reference: `class Solution:
    def sortColors(self, nums: List[int]) -> None:
        lo, mid, hi = 0, 0, len(nums) - 1
        while mid <= hi:
            if nums[mid] == 0:
                nums[lo], nums[mid] = nums[mid], nums[lo]; lo += 1; mid += 1
            elif nums[mid] == 1:
                mid += 1
            else:
                nums[mid], nums[hi] = nums[hi], nums[mid]; hi -= 1`,
    hints: ['Keep three regions: 0s at the front, 2s at the back, unknowns in the middle.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: '**Dutch national flag.** Pointers lo, mid, hi: a 0 swaps to lo, a 2 swaps to hi (do not advance mid, the swapped value is unchecked), a 1 just advances mid.',
  },
  {
    slug: '4sum',
    title: '4Sum',
    difficulty: 'Medium',
    tags: ['Arrays', 'Two Pointers', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/4sum/',
    statement: 'Return every **distinct** quadruple of values from four different positions of `nums` whose sum equals `target`. Any order is accepted.',
    constraints: ['1 <= nums.length <= 200', '-10^9 <= nums[i], target <= 10^9'],
    signature: { functionName: 'fourSum', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'list<list<int>>', compareMode: 'unordered-nested' },
    examples: [{ args: [[1, 0, -1, 0, -2, 2], 0], output: [[-2, -1, 1, 2], [-2, 0, 0, 2], [-1, 0, 0, 1]] }, { args: [[2, 2, 2, 2, 2], 8], output: [[2, 2, 2, 2]] }],
    edgeCases: [[[1000000000, 1000000000, 1000000000, 1000000000], -294967296], [[0], 0]],
    generate: (rng) => [[rng.array(200, -30, 30), rng.int(-10, 10)], [rng.array(200, -1e9, 1e9), 0]],
    reference: `class Solution:
    def fourSum(self, nums: List[int], target: int) -> List[List[int]]:
        nums.sort(); n = len(nums); out = []
        for a in range(n):
            if a and nums[a] == nums[a - 1]: continue
            for b in range(a + 1, n):
                if b > a + 1 and nums[b] == nums[b - 1]: continue
                i, j = b + 1, n - 1
                while i < j:
                    s = nums[a] + nums[b] + nums[i] + nums[j]
                    if s < target: i += 1
                    elif s > target: j -= 1
                    else:
                        out.append([nums[a], nums[b], nums[i], nums[j]]); i += 1
                        while i < j and nums[i] == nums[i - 1]: i += 1
        return out`,
    hints: ['Same idea as 3Sum with one more fixed index.', 'In Java and C++ the sum of four values can overflow a 32-bit int.'],
    complexity: { time: 'O(n³)', space: 'O(1) besides the output' },
    editorial: 'Sort, fix two indices with duplicate skipping, and run two pointers on the rest. Use 64-bit sums.',
  },
  {
    slug: 'trapping-rain-water',
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    tags: ['Arrays', 'Two Pointers', 'Stacks', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/trapping-rain-water/',
    statement: '`height[i]` is the height of a bar of width 1. After rain, water collects between bars. Return the total amount of water trapped.',
    constraints: ['1 <= n <= 2 * 10^4', '0 <= height[i] <= 10^5'],
    signature: { functionName: 'trap', params: [{ name: 'height', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], output: 6 }, { args: [[4, 2, 0, 3, 2, 5]], output: 9 }],
    edgeCases: [[[5]], [[3, 0, 3]], [[1, 2, 3, 4]]],
    generate: (rng) => [[rng.array(20000, 0, 100000)], [rng.array(20000, 0, 5)]],
    reference: `class Solution:
    def trap(self, height: List[int]) -> int:
        i, j = 0, len(height) - 1
        left = right = water = 0
        while i < j:
            if height[i] < height[j]:
                left = max(left, height[i]); water += left - height[i]; i += 1
            else:
                right = max(right, height[j]); water += right - height[j]; j -= 1
        return water`,
    hints: ['Water above bar i is min(tallest bar on its left, tallest on its right) - height[i].', 'Can two pointers avoid storing both max arrays?'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Two pointers: the side with the lower wall is bounded by its own running maximum, so add water there and move inward.',
  },
];

