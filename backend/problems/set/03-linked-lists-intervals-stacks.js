/* Batch 3: linked lists, intervals and stacks. */
const { intervals } = require('../_lib');

const cycleSig = (name, ret, extra = {}) => ({
  functionName: name,
  params: [
    { name: 'head', type: 'ListNode', cycle: 'pos' },
    { name: 'pos', type: 'int', hidden: true },
  ],
  returnType: ret,
  ...extra,
});

const cycleTests = (rng) => {
  const out = [];
  for (const n of [1, 2, 50, 10000]) {
    const vals = rng.array(n, -1e5, 1e5);
    out.push([vals, rng.int(0, n - 1)]);
    out.push([vals, -1]);
  }
  return out;
};

module.exports = [
  {
    slug: 'linked-list-cycle',
    title: 'Linked List Cycle',
    difficulty: 'Easy',
    tags: ['Linked Lists', 'Two Pointers', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/linked-list-cycle/',
    statement: 'Return `true` if following `next` pointers from `head` eventually revisits a node (the list has a cycle), and `false` if it reaches the end.\n\nIn the examples, `pos` is the index the last node points back to (-1 means no cycle). Your function only receives `head`. Can you use O(1) memory?',
    constraints: ['0 <= number of nodes <= 10^4', '-10^5 <= Node.val <= 10^5'],
    signature: cycleSig('hasCycle', 'bool'),
    examples: [{ args: [[3, 2, 0, -4], 1], output: true }, { args: [[1, 2], 0], output: true }, { args: [[1], -1], output: false }],
    edgeCases: [[[], -1]],
    generate: cycleTests,
    reference: `class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
            if slow is fast:
                return True
        return False`,
    hints: ['If one pointer moves twice as fast as another, what happens inside a loop?'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: "**Floyd's tortoise and hare.** In a cycle the fast pointer gains one step per move and must land on the slow one; without a cycle it falls off the end.",
  },
  {
    slug: 'remove-nth-node-from-end-of-list',
    title: 'Remove Nth Node From End of List',
    difficulty: 'Medium',
    tags: ['Linked Lists', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/remove-nth-node-from-end-of-list/',
    statement: 'Delete the `n`-th node counting from the end of the list and return the head. Try to do it in one pass.',
    constraints: ['1 <= sz <= 30', '1 <= n <= sz'],
    signature: { functionName: 'removeNthFromEnd', params: [{ name: 'head', type: 'ListNode' }, { name: 'n', type: 'int' }], returnType: 'ListNode' },
    examples: [{ args: [[1, 2, 3, 4, 5], 2], output: [1, 2, 3, 5] }, { args: [[1], 1], output: [] }, { args: [[1, 2], 1], output: [1] }],
    edgeCases: [[[1, 2], 2]],
    generate: (rng) => [[rng.array(30, 0, 100), 30], [rng.array(30, 0, 100), 1], [rng.array(30, 0, 100), 17]],
    reference: `class Solution:
    def removeNthFromEnd(self, head: Optional[ListNode], n: int) -> Optional[ListNode]:
        dummy = ListNode(0, head)
        fast = slow = dummy
        for _ in range(n + 1):
            fast = fast.next
        while fast:
            fast, slow = fast.next, slow.next
        slow.next = slow.next.next
        return dummy.next`,
    hints: ['Move a pointer n steps ahead, then move both until the leader reaches the end.', 'A dummy node before head handles deleting the first node.'],
    complexity: { time: 'O(sz)', space: 'O(1)' },
    editorial: 'Two pointers with a gap of n + 1 starting at a dummy node: when the leader is null, the trailer sits just before the node to delete.',
  },
  {
    slug: 'palindrome-linked-list',
    title: 'Palindrome Linked List',
    difficulty: 'Easy',
    tags: ['Linked Lists', 'Two Pointers', 'Stacks'],
    leetcode: 'https://leetcode.com/problems/palindrome-linked-list/',
    statement: 'Return `true` if the values of the list read the same forwards and backwards. Can you do it in O(1) extra space?',
    constraints: ['1 <= number of nodes <= 10^5', '0 <= Node.val <= 9'],
    signature: { functionName: 'isPalindrome', params: [{ name: 'head', type: 'ListNode' }], returnType: 'bool' },
    examples: [{ args: [[1, 2, 2, 1]], output: true }, { args: [[1, 2]], output: false }],
    edgeCases: [[[7]], [[1, 0, 1]]],
    generate: (rng) => {
      const half = rng.array(50000, 0, 9);
      const pal = [...half, ...half.slice().reverse()];
      const bad = pal.slice(); bad[10] = (bad[10] + 1) % 10;
      return [[pal], [bad]];
    },
    reference: `class Solution:
    def isPalindrome(self, head: Optional[ListNode]) -> bool:
        vals = []
        while head:
            vals.append(head.val); head = head.next
        return vals == vals[::-1]`,
    hints: ['Find the middle, reverse the second half, then compare the halves.'],
    complexity: { time: 'O(n)', space: 'O(1) with in-place reversal' },
    editorial: 'Slow/fast pointers find the middle; reverse the second half; walk both halves comparing values (optionally restore the list).',
  },
  {
    slug: 'intersection-of-two-linked-lists',
    title: 'Intersection of Two Linked Lists',
    difficulty: 'Easy',
    tags: ['Linked Lists', 'Two Pointers', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/intersection-of-two-linked-lists/',
    statement: 'Two lists may merge at some node and share every node after it. Return the first shared node, or `null` if they never meet. The lists must keep their original structure.\n\nThe judge shows the **value** of the node you return. In the examples, `skipA`/`skipB` say how many nodes of each list come before the shared part and `intersectVal` is its first value (0 = no intersection); your function only receives the two heads.',
    constraints: ['1 <= m, n <= 3 * 10^4', '1 <= Node.val <= 10^5'],
    signature: {
      functionName: 'getIntersectionNode',
      params: [
        { name: 'intersectVal', type: 'int', hidden: true },
        { name: 'headA', type: 'ListNode' },
        { name: 'headB', type: 'ListNode', joinTo: { list: 'headA', at: 'skipA', keep: 'skipB' } },
        { name: 'skipA', type: 'int', hidden: true },
        { name: 'skipB', type: 'int', hidden: true },
      ],
      returnType: 'ListNode',
      returnAs: 'val',
    },
    examples: [
      { args: [8, [4, 1, 8, 4, 5], [5, 6, 1, 8, 4, 5], 2, 3], output: 8 },
      { args: [2, [1, 9, 1, 2, 4], [3, 2, 4], 3, 1], output: 2 },
      { args: [0, [2, 6, 4], [1, 5], 3, 2], output: null },
    ],
    generate: (rng) => {
      const mk = (a, b, shared) => {
        const tail = rng.array(shared, 1, 1e5);
        const listA = [...rng.array(a, 1, 1e5), ...tail];
        const listB = [...rng.array(b, 1, 1e5), ...tail];
        return shared ? [tail[0], listA, listB, a, b] : [0, listA, listB, a, b];
      };
      return [mk(10000, 20000, 5000), mk(1, 1, 1), mk(300, 200, 0), mk(0, 7, 3)];
    },
    reference: `class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        a, b = headA, headB
        while a is not b:
            a = a.next if a else headB
            b = b.next if b else headA
        return a`,
    hints: ['If both pointers walk A then B (and B then A), they travel the same total distance.'],
    complexity: { time: 'O(m + n)', space: 'O(1)' },
    editorial: 'Each pointer switches to the other list at its end. After at most m + n steps they meet at the intersection, or both become null together.',
  },
  {
    slug: 'remove-duplicates-from-sorted-list',
    title: 'Remove Duplicates from Sorted List',
    difficulty: 'Easy',
    tags: ['Linked Lists'],
    leetcode: 'https://leetcode.com/problems/remove-duplicates-from-sorted-list/',
    statement: 'The list is sorted. Delete repeated values so each value appears once, and return the (still sorted) list.',
    constraints: ['0 <= number of nodes <= 300', '-100 <= Node.val <= 100'],
    signature: { functionName: 'deleteDuplicates', params: [{ name: 'head', type: 'ListNode' }], returnType: 'ListNode' },
    examples: [{ args: [[1, 1, 2]], output: [1, 2] }, { args: [[1, 1, 2, 3, 3]], output: [1, 2, 3] }],
    edgeCases: [[[]], [[5, 5, 5]]],
    generate: (rng) => [[rng.array(300, -100, 100).sort((a, b) => a - b)], [rng.array(300, 0, 5).sort((a, b) => a - b)]],
    reference: `class Solution:
    def deleteDuplicates(self, head: Optional[ListNode]) -> Optional[ListNode]:
        cur = head
        while cur and cur.next:
            if cur.next.val == cur.val:
                cur.next = cur.next.next
            else:
                cur = cur.next
        return head`,
    hints: ['Compare each node with its next one.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Skip over next nodes that repeat the current value; otherwise advance.',
  },
  {
    slug: 'linked-list-cycle-ii',
    title: 'Linked List Cycle II',
    difficulty: 'Medium',
    tags: ['Linked Lists', 'Two Pointers', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/linked-list-cycle-ii/',
    statement: 'Return the node where the cycle begins, or `null` if the list has no cycle. Do not modify the list.\n\nThe judge shows the **index** of the node you return (-1 for null). `pos` in the examples is where the tail links back; your function only receives `head`.',
    constraints: ['0 <= number of nodes <= 10^4'],
    signature: cycleSig('detectCycle', 'ListNode', { returnAs: 'index', indexIn: 'head' }),
    examples: [{ args: [[3, 2, 0, -4], 1], output: 1 }, { args: [[1, 2], 0], output: 0 }, { args: [[1], -1], output: -1 }],
    edgeCases: [[[], -1]],
    generate: cycleTests,
    reference: `class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
            if slow is fast:
                slow = head
                while slow is not fast:
                    slow, fast = slow.next, fast.next
                return slow
        return None`,
    hints: ['After slow and fast meet, restart one pointer from head and move both one step at a time.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: "Floyd's algorithm, phase 2: the distance from head to the cycle start equals the distance from the meeting point to the cycle start (mod cycle length).",
  },
  {
    slug: 'find-the-duplicate-number',
    title: 'Find the Duplicate Number',
    difficulty: 'Medium',
    tags: ['Arrays', 'Two Pointers', 'Binary Search', 'Linked Lists'],
    leetcode: 'https://leetcode.com/problems/find-the-duplicate-number/',
    statement: '`nums` has `n + 1` integers, each between 1 and `n`. Exactly one value is repeated (possibly many times). Return it without modifying `nums` and with O(1) extra space.',
    constraints: ['1 <= n <= 10^5', 'nums.length == n + 1', '1 <= nums[i] <= n'],
    signature: { functionName: 'findDuplicate', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[1, 3, 4, 2, 2]], output: 2 }, { args: [[3, 1, 3, 4, 2]], output: 3 }, { args: [[3, 3, 3, 3, 3]], output: 3 }],
    edgeCases: [[[1, 1]]],
    generate: (rng) => {
      const mk = (n, extra) => {
        const dup = rng.int(1, n);
        const vals = Array.from({ length: n }, (_, i) => i + 1).filter((v) => v !== dup);
        const keep = rng.shuffle(vals).slice(0, n + 1 - extra);
        return [rng.shuffle([...keep, ...Array(extra).fill(dup)])];
      };
      return [mk(100000, 2), mk(1000, 50), mk(10, 3)];
    },
    reference: `class Solution:
    def findDuplicate(self, nums: List[int]) -> int:
        slow = fast = nums[0]
        while True:
            slow, fast = nums[slow], nums[nums[fast]]
            if slow == fast: break
        slow = nums[0]
        while slow != fast:
            slow, fast = nums[slow], nums[fast]
        return slow`,
    hints: ['Treat i -> nums[i] as a linked list. A repeated value means two arrows point at the same node.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: "Index i points to nums[i]; the duplicate is the entrance of the cycle, found with Floyd's algorithm. Binary search on the value range also works in O(n log n).",
  },
  {
    slug: 'happy-number',
    title: 'Happy Number',
    difficulty: 'Easy',
    tags: ['Math', 'Hash Maps', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/happy-number/',
    statement: 'Repeatedly replace `n` with the sum of the squares of its digits. If this reaches 1, `n` is happy; if it loops forever without reaching 1, it is not. Return whether `n` is happy.',
    constraints: ['1 <= n <= 2^31 - 1'],
    signature: { functionName: 'isHappy', params: [{ name: 'n', type: 'int' }], returnType: 'bool' },
    examples: [{ args: [19], output: true, explanation: '1+81=82, 64+4=68, 36+64=100, 1+0+0=1.' }, { args: [2], output: false }],
    edgeCases: [[1], [7], [2147483647]],
    generate: (rng) => Array.from({ length: 6 }, () => [rng.int(1, 2147483647)]),
    reference: `class Solution:
    def isHappy(self, n: int) -> bool:
        seen = set()
        while n != 1 and n not in seen:
            seen.add(n)
            n = sum(int(d) ** 2 for d in str(n))
        return n == 1`,
    hints: ['Either you reach 1 or you see a number again. Detect the repeat.'],
    complexity: { time: 'O(log n) per step', space: 'O(1) with slow/fast' },
    editorial: 'The sequence quickly drops below a few hundred, so it must eventually repeat; detect the cycle with a set or with slow/fast pointers.',
  },
  {
    slug: 'reverse-linked-list',
    title: 'Reverse Linked List',
    difficulty: 'Easy',
    tags: ['Linked Lists', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/reverse-linked-list/',
    statement: 'Reverse the list and return the new head. Try both an iterative and a recursive version.',
    constraints: ['0 <= number of nodes <= 5000', '-5000 <= Node.val <= 5000'],
    signature: { functionName: 'reverseList', params: [{ name: 'head', type: 'ListNode' }], returnType: 'ListNode' },
    examples: [{ args: [[1, 2, 3, 4, 5]], output: [5, 4, 3, 2, 1] }, { args: [[1, 2]], output: [2, 1] }, { args: [[]], output: [] }],
    edgeCases: [[[1]]],
    generate: (rng) => [[rng.array(5000, -5000, 5000)]],
    reference: `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        while head:
            head.next, prev, head = prev, head, head.next
        return prev`,
    hints: ['Walk the list and point each node back at the previous one.'],
    complexity: { time: 'O(n)', space: 'O(1) iterative' },
    editorial: 'Keep prev and cur; save cur.next, point cur.next at prev, advance both.',
  },
  {
    slug: 'reverse-nodes-in-k-group',
    title: 'Reverse Nodes in k-Group',
    difficulty: 'Hard',
    tags: ['Linked Lists', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/reverse-nodes-in-k-group/',
    statement: 'Reverse the nodes of the list `k` at a time. A final group with fewer than `k` nodes stays as it is. Change links, not values, using O(1) extra memory.',
    constraints: ['1 <= k <= n <= 5000', '0 <= Node.val <= 1000'],
    signature: { functionName: 'reverseKGroup', params: [{ name: 'head', type: 'ListNode' }, { name: 'k', type: 'int' }], returnType: 'ListNode' },
    examples: [{ args: [[1, 2, 3, 4, 5], 2], output: [2, 1, 4, 3, 5] }, { args: [[1, 2, 3, 4, 5], 3], output: [3, 2, 1, 4, 5] }],
    edgeCases: [[[1], 1], [[1, 2], 2], [[1, 2, 3], 1]],
    generate: (rng) => [[rng.array(5000, 0, 1000), 7], [rng.array(5000, 0, 1000), 5000], [rng.array(4999, 0, 1000), 100]],
    reference: `class Solution:
    def reverseKGroup(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        dummy = ListNode(0, head); group_prev = dummy
        while True:
            kth = group_prev
            for _ in range(k):
                kth = kth.next
                if not kth: return dummy.next
            group_next = kth.next
            prev, cur = group_next, group_prev.next
            while cur is not group_next:
                cur.next, prev, cur = prev, cur, cur.next
            first = group_prev.next
            group_prev.next = kth
            group_prev = first`,
    hints: ['First check that k nodes remain, then reverse exactly those k.', 'Keep a pointer to the node before the group so you can reconnect it.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Process group by group: find the k-th node, reverse the group in place so it points to the next group, then link the previous group to its new head.',
  },
  {
    slug: 'rotate-list',
    title: 'Rotate List',
    difficulty: 'Medium',
    tags: ['Linked Lists', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/rotate-list/',
    statement: 'Rotate the list to the right by `k` places: the last `k` nodes move to the front, in order.',
    constraints: ['0 <= number of nodes <= 500', '0 <= k <= 2 * 10^9'],
    signature: { functionName: 'rotateRight', params: [{ name: 'head', type: 'ListNode' }, { name: 'k', type: 'int' }], returnType: 'ListNode' },
    examples: [{ args: [[1, 2, 3, 4, 5], 2], output: [4, 5, 1, 2, 3] }, { args: [[0, 1, 2], 4], output: [2, 0, 1] }],
    edgeCases: [[[], 3], [[1], 99], [[1, 2], 2]],
    generate: (rng) => [[rng.array(500, -100, 100), 2000000000], [rng.array(500, -100, 100), 137]],
    reference: `class Solution:
    def rotateRight(self, head: Optional[ListNode], k: int) -> Optional[ListNode]:
        if not head: return None
        n, tail = 1, head
        while tail.next:
            tail = tail.next; n += 1
        k %= n
        if k == 0: return head
        new_tail = head
        for _ in range(n - k - 1):
            new_tail = new_tail.next
        new_head = new_tail.next
        new_tail.next = None
        tail.next = head
        return new_head`,
    hints: ['k can be huge; only k mod length matters.', 'Connect the tail to the head, then cut at the right place.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Measure the length, reduce k, make the list circular, and break it n - k nodes after the head.',
  },
  {
    slug: 'merge-intervals',
    title: 'Merge Intervals',
    difficulty: 'Medium',
    tags: ['Arrays', 'Intervals', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/merge-intervals/',
    statement: 'Merge all overlapping intervals (touching ones like [1,4] and [4,5] count as overlapping) and return the result sorted by start.',
    constraints: ['1 <= intervals.length <= 10^4', '0 <= start <= end <= 10^4'],
    signature: { functionName: 'merge', params: [{ name: 'intervals', type: 'int[][]' }], returnType: 'int[][]' },
    examples: [{ args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], output: [[1, 6], [8, 10], [15, 18]] }, { args: [[[1, 4], [4, 5]]], output: [[1, 5]] }],
    edgeCases: [[[[1, 4], [0, 4]]], [[[1, 4], [2, 3]]], [[[5, 5]]]],
    generate: (rng) => [[intervals(rng, 10000, 0, 10000, 3)], [intervals(rng, 10000, 0, 10000, 200)]],
    reference: `class Solution:
    def merge(self, intervals: List[List[int]]) -> List[List[int]]:
        out = []
        for s, e in sorted(intervals):
            if out and s <= out[-1][1]:
                out[-1][1] = max(out[-1][1], e)
            else:
                out.append([s, e])
        return out`,
    hints: ['Sort by start. Then each interval either extends the last merged one or starts a new one.'],
    complexity: { time: 'O(n log n)', space: 'O(n)' },
    editorial: 'Sort by start and sweep, extending the current interval while the next start is within it.',
  },
  {
    slug: 'insert-interval',
    title: 'Insert Interval',
    difficulty: 'Medium',
    tags: ['Arrays', 'Intervals'],
    leetcode: 'https://leetcode.com/problems/insert-interval/',
    statement: '`intervals` is sorted by start and has no overlaps. Insert `newInterval`, merging where needed, and return the sorted, non-overlapping result.',
    constraints: ['0 <= intervals.length <= 10^4', '0 <= start <= end <= 10^5'],
    signature: { functionName: 'insert', params: [{ name: 'intervals', type: 'int[][]' }, { name: 'newInterval', type: 'int[]' }], returnType: 'int[][]' },
    examples: [{ args: [[[1, 3], [6, 9]], [2, 5]], output: [[1, 5], [6, 9]] }, { args: [[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], output: [[1, 2], [3, 10], [12, 16]] }],
    edgeCases: [[[], [5, 7]], [[[1, 5]], [6, 8]], [[[1, 5]], [0, 0]]],
    generate: (rng) => {
      const pts = rng.distinct(20000, 0, 100000).sort((a, b) => a - b);
      const ivs = [];
      for (let i = 0; i < pts.length; i += 2) ivs.push([pts[i], pts[i + 1]]);
      return [[ivs, [40000, 60000]], [ivs, [100000, 100000]]];
    },
    reference: `class Solution:
    def insert(self, intervals: List[List[int]], newInterval: List[int]) -> List[List[int]]:
        s, e = newInterval; out = []; i = 0
        while i < len(intervals) and intervals[i][1] < s:
            out.append(intervals[i]); i += 1
        while i < len(intervals) and intervals[i][0] <= e:
            s, e = min(s, intervals[i][0]), max(e, intervals[i][1]); i += 1
        out.append([s, e])
        out.extend(intervals[i:])
        return out`,
    hints: ['Three phases: intervals fully before, intervals that overlap, intervals fully after.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Copy intervals ending before the new one, merge all that overlap into it, then copy the rest.',
  },
  {
    slug: 'non-overlapping-intervals',
    title: 'Non-overlapping Intervals',
    difficulty: 'Medium',
    tags: ['Arrays', 'Intervals', 'Greedy', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/non-overlapping-intervals/',
    statement: 'Return the fewest intervals you must remove so the rest do not overlap. Intervals that only touch, like [1,2] and [2,3], do not overlap.',
    constraints: ['1 <= intervals.length <= 10^5', '-5 * 10^4 <= start < end <= 5 * 10^4'],
    signature: { functionName: 'eraseOverlapIntervals', params: [{ name: 'intervals', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[1, 2], [2, 3], [3, 4], [1, 3]]], output: 1 }, { args: [[[1, 2], [1, 2], [1, 2]]], output: 2 }, { args: [[[1, 2], [2, 3]]], output: 0 }],
    edgeCases: [[[[0, 1]]]],
    generate: (rng) => [[intervals(rng, 100000, -50000, 50000, 50)]],
    reference: `class Solution:
    def eraseOverlapIntervals(self, intervals: List[List[int]]) -> int:
        end, kept = float('-inf'), 0
        for s, e in sorted(intervals, key=lambda x: x[1]):
            if s >= end:
                kept += 1; end = e
        return len(intervals) - kept`,
    hints: ['Keep as many intervals as possible. Which interval should you keep first?'],
    complexity: { time: 'O(n log n)', space: 'O(1) besides sorting' },
    editorial: 'Greedy by earliest end: it leaves the most room for the rest. Count kept intervals and subtract from n.',
  },
  {
    slug: 'minimum-number-of-arrows-to-burst-balloons',
    title: 'Minimum Number of Arrows to Burst Balloons',
    difficulty: 'Medium',
    tags: ['Arrays', 'Intervals', 'Greedy', 'Sorting'],
    leetcode: 'https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/',
    statement: 'Each balloon spans x-coordinates `[start, end]`. A vertical arrow shot at `x` bursts every balloon with start ≤ x ≤ end. Return the fewest arrows that burst all balloons.',
    constraints: ['1 <= points.length <= 10^5', '-2^31 <= start < end <= 2^31 - 1'],
    signature: { functionName: 'findMinArrowShots', params: [{ name: 'points', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[10, 16], [2, 8], [1, 6], [7, 12]]], output: 2 }, { args: [[[1, 2], [3, 4], [5, 6], [7, 8]]], output: 4 }, { args: [[[1, 2], [2, 3], [3, 4], [4, 5]]], output: 2 }],
    edgeCases: [[[[-2147483648, 2147483647]]]],
    generate: (rng) => [[intervals(rng, 100000, -1e9, 1e9, 1e5)], [intervals(rng, 1000, 0, 1000, 20)]],
    reference: `class Solution:
    def findMinArrowShots(self, points: List[List[int]]) -> int:
        arrows, end = 0, float('-inf')
        for s, e in sorted(points, key=lambda p: p[1]):
            if s > end:
                arrows += 1; end = e
        return arrows`,
    hints: ['Shoot each arrow as far right as possible while still hitting the balloon that ends first.'],
    complexity: { time: 'O(n log n)', space: 'O(1) besides sorting' },
    editorial: 'Sort by end; shoot at the end of the first unburst balloon, which also bursts every balloon starting at or before it. Beware of overflow when comparing with subtraction.',
  },
  {
    slug: 'interval-list-intersections',
    title: 'Interval List Intersections',
    difficulty: 'Medium',
    tags: ['Arrays', 'Intervals', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/interval-list-intersections/',
    statement: 'Each list is sorted and has no internal overlaps. Return every intersection between an interval of the first list and an interval of the second, in sorted order.',
    constraints: ['0 <= len1, len2 <= 1000', '0 <= start <= end <= 10^9'],
    signature: { functionName: 'intervalIntersection', params: [{ name: 'firstList', type: 'int[][]' }, { name: 'secondList', type: 'int[][]' }], returnType: 'int[][]' },
    examples: [{ args: [[[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]], output: [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]] }, { args: [[[1, 3], [5, 9]], []], output: [] }],
    generate: (rng) => {
      const list = () => {
        const pts = rng.distinct(2000, 0, 1e6).sort((a, b) => a - b);
        const out = [];
        for (let i = 0; i < pts.length; i += 2) out.push([pts[i], pts[i + 1]]);
        return out;
      };
      return [[list(), list()]];
    },
    reference: `class Solution:
    def intervalIntersection(self, firstList: List[List[int]], secondList: List[List[int]]) -> List[List[int]]:
        i = j = 0; out = []
        while i < len(firstList) and j < len(secondList):
            lo = max(firstList[i][0], secondList[j][0])
            hi = min(firstList[i][1], secondList[j][1])
            if lo <= hi: out.append([lo, hi])
            if firstList[i][1] < secondList[j][1]: i += 1
            else: j += 1
        return out`,
    hints: ['Two intervals overlap on [max(starts), min(ends)] when that range is valid.', 'Advance whichever interval ends first.'],
    complexity: { time: 'O(m + n)', space: 'O(1) besides the output' },
    editorial: 'Two pointers. Record the overlap if it exists, then discard the interval that ends earlier.',
  },
  {
    slug: 'car-pooling',
    title: 'Car Pooling',
    difficulty: 'Medium',
    tags: ['Arrays', 'Prefix Sum', 'Intervals', 'Heaps'],
    leetcode: 'https://leetcode.com/problems/car-pooling/',
    statement: 'A car drives east only and has `capacity` seats. `trips[i] = [numPassengers, from, to]` picks up passengers at `from` and drops them at `to`. Return `true` if every trip can be completed.',
    constraints: ['1 <= trips.length <= 1000', '1 <= numPassengers <= 100', '0 <= from < to <= 1000', '1 <= capacity <= 10^5'],
    signature: { functionName: 'carPooling', params: [{ name: 'trips', type: 'int[][]' }, { name: 'capacity', type: 'int' }], returnType: 'bool' },
    examples: [{ args: [[[2, 1, 5], [3, 3, 7]], 4], output: false }, { args: [[[2, 1, 5], [3, 3, 7]], 5], output: true }],
    edgeCases: [[[[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11]],
    generate: (rng) => {
      const trips = Array.from({ length: 1000 }, () => { const a = rng.int(0, 999); return [rng.int(1, 100), a, rng.int(a + 1, 1000)]; });
      return [[trips, 5000], [trips, 100000], [trips, 10000]];
    },
    reference: `class Solution:
    def carPooling(self, trips: List[List[int]], capacity: int) -> bool:
        diff = [0] * 1001
        for n, a, b in trips:
            diff[a] += n; diff[b] -= n
        load = 0
        for d in diff:
            load += d
            if load > capacity: return False
        return True`,
    hints: ['Record +passengers at each pickup and -passengers at each drop-off, then sweep left to right.'],
    complexity: { time: 'O(n + max location)', space: 'O(max location)' },
    editorial: 'Difference array over locations; the running sum is the load at each point.',
  },
  {
    slug: 'min-stack',
    title: 'Min Stack',
    difficulty: 'Medium',
    tags: ['Stacks', 'Design'],
    leetcode: 'https://leetcode.com/problems/min-stack/',
    statement: 'Design a stack `MinStack` with `push(val)`, `pop()`, `top()` and `getMin()` (the smallest value currently in the stack). Every operation must run in O(1). `pop`, `top` and `getMin` are only called on a non-empty stack.',
    constraints: ['-2^31 <= val <= 2^31 - 1', 'at most 3 * 10^4 calls'],
    signature: {
      kind: 'design',
      className: 'MinStack',
      constructorParams: [],
      methods: [
        { name: 'push', params: [{ name: 'val', type: 'int' }], returnType: 'void' },
        { name: 'pop', params: [], returnType: 'void' },
        { name: 'top', params: [], returnType: 'int' },
        { name: 'getMin', params: [], returnType: 'int' },
      ],
    },
    examples: [{ args: [['MinStack', 'push', 'push', 'push', 'getMin', 'pop', 'top', 'getMin'], [[], [-2], [0], [-3], [], [], [], []]], output: [null, null, null, null, -3, null, 0, -2] }],
    generate: (rng) => {
      const ops = ['MinStack']; const args = [[]]; let size = 0;
      for (let i = 0; i < 30000; i += 1) {
        const op = size === 0 ? 'push' : rng.pick(['push', 'push', 'pop', 'top', 'getMin']);
        ops.push(op);
        if (op === 'push') { args.push([rng.int(-2147483648, 2147483647)]); size += 1; } else { args.push([]); if (op === 'pop') size -= 1; }
      }
      return [[ops, args]];
    },
    reference: `class MinStack:
    def __init__(self):
        self.s = []
    def push(self, val: int) -> None:
        self.s.append((val, min(val, self.s[-1][1]) if self.s else val))
    def pop(self) -> None:
        self.s.pop()
    def top(self) -> int:
        return self.s[-1][0]
    def getMin(self) -> int:
        return self.s[-1][1]`,
    hints: ['Store, next to each value, the minimum of the stack at the moment it was pushed.'],
    complexity: { time: 'O(1) per operation', space: 'O(n)' },
    editorial: 'Each entry carries (value, min so far). Popping restores the previous minimum automatically.',
  },
  {
    slug: 'evaluate-reverse-polish-notation',
    title: 'Evaluate Reverse Polish Notation',
    difficulty: 'Medium',
    tags: ['Stacks', 'Math'],
    leetcode: 'https://leetcode.com/problems/evaluate-reverse-polish-notation/',
    statement: '`tokens` is an arithmetic expression in Reverse Polish (postfix) notation using `+`, `-`, `*` and `/`. Division truncates toward zero. Return the value. The expression is always valid and no division by zero occurs.',
    constraints: ['1 <= tokens.length <= 10^4', 'Every intermediate value fits in a 32-bit int.'],
    signature: { functionName: 'evalRPN', params: [{ name: 'tokens', type: 'string[]' }], returnType: 'int' },
    examples: [{ args: [['2', '1', '+', '3', '*']], output: 9 }, { args: [['4', '13', '5', '/', '+']], output: 6 }, { args: [['10', '6', '9', '3', '+', '-11', '*', '/', '*', '17', '+', '5', '+']], output: 22 }],
    edgeCases: [[['7']], [['-7', '2', '/']]],
    generate: (rng) => {
      // Build a random expression tree with small values so results stay small.
      const build = (depth) => {
        if (depth === 0 || rng.bool(0.3)) return [String(rng.int(-9, 9))];
        const op = rng.pick(['+', '-', '*', '/']);
        const right = op === '/' ? [String(rng.pick([1, 2, 3, -2, 7]))] : build(depth - 1);
        return [...build(depth - 1), ...right, op];
      };
      // Keep every intermediate value inside 32-bit range so Java/C++ answers are fair.
      const fits = (tokens) => {
        const st = [];
        for (const t of tokens) {
          if (['+', '-', '*', '/'].includes(t)) {
            const b = st.pop();
            const a = st.pop();
            const v = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b);
            if (Math.abs(v) > 2 ** 31 - 1) return false;
            st.push(v);
          } else st.push(Number(t));
        }
        return true;
      };
      const out = [];
      while (out.length < 4) {
        const e = build(8);
        if (fits(e)) out.push([e]);
      }
      return out;
    },
    reference: `class Solution:
    def evalRPN(self, tokens: List[str]) -> int:
        st = []
        for t in tokens:
            if t in '+-*/' and len(t) == 1:
                b, a = st.pop(), st.pop()
                if t == '+': st.append(a + b)
                elif t == '-': st.append(a - b)
                elif t == '*': st.append(a * b)
                else: st.append(int(a / b))
            else:
                st.append(int(t))
        return st[0]`,
    hints: ['Numbers go on a stack; an operator pops two numbers and pushes the result.', 'Careful: the first pop is the right operand.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Classic stack evaluation. Watch the operand order for - and /, and use truncation toward zero (Python needs int(a / b), not a // b).',
  },
  {
    slug: 'next-greater-element-i',
    title: 'Next Greater Element I',
    difficulty: 'Easy',
    tags: ['Arrays', 'Stacks', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/next-greater-element-i/',
    statement: '`nums1` is a subset of `nums2` and all values are distinct. For each `x` in `nums1`, find `x` in `nums2` and return the first value to its right that is larger than `x`, or -1 if there is none.',
    constraints: ['1 <= nums1.length <= nums2.length <= 1000', '0 <= values <= 10^4'],
    signature: { functionName: 'nextGreaterElement', params: [{ name: 'nums1', type: 'int[]' }, { name: 'nums2', type: 'int[]' }], returnType: 'int[]' },
    examples: [{ args: [[4, 1, 2], [1, 3, 4, 2]], output: [-1, 3, -1] }, { args: [[2, 4], [1, 2, 3, 4]], output: [3, -1] }],
    generate: (rng) => {
      const nums2 = rng.distinct(1000, 0, 10000);
      return [[rng.shuffle(nums2).slice(0, 500), nums2]];
    },
    reference: `class Solution:
    def nextGreaterElement(self, nums1: List[int], nums2: List[int]) -> List[int]:
        nxt, st = {}, []
        for x in nums2:
            while st and st[-1] < x:
                nxt[st.pop()] = x
            st.append(x)
        return [nxt.get(x, -1) for x in nums1]`,
    hints: ['Compute the next greater value for every element of nums2 once, with a stack.'],
    complexity: { time: 'O(n + m)', space: 'O(n)' },
    editorial: 'Monotonic decreasing stack over nums2: when x arrives, it is the answer for every smaller value on the stack.',
  },
  {
    slug: 'daily-temperatures',
    title: 'Daily Temperatures',
    difficulty: 'Medium',
    tags: ['Arrays', 'Stacks'],
    leetcode: 'https://leetcode.com/problems/daily-temperatures/',
    statement: 'For each day, return how many days you must wait for a warmer temperature, or 0 if none comes.',
    constraints: ['1 <= temperatures.length <= 10^5', '30 <= temperatures[i] <= 100'],
    signature: { functionName: 'dailyTemperatures', params: [{ name: 'temperatures', type: 'int[]' }], returnType: 'int[]' },
    examples: [{ args: [[73, 74, 75, 71, 69, 72, 76, 73]], output: [1, 1, 4, 2, 1, 1, 0, 0] }, { args: [[30, 40, 50, 60]], output: [1, 1, 1, 0] }, { args: [[30, 60, 90]], output: [1, 1, 0] }],
    edgeCases: [[[50]], [[90, 80, 70]]],
    generate: (rng) => [[rng.array(100000, 30, 100)], [Array.from({ length: 100000 }, (_, i) => 100 - (i % 71))]],
    reference: `class Solution:
    def dailyTemperatures(self, temperatures: List[int]) -> List[int]:
        out = [0] * len(temperatures); st = []
        for i, t in enumerate(temperatures):
            while st and temperatures[st[-1]] < t:
                j = st.pop(); out[j] = i - j
            st.append(i)
        return out`,
    hints: ['Keep a stack of days still waiting for a warmer day.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Monotonic stack of indices with decreasing temperatures; a warmer day resolves everything colder on top.',
  },
  {
    slug: 'largest-rectangle-in-histogram',
    title: 'Largest Rectangle in Histogram',
    difficulty: 'Hard',
    tags: ['Arrays', 'Stacks'],
    leetcode: 'https://leetcode.com/problems/largest-rectangle-in-histogram/',
    statement: 'Bars of width 1 have heights `heights[i]`. Return the area of the largest rectangle that fits entirely inside the histogram.',
    constraints: ['1 <= heights.length <= 10^5', '0 <= heights[i] <= 10^4'],
    signature: { functionName: 'largestRectangleArea', params: [{ name: 'heights', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[2, 1, 5, 6, 2, 3]], output: 10 }, { args: [[2, 4]], output: 4 }],
    edgeCases: [[[0]], [[5]], [[1, 1, 1, 1]]],
    generate: (rng) => [[rng.array(100000, 0, 10000)], [Array.from({ length: 100000 }, (_, i) => Math.floor(i / 10))]],
    reference: `class Solution:
    def largestRectangleArea(self, heights: List[int]) -> int:
        st, best = [], 0
        for i, h in enumerate(heights + [0]):
            start = i
            while st and st[-1][1] >= h:
                j, hh = st.pop()
                best = max(best, hh * (i - j))
                start = j
            st.append((start, h))
        return best`,
    hints: ['For each bar, the best rectangle of exactly its height extends to the first shorter bar on each side.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Monotonic increasing stack of (start index, height). When a shorter bar arrives, pop taller bars and compute their rectangles; the shorter bar inherits the leftmost start.',
  },
];
