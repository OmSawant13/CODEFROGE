/* Batch 8: the mixed "mock interview" problems. */
const { charGrid, intGrid, randomTree, randomEdges, LOWER } = require('../_lib');

module.exports = [
  {
    slug: 'longest-consecutive-sequence',
    title: 'Longest Consecutive Sequence',
    difficulty: 'Medium',
    tags: ['Arrays', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/longest-consecutive-sequence/',
    statement: 'Return the length of the longest run of consecutive integers (like 4, 5, 6, 7) that can be formed from the values in `nums`, in any order. Aim for O(n).',
    constraints: ['0 <= nums.length <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    signature: { functionName: 'longestConsecutive', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[100, 4, 200, 1, 3, 2]], output: 4 }, { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], output: 9 }],
    edgeCases: [[[]], [[5, 5, 5]]],
    generate: (rng) => [[rng.array(100000, -1e9, 1e9)], [rng.shuffle([...Array.from({ length: 50000 }, (_, i) => i), ...rng.array(50000, -1e9, 1e9)])]],
    reference: `class Solution:
    def longestConsecutive(self, nums: List[int]) -> int:
        s = set(nums); best = 0
        for x in s:
            if x - 1 not in s:
                y = x
                while y + 1 in s: y += 1
                best = max(best, y - x + 1)
        return best`,
    hints: ['Put everything in a set. Only start counting from numbers that have no predecessor.'],
    complexity: { time: 'O(n)', space: 'O(n)' },
    editorial: 'Each run is walked once, from its smallest element, so the total work is linear.',
  },
  {
    slug: 'spiral-matrix',
    title: 'Spiral Matrix',
    difficulty: 'Medium',
    tags: ['Matrix', 'Arrays'],
    leetcode: 'https://leetcode.com/problems/spiral-matrix/',
    statement: 'Return all elements of the matrix in clockwise spiral order, starting at the top-left.',
    constraints: ['1 <= m, n <= 10', '-100 <= matrix[i][j] <= 100'],
    signature: { functionName: 'spiralOrder', params: [{ name: 'matrix', type: 'int[][]' }], returnType: 'list<int>' },
    examples: [{ args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], output: [1, 2, 3, 6, 9, 8, 7, 4, 5] }, { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], output: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] }],
    edgeCases: [[[[1]]], [[[1], [2], [3]]], [[[1, 2, 3]]]],
    generate: (rng) => [[intGrid(rng, 10, 10, -100, 100)], [intGrid(rng, 7, 3, -100, 100)]],
    reference: `class Solution:
    def spiralOrder(self, matrix: List[List[int]]) -> List[int]:
        out = []
        while matrix:
            out += matrix.pop(0)
            matrix = [list(r) for r in zip(*matrix)][::-1]
        return out`,
    hints: ['Keep four boundaries (top, bottom, left, right) and shrink them after each side.'],
    complexity: { time: 'O(m·n)', space: 'O(1) besides the output' },
    editorial: 'Walk right, down, left, up while moving the boundaries inward; stop when they cross.',
  },
  {
    slug: 'set-matrix-zeroes',
    title: 'Set Matrix Zeroes',
    difficulty: 'Medium',
    tags: ['Matrix', 'Arrays', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/set-matrix-zeroes/',
    statement: 'If a cell is 0, set its entire row and column to 0. Do it **in place**. Can you use O(1) extra space?',
    constraints: ['1 <= m, n <= 200', '-2^31 <= matrix[i][j] <= 2^31 - 1'],
    signature: { functionName: 'setZeroes', params: [{ name: 'matrix', type: 'int[][]' }], returnType: 'void', outputParam: 'matrix' },
    examples: [{ args: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], output: [[1, 0, 1], [0, 0, 0], [1, 0, 1]] }, { args: [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], output: [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]] }],
    generate: (rng) => {
      const g = intGrid(rng, 200, 200, 1, 2147483647);
      for (let k = 0; k < 15; k += 1) g[rng.int(0, 199)][rng.int(0, 199)] = 0;
      return [[g], [intGrid(rng, 50, 50, 0, 50)]];
    },
    reference: `class Solution:
    def setZeroes(self, matrix: List[List[int]]) -> None:
        rows = {r for r, row in enumerate(matrix) for v in row if v == 0}
        cols = {c for row in matrix for c, v in enumerate(row) if v == 0}
        for r, row in enumerate(matrix):
            for c in range(len(row)):
                if r in rows or c in cols: row[c] = 0`,
    hints: ['Record which rows and columns contain a zero before changing anything.', 'For O(1) space, use the first row and first column as the markers.'],
    complexity: { time: 'O(m·n)', space: 'O(1) with in-matrix markers' },
    editorial: 'Mark rows/columns first, then zero them. The O(1) trick stores marks in row 0 and column 0 plus one flag for column 0 itself.',
  },
  {
    slug: 'rotate-image',
    title: 'Rotate Image',
    difficulty: 'Medium',
    tags: ['Matrix', 'Math'],
    leetcode: 'https://leetcode.com/problems/rotate-image/',
    statement: 'Rotate the `n × n` matrix 90 degrees clockwise **in place** (do not allocate another matrix).',
    constraints: ['1 <= n <= 20', '-1000 <= matrix[i][j] <= 1000'],
    signature: { functionName: 'rotate', params: [{ name: 'matrix', type: 'int[][]' }], returnType: 'void', outputParam: 'matrix' },
    examples: [{ args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], output: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] }, { args: [[[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]], output: [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]] }],
    edgeCases: [[[[1]]]],
    generate: (rng) => [[intGrid(rng, 20, 20, -1000, 1000)], [intGrid(rng, 7, 7, -1000, 1000)]],
    reference: `class Solution:
    def rotate(self, matrix: List[List[int]]) -> None:
        matrix.reverse()
        for i in range(len(matrix)):
            for j in range(i):
                matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]`,
    hints: ['A clockwise rotation = reverse the rows, then transpose.'],
    complexity: { time: 'O(n²)', space: 'O(1)' },
    editorial: 'Reverse row order and then swap across the main diagonal (or rotate four cells at a time, layer by layer).',
  },
  {
    slug: 'lru-cache',
    title: 'LRU Cache',
    difficulty: 'Medium',
    tags: ['Design', 'Hash Maps', 'Linked Lists'],
    leetcode: 'https://leetcode.com/problems/lru-cache/',
    statement: 'Design `LRUCache(capacity)` with `get(key)` (the value, or -1) and `put(key, value)` (insert or update). When a put would exceed capacity, first evict the **least recently used** key. Both operations must run in O(1) average time.',
    constraints: ['1 <= capacity <= 3000', '0 <= key <= 10^4', '0 <= value <= 10^5', 'at most 2 * 10^5 calls'],
    signature: {
      kind: 'design',
      className: 'LRUCache',
      constructorParams: [{ name: 'capacity', type: 'int' }],
      methods: [
        { name: 'get', params: [{ name: 'key', type: 'int' }], returnType: 'int' },
        { name: 'put', params: [{ name: 'key', type: 'int' }, { name: 'value', type: 'int' }], returnType: 'void' },
      ],
    },
    examples: [{ args: [['LRUCache', 'put', 'put', 'get', 'put', 'get', 'put', 'get', 'get', 'get'], [[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]], output: [null, null, null, 1, null, -1, null, -1, 3, 4] }],
    generate: (rng) => [[3000, 2000], [10, 100]].map(([cap, keys]) => {
      const ops = ['LRUCache']; const args = [[cap]];
      for (let i = 0; i < 100000; i += 1) {
        if (rng.bool()) { ops.push('get'); args.push([rng.int(0, keys)]); } else { ops.push('put'); args.push([rng.int(0, keys), rng.int(0, 100000)]); }
      }
      return [ops, args];
    }),
    reference: `class LRUCache:
    def __init__(self, capacity: int):
        self.cap = capacity; self.d = OrderedDict()
    def get(self, key: int) -> int:
        if key not in self.d: return -1
        self.d.move_to_end(key)
        return self.d[key]
    def put(self, key: int, value: int) -> None:
        self.d[key] = value; self.d.move_to_end(key)
        if len(self.d) > self.cap: self.d.popitem(last=False)`,
    hints: ['A hash map finds a key in O(1); a doubly linked list moves it to the "recent" end in O(1).'],
    complexity: { time: 'O(1) per operation', space: 'O(capacity)' },
    editorial: 'Hash map from key to a node in a doubly linked list ordered by recency. get moves the node to the front; put inserts at the front and evicts from the back. (Python’s OrderedDict is exactly this.)',
  },
  {
    slug: 'add-two-numbers',
    title: 'Add Two Numbers',
    difficulty: 'Medium',
    tags: ['Linked Lists', 'Math'],
    leetcode: 'https://leetcode.com/problems/add-two-numbers/',
    statement: 'Two non-negative numbers are stored as linked lists of digits in **reverse** order (ones digit first). Return their sum as a list in the same format. There are no leading zeros except the number 0 itself.',
    constraints: ['1 <= list length <= 100', '0 <= Node.val <= 9'],
    signature: { functionName: 'addTwoNumbers', params: [{ name: 'l1', type: 'ListNode' }, { name: 'l2', type: 'ListNode' }], returnType: 'ListNode' },
    examples: [{ args: [[2, 4, 3], [5, 6, 4]], output: [7, 0, 8], explanation: '342 + 465 = 807.' }, { args: [[0], [0]], output: [0] }, { args: [[9, 9, 9, 9, 9, 9, 9], [9, 9, 9, 9]], output: [8, 9, 9, 9, 0, 0, 0, 1] }],
    generate: (rng) => {
      const num = (n) => [...rng.array(n - 1, 0, 9), rng.int(1, 9)];
      return [[num(100), num(100)], [num(100), [1]], [Array(100).fill(9), [1]]];
    },
    reference: `class Solution:
    def addTwoNumbers(self, l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
        dummy = tail = ListNode(); carry = 0
        while l1 or l2 or carry:
            s = carry + (l1.val if l1 else 0) + (l2.val if l2 else 0)
            carry, d = divmod(s, 10)
            tail.next = ListNode(d); tail = tail.next
            l1 = l1.next if l1 else None; l2 = l2.next if l2 else None
        return dummy.next`,
    hints: ['Add digit by digit like on paper, carrying into the next node.'],
    complexity: { time: 'O(max(m, n))', space: 'O(max(m, n))' },
    editorial: 'Walk both lists together with a carry; keep going while either list or the carry remains.',
  },
  {
    slug: 'sort-list',
    title: 'Sort List',
    difficulty: 'Medium',
    tags: ['Linked Lists', 'Sorting', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/sort-list/',
    statement: 'Sort the linked list in ascending order and return it. Aim for O(n log n) time.',
    constraints: ['0 <= number of nodes <= 5 * 10^4', '-10^5 <= Node.val <= 10^5'],
    signature: { functionName: 'sortList', params: [{ name: 'head', type: 'ListNode' }], returnType: 'ListNode' },
    examples: [{ args: [[4, 2, 1, 3]], output: [1, 2, 3, 4] }, { args: [[-1, 5, 3, 4, 0]], output: [-1, 0, 3, 4, 5] }, { args: [[]], output: [] }],
    generate: (rng) => [[rng.array(50000, -1e5, 1e5)], [Array.from({ length: 50000 }, (_, i) => 50000 - i)]],
    reference: `class Solution:
    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        nodes = []
        while head: nodes.append(head); head = head.next
        nodes.sort(key=lambda n: n.val)
        for a, b in zip(nodes, nodes[1:]): a.next = b
        if nodes: nodes[-1].next = None
        return nodes[0] if nodes else None`,
    hints: ['Merge sort fits linked lists well: split at the middle, sort both halves, merge.'],
    complexity: { time: 'O(n log n)', space: 'O(log n) recursion (O(1) bottom-up)' },
    editorial: 'Top-down merge sort: find the middle with slow/fast pointers, cut, sort halves recursively, merge like Merge Two Sorted Lists.',
  },
  {
    slug: 'implement-queue-using-stacks',
    title: 'Implement Queue using Stacks',
    difficulty: 'Easy',
    tags: ['Stacks', 'Queues', 'Design'],
    leetcode: 'https://leetcode.com/problems/implement-queue-using-stacks/',
    statement: 'Implement a FIFO queue `MyQueue` with `push(x)`, `pop()`, `peek()` and `empty()` using only two stacks (push to top, pop/peek from top, size, is empty). `pop` and `peek` are only called on a non-empty queue. Aim for amortised O(1) per operation.',
    constraints: ['1 <= x <= 9', 'at most 100 calls'],
    signature: {
      kind: 'design',
      className: 'MyQueue',
      constructorParams: [],
      methods: [
        { name: 'push', params: [{ name: 'x', type: 'int' }], returnType: 'void' },
        { name: 'pop', params: [], returnType: 'int' },
        { name: 'peek', params: [], returnType: 'int' },
        { name: 'empty', params: [], returnType: 'bool' },
      ],
    },
    examples: [{ args: [['MyQueue', 'push', 'push', 'peek', 'pop', 'empty'], [[], [1], [2], [], [], []]], output: [null, null, null, 1, 1, false] }],
    generate: (rng) => {
      const ops = ['MyQueue']; const args = [[]]; let size = 0;
      for (let i = 0; i < 100; i += 1) {
        const op = size === 0 ? rng.pick(['push', 'empty']) : rng.pick(['push', 'pop', 'peek', 'empty']);
        ops.push(op);
        if (op === 'push') { args.push([rng.int(1, 9)]); size += 1; } else { args.push([]); if (op === 'pop') size -= 1; }
      }
      return [[ops, args]];
    },
    reference: `class MyQueue:
    def __init__(self):
        self.inbox, self.outbox = [], []
    def push(self, x: int) -> None:
        self.inbox.append(x)
    def _move(self):
        if not self.outbox:
            while self.inbox: self.outbox.append(self.inbox.pop())
    def pop(self) -> int:
        self._move(); return self.outbox.pop()
    def peek(self) -> int:
        self._move(); return self.outbox[-1]
    def empty(self) -> bool:
        return not self.inbox and not self.outbox`,
    hints: ['Push onto one stack. When you need the front, pour everything into a second stack, which reverses the order.'],
    complexity: { time: 'amortised O(1)', space: 'O(n)' },
    editorial: 'Two stacks: inbox for pushes, outbox for pops. Refill the outbox only when it is empty, so every element moves at most once.',
  },
  {
    slug: 'binary-tree-right-side-view',
    title: 'Binary Tree Right Side View',
    difficulty: 'Medium',
    tags: ['Trees', 'Queues'],
    leetcode: 'https://leetcode.com/problems/binary-tree-right-side-view/',
    statement: 'Imagine standing to the right of the tree. Return the values you can see, from top to bottom (the rightmost node of each level).',
    constraints: ['0 <= number of nodes <= 100', '-100 <= Node.val <= 100'],
    signature: { functionName: 'rightSideView', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'list<int>' },
    examples: [{ args: [[1, 2, 3, null, 5, null, 4]], output: [1, 3, 4] }, { args: [[1, 2, 3, 4, null, null, null, 5]], output: [1, 3, 4, 5] }, { args: [[]], output: [] }],
    generate: (rng) => [[randomTree(rng, 100, -100, 100)], [randomTree(rng, 40, -100, 100)]],
    reference: `class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> List[int]:
        out, q = [], deque([root] if root else [])
        while q:
            out.append(q[-1].val)
            for _ in range(len(q)):
                n = q.popleft()
                if n.left: q.append(n.left)
                if n.right: q.append(n.right)
        return out`,
    hints: ['Level-order traversal; keep the last node of each level.'],
    complexity: { time: 'O(n)', space: 'O(width)' },
    editorial: 'BFS by levels recording the last value, or DFS visiting right children first and recording the first node seen at each depth.',
  },
  {
    slug: 'clone-graph',
    title: 'Clone Graph',
    difficulty: 'Medium',
    tags: ['Graphs', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/clone-graph/',
    statement: 'Return a **deep copy** of the connected undirected graph containing `node`: brand-new nodes with the same values and the same connections. Returning any original node is wrong.\n\nIn the examples the graph is written as an adjacency list: entry `i` lists the neighbours of the node with value `i + 1`. You receive the node with value 1.',
    constraints: ['0 <= number of nodes <= 100', '1 <= Node.val <= 100, all unique', 'no repeated edges or self loops; the graph is connected'],
    signature: { functionName: 'cloneGraph', params: [{ name: 'node', type: 'GraphNode' }], returnType: 'GraphNode' },
    examples: [{ args: [[[2, 4], [1, 3], [2, 4], [1, 3]]], output: [[2, 4], [1, 3], [2, 4], [1, 3]] }, { args: [[[]]], output: [[]] }, { args: [[]], output: [] }],
    generate: (rng) => {
      const n = 100;
      const edges = [...Array.from({ length: n - 1 }, (_, i) => [i, rng.int(i + 1, n - 1)]), ...randomEdges(rng, n, 200)];
      const adj = Array.from({ length: n }, () => new Set());
      for (const [a, b] of edges) { adj[a].add(b + 1); adj[b].add(a + 1); }
      return [[adj.map((s) => [...s])]];
    },
    reference: `class Solution:
    def cloneGraph(self, node: Optional['Node']) -> Optional['Node']:
        if not node: return None
        copies = {node: Node(node.val)}; st = [node]
        while st:
            u = st.pop()
            for v in u.neighbors:
                if v not in copies:
                    copies[v] = Node(v.val); st.append(v)
                copies[u].neighbors.append(copies[v])
        return copies[node]`,
    hints: ['Map each original node to its copy so you never create the same copy twice.'],
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    editorial: 'DFS/BFS with a hash map original → copy; connect copies as you traverse edges.',
  },
  {
    slug: 'binary-tree-maximum-path-sum',
    title: 'Binary Tree Maximum Path Sum',
    difficulty: 'Hard',
    tags: ['Trees', 'Dynamic Programming', 'Recursion'],
    leetcode: 'https://leetcode.com/problems/binary-tree-maximum-path-sum/',
    statement: 'A path is a sequence of nodes connected by edges, each node used at most once; it need not pass through the root. Return the largest sum of node values over all non-empty paths.',
    constraints: ['1 <= number of nodes <= 3 * 10^4', '-1000 <= Node.val <= 1000'],
    signature: { functionName: 'maxPathSum', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'int' },
    examples: [{ args: [[1, 2, 3]], output: 6 }, { args: [[-10, 9, 20, null, null, 15, 7]], output: 42 }],
    edgeCases: [[[-3]], [[2, -1]]],
    generate: (rng) => [[randomTree(rng, 30000, -1000, 1000)], [randomTree(rng, 1000, -1000, -1)]],
    reference: `class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        best = -inf; gain = {None: 0}; st = [(root, False)]
        while st:
            n, done = st.pop()
            if not n: continue
            if done:
                l, r = max(gain[n.left], 0), max(gain[n.right], 0)
                best = max(best, n.val + l + r)
                gain[n] = n.val + max(l, r)
            else:
                st += [(n, True), (n.left, False), (n.right, False)]
        return best`,
    hints: ['For each node, compute the best downward path starting there; ignore negative branches.', 'The best path that peaks at a node uses both of its best downward branches.'],
    complexity: { time: 'O(n)', space: 'O(h)' },
    editorial: 'Post-order DFS returning max(0, best downward gain) per child, updating a global best with val + left + right.',
  },
  {
    slug: 'word-search-ii',
    title: 'Word Search II',
    difficulty: 'Hard',
    tags: ['Matrix', 'Backtracking', 'Strings', 'Hash Maps'],
    leetcode: 'https://leetcode.com/problems/word-search-ii/',
    statement: 'Return every word from `words` that can be traced on the board through horizontally or vertically adjacent cells, using each cell at most once per word. Any order is accepted.',
    constraints: ['1 <= m, n <= 12', '1 <= words.length <= 3 * 10^4', '1 <= words[i].length <= 10', 'words are distinct lowercase strings'],
    signature: { functionName: 'findWords', params: [{ name: 'board', type: 'char[][]' }, { name: 'words', type: 'string[]' }], returnType: 'list<string>', compareMode: 'unordered' },
    examples: [
      { args: [[['o', 'a', 'a', 'n'], ['e', 't', 'a', 'e'], ['i', 'h', 'k', 'r'], ['i', 'f', 'l', 'v']], ['oath', 'pea', 'eat', 'rain']], output: ['eat', 'oath'] },
      { args: [[['a', 'b'], ['c', 'd']], ['abcb']], output: [] },
    ],
    generate: (rng) => {
      const board = charGrid(rng, 12, 12, 'abcde'.split(''), [1, 1, 1, 1, 1]);
      const words = [...new Set(Array.from({ length: 5000 }, () => rng.string(rng.int(1, 10), 'abcde')))];
      return [[board, words], [charGrid(rng, 12, 12, LOWER.split(''), Array(26).fill(1)), [...new Set(Array.from({ length: 3000 }, () => rng.string(rng.int(3, 6), LOWER)))]]];
    },
    reference: `class Solution:
    def findWords(self, board: List[List[str]], words: List[str]) -> List[str]:
        trie = {}
        for w in words:
            node = trie
            for ch in w: node = node.setdefault(ch, {})
            node['$'] = w
        R, C = len(board), len(board[0]); found = []
        def go(r, c, parent):
            ch = board[r][c]; node = parent[ch]
            if '$' in node: found.append(node.pop('$'))
            board[r][c] = '#'
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < R and 0 <= nc < C and board[nr][nc] in node: go(nr, nc, node)
            board[r][c] = ch
            if not node: parent.pop(ch)
        for r in range(R):
            for c in range(C):
                if board[r][c] in trie: go(r, c, trie)
        return found`,
    hints: ['Running Word Search once per word is too slow. Search for all words at once with a trie.', 'Prune trie branches once their words are found.'],
    complexity: { time: 'O(m·n·4·3^(L-1)) worst case, much less with pruning', space: 'O(total word length)' },
    editorial: 'Build a trie of the words and DFS from every cell, walking the trie alongside the board. Remove found words and empty branches to avoid repeated work.',
  },
  {
    slug: 'jump-game-ii',
    title: 'Jump Game II',
    difficulty: 'Medium',
    tags: ['Arrays', 'Greedy', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/jump-game-ii/',
    statement: 'From index 0, `nums[i]` is the farthest you may jump forward from index `i`. Return the minimum number of jumps to reach the last index; reaching it is always possible.',
    constraints: ['1 <= nums.length <= 10^4', '0 <= nums[i] <= 1000'],
    signature: { functionName: 'jump', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[2, 3, 1, 1, 4]], output: 2 }, { args: [[2, 3, 0, 1, 4]], output: 2 }],
    edgeCases: [[[0]], [[1, 1, 1, 1]]],
    generate: (rng) => [[rng.array(10000, 1, 5)], [rng.array(10000, 1, 1000)]],
    reference: `class Solution:
    def jump(self, nums: List[int]) -> int:
        jumps = end = far = 0
        for i in range(len(nums) - 1):
            far = max(far, i + nums[i])
            if i == end: jumps += 1; end = far
        return jumps`,
    hints: ['Think in BFS levels: all indices reachable with j jumps form a contiguous range.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Greedy BFS: scan the current range, track the farthest reach, and count a jump each time you finish a range.',
  },
  {
    slug: 'decode-ways',
    title: 'Decode Ways',
    difficulty: 'Medium',
    tags: ['Strings', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/decode-ways/',
    statement: 'Letters were encoded as numbers: A = 1, B = 2, …, Z = 26, and concatenated. Count how many different letter strings the digit string `s` could have come from. A part may not have a leading zero ("06" is invalid).',
    constraints: ['1 <= s.length <= 100', 's contains digits only', 'the answer fits in a 32-bit int'],
    signature: { functionName: 'numDecodings', params: [{ name: 's', type: 'string' }], returnType: 'int' },
    examples: [{ args: ['12'], output: 2 }, { args: ['226'], output: 3 }, { args: ['06'], output: 0 }],
    edgeCases: [['0'], ['10'], ['27'], ['100'], ['2101']],
    // Strings of 1s/2s/3s grow like Fibonacci, so keep them at 40 digits to stay inside 32 bits.
    generate: (rng) => [[rng.string(40, '12')], [rng.string(100, '0123456789')], [rng.string(40, '123')]],
    reference: `class Solution:
    def numDecodings(self, s: str) -> int:
        a, b = 1, (1 if s[0] != '0' else 0)
        for i in range(1, len(s)):
            c = 0
            if s[i] != '0': c += b
            if 10 <= int(s[i - 1:i + 1]) <= 26: c += a
            a, b = b, c
        return b`,
    hints: ['ways(i) = ways(i-1) if the last digit is valid + ways(i-2) if the last two digits form 10..26.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'Fibonacci-like DP with validity checks for one- and two-digit pieces.',
  },
  {
    slug: 'partition-labels',
    title: 'Partition Labels',
    difficulty: 'Medium',
    tags: ['Strings', 'Greedy', 'Hash Maps', 'Two Pointers'],
    leetcode: 'https://leetcode.com/problems/partition-labels/',
    statement: 'Split `s` into as many pieces as possible so that each letter appears in at most one piece. Return the sizes of the pieces, left to right.',
    constraints: ['1 <= s.length <= 500', 'lowercase English letters'],
    signature: { functionName: 'partitionLabels', params: [{ name: 's', type: 'string' }], returnType: 'list<int>' },
    examples: [{ args: ['ababcbacadefegdehijhklij'], output: [9, 7, 8] }, { args: ['eccbbbbdec'], output: [10] }],
    edgeCases: [['a'], ['abc']],
    generate: (rng) => [[rng.string(500, LOWER)], [Array.from({ length: 20 }, (_, i) => rng.string(25, LOWER.slice(i, i + 3))).join('')]],
    reference: `class Solution:
    def partitionLabels(self, s: str) -> List[int]:
        last = {c: i for i, c in enumerate(s)}
        out = []; start = end = 0
        for i, c in enumerate(s):
            end = max(end, last[c])
            if i == end: out.append(end - start + 1); start = i + 1
        return out`,
    hints: ['A piece starting at i must extend at least to the last occurrence of every letter inside it.'],
    complexity: { time: 'O(n)', space: 'O(26)' },
    editorial: 'Record each letter’s last index; extend the current piece to the max last index seen and cut when you reach it.',
  },
  {
    slug: 'single-number-ii',
    title: 'Single Number II',
    difficulty: 'Medium',
    tags: ['Arrays', 'Bit Manipulation'],
    leetcode: 'https://leetcode.com/problems/single-number-ii/',
    statement: 'Every value appears exactly three times except one, which appears once. Return it in O(n) time and O(1) extra space.',
    constraints: ['1 <= nums.length <= 3 * 10^4', '-2^31 <= nums[i] <= 2^31 - 1'],
    signature: { functionName: 'singleNumber', params: [{ name: 'nums', type: 'int[]' }], returnType: 'int' },
    examples: [{ args: [[2, 2, 3, 2]], output: 3 }, { args: [[0, 1, 0, 1, 0, 1, 99]], output: 99 }],
    edgeCases: [[[-2, -2, 1, 1, 4, 1, 4, 4, -4, -2]]],
    generate: (rng) => { const v = rng.distinct(10000, -2147483648, 2147483647); return [[rng.shuffle([...v.slice(1), ...v.slice(1), ...v.slice(1), v[0]])]]; },
    reference: `class Solution:
    def singleNumber(self, nums: List[int]) -> int:
        ones = twos = 0
        for x in nums:
            ones = (ones ^ x) & ~twos
            twos = (twos ^ x) & ~ones
        return ones`,
    hints: ['Count each bit position modulo 3.'],
    complexity: { time: 'O(n)', space: 'O(1)' },
    editorial: 'For each of the 32 bits, sum the bits mod 3 (careful with the sign bit in Python), or use the ones/twos bitmask state machine.',
  },
];
