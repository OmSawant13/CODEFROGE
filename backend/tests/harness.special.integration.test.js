/**
 * Harness features beyond plain functions, in REAL Docker, in every language:
 * design classes, linked-list cycles and shared tails, tree node references,
 * the isBadVersion API, and graph cloning.   npm run test:sandbox
 */
const { judge } = require('../src/judge');

const run = process.env.SANDBOX_IT === '1' ? describe : describe.skip;
jest.setTimeout(300000);

const go = (language, sourceCode, signature, testCases) =>
  judge({ language, sourceCode, signature, testCases, timeLimitSec: 2, memoryLimitKb: 256000 });

const PROBLEMS = [
  {
    name: 'design class (MinStack)',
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
    tests: [
      {
        input: '["MinStack","push","push","push","getMin","pop","top","getMin"]\n[[],[-2],[0],[-3],[],[],[],[]]',
        expectedOutput: '[null,null,null,null,-3,null,0,-2]',
      },
    ],
    code: {
      python: `class MinStack:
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
      javascript: `var MinStack = function() { this.s = []; };
MinStack.prototype.push = function(val) { const m = this.s.length ? Math.min(val, this.s[this.s.length - 1][1]) : val; this.s.push([val, m]); };
MinStack.prototype.pop = function() { this.s.pop(); };
MinStack.prototype.top = function() { return this.s[this.s.length - 1][0]; };
MinStack.prototype.getMin = function() { return this.s[this.s.length - 1][1]; };`,
      java: `class MinStack {
    private final Deque<int[]> s = new ArrayDeque<>();
    public MinStack() {}
    public void push(int val) { s.push(new int[]{val, s.isEmpty() ? val : Math.min(val, s.peek()[1])}); }
    public void pop() { s.pop(); }
    public int top() { return s.peek()[0]; }
    public int getMin() { return s.peek()[1]; }
}`,
      cpp17: `class MinStack {
    vector<pair<int,int>> s;
public:
    MinStack() {}
    void push(int val) { s.push_back({val, s.empty() ? val : min(val, s.back().second)}); }
    void pop() { s.pop_back(); }
    int top() { return s.back().first; }
    int getMin() { return s.back().second; }
};`,
    },
  },
  {
    name: 'linked list with a cycle (hasCycle)',
    signature: {
      functionName: 'hasCycle',
      params: [
        { name: 'head', type: 'ListNode', cycle: 'pos' },
        { name: 'pos', type: 'int', hidden: true },
      ],
      returnType: 'bool',
    },
    tests: [
      { input: '[3,2,0,-4]\n1', expectedOutput: 'true' },
      { input: '[1]\n-1', expectedOutput: 'false' },
      { input: '[]\n-1', expectedOutput: 'false' },
    ],
    code: {
      python: `class Solution:
    def hasCycle(self, head: Optional[ListNode]) -> bool:
        slow = fast = head
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
            if slow is fast: return True
        return False`,
      javascript: `var hasCycle = function(head) {
  let s = head, f = head;
  while (f && f.next) { s = s.next; f = f.next.next; if (s === f) return true; }
  return false;
};`,
      java: `public class Solution {
    public boolean hasCycle(ListNode head) {
        ListNode s = head, f = head;
        while (f != null && f.next != null) { s = s.next; f = f.next.next; if (s == f) return true; }
        return false;
    }
}`,
      cpp17: `class Solution {
public:
    bool hasCycle(ListNode *head) {
        ListNode *s = head, *f = head;
        while (f && f->next) { s = s->next; f = f->next->next; if (s == f) return true; }
        return false;
    }
};`,
    },
  },
  {
    name: 'returned node judged by index (detectCycle)',
    signature: {
      functionName: 'detectCycle',
      params: [
        { name: 'head', type: 'ListNode', cycle: 'pos' },
        { name: 'pos', type: 'int', hidden: true },
      ],
      returnType: 'ListNode',
      returnAs: 'index',
      indexIn: 'head',
    },
    tests: [
      { input: '[3,2,0,-4]\n1', expectedOutput: '1' },
      { input: '[1,2]\n0', expectedOutput: '0' },
      { input: '[1]\n-1', expectedOutput: '-1' },
    ],
    code: {
      python: `class Solution:
    def detectCycle(self, head):
        seen = set()
        while head:
            if head in seen: return head
            seen.add(head); head = head.next
        return None`,
      javascript: `var detectCycle = function(head) {
  const seen = new Set();
  while (head) { if (seen.has(head)) return head; seen.add(head); head = head.next; }
  return null;
};`,
      java: `public class Solution {
    public ListNode detectCycle(ListNode head) {
        Set<ListNode> seen = new HashSet<>();
        while (head != null) { if (!seen.add(head)) return head; head = head.next; }
        return null;
    }
}`,
      cpp17: `class Solution {
public:
    ListNode *detectCycle(ListNode *head) {
        unordered_set<ListNode*> seen;
        while (head) { if (!seen.insert(head).second) return head; head = head->next; }
        return nullptr;
    }
};`,
    },
  },
  {
    name: 'two lists sharing a tail (getIntersectionNode)',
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
    tests: [
      { input: '8\n[4,1,8,4,5]\n[5,6,1,8,4,5]\n2\n3', expectedOutput: '8' },
      { input: '0\n[2,6,4]\n[1,5]\n3\n2', expectedOutput: 'null' },
    ],
    code: {
      python: `class Solution:
    def getIntersectionNode(self, headA: ListNode, headB: ListNode) -> Optional[ListNode]:
        a, b = headA, headB
        while a is not b:
            a = a.next if a else headB
            b = b.next if b else headA
        return a`,
      javascript: `var getIntersectionNode = function(headA, headB) {
  let a = headA, b = headB;
  while (a !== b) { a = a ? a.next : headB; b = b ? b.next : headA; }
  return a;
};`,
      java: `public class Solution {
    public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
        ListNode a = headA, b = headB;
        while (a != b) { a = a == null ? headB : a.next; b = b == null ? headA : b.next; }
        return a;
    }
}`,
      cpp17: `class Solution {
public:
    ListNode *getIntersectionNode(ListNode *headA, ListNode *headB) {
        ListNode *a = headA, *b = headB;
        while (a != b) { a = a ? a->next : headB; b = b ? b->next : headA; }
        return a;
    }
};`,
    },
  },
  {
    name: 'tree node references (lowestCommonAncestor)',
    signature: {
      functionName: 'lowestCommonAncestor',
      params: [
        { name: 'root', type: 'TreeNode' },
        { name: 'p', type: 'TreeNodeRef', in: 'root' },
        { name: 'q', type: 'TreeNodeRef', in: 'root' },
      ],
      returnType: 'TreeNode',
      returnAs: 'val',
    },
    tests: [
      { input: '[3,5,1,6,2,0,8,null,null,7,4]\n5\n1', expectedOutput: '3' },
      { input: '[3,5,1,6,2,0,8,null,null,7,4]\n5\n4', expectedOutput: '5' },
    ],
    code: {
      python: `class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        if root in (None, p, q): return root
        l, r = self.lowestCommonAncestor(root.left, p, q), self.lowestCommonAncestor(root.right, p, q)
        return root if l and r else l or r`,
      javascript: `var lowestCommonAncestor = function(root, p, q) {
  if (!root || root === p || root === q) return root;
  const l = lowestCommonAncestor(root.left, p, q), r = lowestCommonAncestor(root.right, p, q);
  return l && r ? root : l || r;
};`,
      java: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode l = lowestCommonAncestor(root.left, p, q), r = lowestCommonAncestor(root.right, p, q);
        return l != null && r != null ? root : l != null ? l : r;
    }
}`,
      cpp17: `class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        if (!root || root == p || root == q) return root;
        TreeNode *l = lowestCommonAncestor(root->left, p, q), *r = lowestCommonAncestor(root->right, p, q);
        return l && r ? root : l ? l : r;
    }
};`,
    },
  },
  {
    name: 'judge-provided API (firstBadVersion)',
    signature: {
      functionName: 'firstBadVersion',
      params: [
        { name: 'n', type: 'int' },
        { name: 'bad', type: 'int', hidden: true },
      ],
      returnType: 'int',
      api: 'isBadVersion',
      apiParam: 'bad',
    },
    tests: [
      { input: '5\n4', expectedOutput: '4' },
      { input: '2126753390\n1702766719', expectedOutput: '1702766719' },
    ],
    code: {
      python: `class Solution:
    def firstBadVersion(self, n: int) -> int:
        lo, hi = 1, n
        while lo < hi:
            mid = (lo + hi) // 2
            if isBadVersion(mid): hi = mid
            else: lo = mid + 1
        return lo`,
      javascript: `var solution = function(isBadVersion) {
  return function(n) {
    let lo = 1, hi = n;
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (isBadVersion(mid)) hi = mid; else lo = mid + 1; }
    return lo;
  };
};`,
      java: `public class Solution extends VersionControl {
    public int firstBadVersion(int n) {
        int lo = 1, hi = n;
        while (lo < hi) { int mid = lo + (hi - lo) / 2; if (isBadVersion(mid)) hi = mid; else lo = mid + 1; }
        return lo;
    }
}`,
      cpp17: `class Solution {
public:
    int firstBadVersion(int n) {
        int lo = 1, hi = n;
        while (lo < hi) { int mid = lo + (hi - lo) / 2; if (isBadVersion(mid)) hi = mid; else lo = mid + 1; }
        return lo;
    }
};`,
    },
  },
  {
    name: 'graph copy (cloneGraph)',
    signature: { functionName: 'cloneGraph', params: [{ name: 'node', type: 'GraphNode' }], returnType: 'GraphNode' },
    tests: [
      { input: '[[2,4],[1,3],[2,4],[1,3]]', expectedOutput: '[[2,4],[1,3],[2,4],[1,3]]' },
      { input: '[]', expectedOutput: '[]' },
    ],
    code: {
      python: `class Solution:
    def cloneGraph(self, node: Optional['Node']) -> Optional['Node']:
        if not node: return None
        copies = {}
        def dfs(n):
            if n in copies: return copies[n]
            c = Node(n.val); copies[n] = c
            c.neighbors = [dfs(m) for m in n.neighbors]
            return c
        return dfs(node)`,
      javascript: `var cloneGraph = function(node) {
  const copies = new Map();
  const dfs = (n) => { if (!n) return null; if (copies.has(n)) return copies.get(n); const c = new _Node(n.val); copies.set(n, c); c.neighbors = n.neighbors.map(dfs); return c; };
  return dfs(node);
};`,
      java: `class Solution {
    private final Map<Node, Node> copies = new HashMap<>();
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (copies.containsKey(node)) return copies.get(node);
        Node c = new Node(node.val); copies.put(node, c);
        for (Node m : node.neighbors) c.neighbors.add(cloneGraph(m));
        return c;
    }
}`,
      cpp17: `class Solution {
    unordered_map<Node*, Node*> copies;
public:
    Node* cloneGraph(Node* node) {
        if (!node) return nullptr;
        if (copies.count(node)) return copies[node];
        Node* c = new Node(node->val); copies[node] = c;
        for (Node* m : node->neighbors) c->neighbors.push_back(cloneGraph(m));
        return c;
    }
};`,
    },
  },
];

run('harness special features (real Docker)', () => {
  for (const p of PROBLEMS) {
    describe(p.name, () => {
      it.each(Object.keys(p.code))('%s', async (language) => {
        const r = await go(language, p.code[language], p.signature, p.tests);
        if (r.verdict !== 'Accepted') {
          throw new Error(`${r.verdict}\n${r.compileOutput || ''}\n${JSON.stringify(r.cases, null, 1).slice(0, 1500)}`);
        }
        expect(r.passed).toBe(p.tests.length);
      });
    });
  }

  it('rejects returning the original graph instead of a copy', async () => {
    const sig = PROBLEMS.find((p) => p.name.startsWith('graph copy')).signature;
    const r = await go('python', 'class Solution:\n    def cloneGraph(self, node):\n        return node', sig, [
      { input: '[[2],[1]]', expectedOutput: '[[2],[1]]' },
    ]);
    expect(r.verdict).toBe('Wrong Answer');
    expect(r.cases[0].output).toContain('original nodes');
  });
});
