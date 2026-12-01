/**
 * Remaining parameter/return shapes used by the problem set, in REAL Docker, in every language:
 * arrays of linked lists, char[], List<String> params/returns, design constructors with arrays,
 * and design methods returning booleans.   npm run test:sandbox
 */
const fs = require('fs');
const path = require('path');
const { judge } = require('../src/judge');

const run = process.env.SANDBOX_IT === '1' ? describe : describe.skip;
jest.setTimeout(300000);

// Use the real signatures from the problem set so the test covers what users will see.
const SET = path.join(__dirname, '../problems/set');
const bySlug = {};
for (const f of fs.readdirSync(SET).filter((x) => x.endsWith('.js'))) {
  const mod = require(path.join(SET, f));
  for (const p of Array.isArray(mod) ? mod : [mod]) bySlug[p.slug] = p;
}

const CASES = {
  'merge-k-sorted-lists': {
    tests: [{ input: '[[1,4,5],[1,3,4],[2,6]]', expectedOutput: '[1,1,2,3,4,4,5,6]' }, { input: '[]', expectedOutput: '[]' }],
    code: {
      python: `class Solution:
    def mergeKLists(self, lists):
        vals = []
        for l in lists:
            while l: vals.append(l.val); l = l.next
        head = cur = ListNode()
        for v in sorted(vals): cur.next = ListNode(v); cur = cur.next
        return head.next`,
      javascript: `var mergeKLists = function(lists) {
  const vals = []; for (let l of lists) while (l) { vals.push(l.val); l = l.next; }
  vals.sort((a, b) => a - b); const head = new ListNode(); let cur = head;
  for (const v of vals) { cur.next = new ListNode(v); cur = cur.next; }
  return head.next;
};`,
      java: `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> a.val - b.val);
        for (ListNode l : lists) if (l != null) pq.add(l);
        ListNode head = new ListNode(), cur = head;
        while (!pq.isEmpty()) { ListNode n = pq.poll(); cur.next = n; cur = n; if (n.next != null) pq.add(n.next); }
        return head.next;
    }
}`,
      cpp17: `class Solution {
public:
    ListNode* mergeKLists(vector<ListNode*>& lists) {
        auto cmp = [](ListNode* a, ListNode* b) { return a->val > b->val; };
        priority_queue<ListNode*, vector<ListNode*>, decltype(cmp)> pq(cmp);
        for (auto l : lists) if (l) pq.push(l);
        ListNode head, *cur = &head;
        while (!pq.empty()) { auto n = pq.top(); pq.pop(); cur->next = n; cur = n; if (n->next) pq.push(n->next); }
        return head.next;
    }
};`,
    },
  },
  'task-scheduler': {
    tests: [{ input: '["A","A","A","B","B","B"]\n2', expectedOutput: '8' }],
    code: {
      python: `class Solution:
    def leastInterval(self, tasks, n):
        c = Counter(tasks).values(); m = max(c)
        return max(len(tasks), (m - 1) * (n + 1) + sum(1 for x in c if x == m))`,
      javascript: `var leastInterval = function(tasks, n) {
  const c = {}; for (const t of tasks) c[t] = (c[t] || 0) + 1;
  const v = Object.values(c), m = Math.max(...v);
  return Math.max(tasks.length, (m - 1) * (n + 1) + v.filter((x) => x === m).length);
};`,
      java: `class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] c = new int[26]; for (char t : tasks) c[t - 'A']++;
        int m = 0, ties = 0; for (int x : c) m = Math.max(m, x); for (int x : c) if (x == m) ties++;
        return Math.max(tasks.length, (m - 1) * (n + 1) + ties);
    }
}`,
      cpp17: `class Solution {
public:
    int leastInterval(vector<char>& tasks, int n) {
        int c[26] = {}; for (char t : tasks) c[t - 'A']++;
        int m = *max_element(c, c + 26), ties = count(c, c + 26, m);
        return max((int) tasks.size(), (m - 1) * (n + 1) + ties);
    }
};`,
    },
  },
  'word-break': {
    tests: [{ input: '"applepenapple"\n["apple","pen"]', expectedOutput: 'true' }, { input: '"catsandog"\n["cats","dog","sand","and","cat"]', expectedOutput: 'false' }],
    code: {
      python: `class Solution:
    def wordBreak(self, s, wordDict):
        ok = [True] + [False] * len(s)
        for i in range(1, len(s) + 1):
            ok[i] = any(ok[i - len(w)] and s[i - len(w):i] == w for w in wordDict if len(w) <= i)
        return ok[-1]`,
      javascript: `var wordBreak = function(s, wordDict) {
  const ok = [true, ...Array(s.length).fill(false)];
  for (let i = 1; i <= s.length; i++) ok[i] = wordDict.some((w) => w.length <= i && ok[i - w.length] && s.slice(i - w.length, i) === w);
  return ok[s.length];
};`,
      java: `class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        boolean[] ok = new boolean[s.length() + 1]; ok[0] = true;
        for (int i = 1; i <= s.length(); i++) for (String w : wordDict) if (w.length() <= i && ok[i - w.length()] && s.startsWith(w, i - w.length())) ok[i] = true;
        return ok[s.length()];
    }
}`,
      cpp17: `class Solution {
public:
    bool wordBreak(string s, vector<string>& wordDict) {
        vector<bool> ok(s.size() + 1); ok[0] = true;
        for (size_t i = 1; i <= s.size(); i++) for (auto& w : wordDict) if (w.size() <= i && ok[i - w.size()] && s.compare(i - w.size(), w.size(), w) == 0) ok[i] = true;
        return ok[s.size()];
    }
};`,
    },
  },
  'fizz-buzz': {
    tests: [{ input: '5', expectedOutput: '["1","2","Fizz","4","Buzz"]' }],
    code: {
      python: `class Solution:
    def fizzBuzz(self, n):
        return ['FizzBuzz' if i % 15 == 0 else 'Fizz' if i % 3 == 0 else 'Buzz' if i % 5 == 0 else str(i) for i in range(1, n + 1)]`,
      javascript: `var fizzBuzz = function(n) { const o = []; for (let i = 1; i <= n; i++) o.push(i % 15 === 0 ? 'FizzBuzz' : i % 3 === 0 ? 'Fizz' : i % 5 === 0 ? 'Buzz' : String(i)); return o; };`,
      java: `class Solution {
    public List<String> fizzBuzz(int n) {
        List<String> o = new ArrayList<>();
        for (int i = 1; i <= n; i++) o.add(i % 15 == 0 ? "FizzBuzz" : i % 3 == 0 ? "Fizz" : i % 5 == 0 ? "Buzz" : String.valueOf(i));
        return o;
    }
}`,
      cpp17: `class Solution {
public:
    vector<string> fizzBuzz(int n) {
        vector<string> o;
        for (int i = 1; i <= n; i++) o.push_back(i % 15 == 0 ? "FizzBuzz" : i % 3 == 0 ? "Fizz" : i % 5 == 0 ? "Buzz" : to_string(i));
        return o;
    }
};`,
    },
  },
  'kth-largest-element-in-a-stream': {
    tests: [{ input: '["KthLargest","add","add","add","add","add"]\n[[3,[4,5,8,2]],[3],[5],[10],[9],[4]]', expectedOutput: '[null,4,5,5,8,8]' }],
    code: {
      python: `class KthLargest:
    def __init__(self, k, nums):
        self.k = k; self.h = sorted(nums)[-k:]; heapify(self.h)
    def add(self, val):
        heappush(self.h, val)
        if len(self.h) > self.k: heappop(self.h)
        return self.h[0]`,
      javascript: `var KthLargest = function(k, nums) { this.k = k; this.a = nums.slice().sort((x, y) => x - y); };
KthLargest.prototype.add = function(val) { this.a.push(val); this.a.sort((x, y) => x - y); return this.a[this.a.length - this.k]; };`,
      java: `class KthLargest {
    private final PriorityQueue<Integer> pq = new PriorityQueue<>(); private final int k;
    public KthLargest(int k, int[] nums) { this.k = k; for (int x : nums) add(x); }
    public int add(int val) { pq.add(val); if (pq.size() > k) pq.poll(); return pq.peek(); }
}`,
      cpp17: `class KthLargest {
    priority_queue<int, vector<int>, greater<int>> pq; int k;
public:
    KthLargest(int k, vector<int>& nums) : k(k) { for (int x : nums) add(x); }
    int add(int val) { pq.push(val); if ((int) pq.size() > k) pq.pop(); return pq.top(); }
};`,
    },
  },
  'implement-queue-using-stacks': {
    tests: [{ input: '["MyQueue","push","push","peek","pop","empty","pop","empty"]\n[[],[1],[2],[],[],[],[],[]]', expectedOutput: '[null,null,null,1,1,false,2,true]' }],
    code: {
      python: `class MyQueue:
    def __init__(self): self.q = deque()
    def push(self, x): self.q.append(x)
    def pop(self): return self.q.popleft()
    def peek(self): return self.q[0]
    def empty(self): return not self.q`,
      javascript: `var MyQueue = function() { this.q = []; };
MyQueue.prototype.push = function(x) { this.q.push(x); };
MyQueue.prototype.pop = function() { return this.q.shift(); };
MyQueue.prototype.peek = function() { return this.q[0]; };
MyQueue.prototype.empty = function() { return this.q.length === 0; };`,
      java: `class MyQueue {
    private final ArrayDeque<Integer> q = new ArrayDeque<>();
    public MyQueue() {}
    public void push(int x) { q.addLast(x); }
    public int pop() { return q.pollFirst(); }
    public int peek() { return q.peekFirst(); }
    public boolean empty() { return q.isEmpty(); }
}`,
      cpp17: `class MyQueue {
    deque<int> q;
public:
    MyQueue() {}
    void push(int x) { q.push_back(x); }
    int pop() { int v = q.front(); q.pop_front(); return v; }
    int peek() { return q.front(); }
    bool empty() { return q.empty(); }
};`,
    },
  },
};

run('problem-set signature shapes (real Docker)', () => {
  for (const [slug, spec] of Object.entries(CASES)) {
    describe(slug, () => {
      it.each(Object.keys(spec.code))('%s', async (language) => {
        const { signature } = bySlug[slug];
        const r = await judge({ language, sourceCode: spec.code[language], signature, testCases: spec.tests, timeLimitSec: 2, memoryLimitKb: 256000 });
        if (r.verdict !== 'Accepted') {
          throw new Error(`${r.verdict}\n${r.compileOutput || ''}\n${JSON.stringify(r.cases, null, 1).slice(0, 1500)}`);
        }
        expect(r.passed).toBe(spec.tests.length);
      });
    });
  }
});
