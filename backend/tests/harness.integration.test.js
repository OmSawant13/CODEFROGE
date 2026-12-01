/**
 * LeetCode-style harness, end to end in REAL Docker, in every language.
 * Needs Docker + the sandbox image:  npm run test:sandbox
 */
const { judge } = require('../src/judge');

const run = process.env.SANDBOX_IT === '1' ? describe : describe.skip;
jest.setTimeout(240000);

const go = (language, sourceCode, signature, testCases) =>
  judge({ language, sourceCode, signature, testCases, timeLimitSec: 2, memoryLimitKb: 256000 });

const PROBLEMS = [
  {
    name: 'linked list in and out (reverseList)',
    signature: { functionName: 'reverseList', params: [{ name: 'head', type: 'ListNode' }], returnType: 'ListNode' },
    tests: [
      { input: '[1,2,3,4,5]', expectedOutput: '[5,4,3,2,1]' },
      { input: '[]', expectedOutput: '[]' },
    ],
    code: {
      python: `class Solution:
    def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        prev = None
        while head:
            head.next, prev, head = prev, head, head.next
        return prev`,
      javascript: `var reverseList = function(head) {
  let prev = null;
  while (head) { const nx = head.next; head.next = prev; prev = head; head = nx; }
  return prev;
};`,
      java: `class Solution {
    public ListNode reverseList(ListNode head) {
        ListNode prev = null;
        while (head != null) { ListNode nx = head.next; head.next = prev; prev = head; head = nx; }
        return prev;
    }
}`,
      cpp17: `class Solution {
public:
    ListNode* reverseList(ListNode* head) {
        ListNode* prev = nullptr;
        while (head) { ListNode* nx = head->next; head->next = prev; prev = head; head = nx; }
        return prev;
    }
};`,
    },
  },
  {
    name: 'binary tree in and out (invertTree)',
    signature: { functionName: 'invertTree', params: [{ name: 'root', type: 'TreeNode' }], returnType: 'TreeNode' },
    tests: [
      { input: '[4,2,7,1,3,6,9]', expectedOutput: '[4,7,2,9,6,3,1]' },
      { input: '[2,1,null,4]', expectedOutput: '[2,null,1,null,4]' },
      { input: '[]', expectedOutput: '[]' },
    ],
    code: {
      python: `class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if root:
            root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root`,
      javascript: `var invertTree = function(root) {
  if (root) { [root.left, root.right] = [invertTree(root.right), invertTree(root.left)]; }
  return root;
};`,
      java: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode l = invertTree(root.left); root.left = invertTree(root.right); root.right = l;
        return root;
    }
}`,
      cpp17: `class Solution {
public:
    TreeNode* invertTree(TreeNode* root) {
        if (!root) return nullptr;
        TreeNode* l = invertTree(root->left); root->left = invertTree(root->right); root->right = l;
        return root;
    }
};`,
    },
  },
  {
    name: 'in-place void (sortColors)',
    signature: {
      functionName: 'sortColors',
      params: [{ name: 'nums', type: 'int[]' }],
      returnType: 'void',
      outputParam: 'nums',
    },
    tests: [{ input: '[2,0,2,1,1,0]', expectedOutput: '[0,0,1,1,2,2]' }],
    code: {
      python: `class Solution:
    def sortColors(self, nums: List[int]) -> None:
        nums.sort()`,
      javascript: `var sortColors = function(nums) { nums.sort((a, b) => a - b); };`,
      java: `class Solution {
    public void sortColors(int[] nums) { Arrays.sort(nums); }
}`,
      cpp17: `class Solution {
public:
    void sortColors(vector<int>& nums) { sort(nums.begin(), nums.end()); }
};`,
    },
  },
  {
    name: 'any-order nested lists (groupAnagrams)',
    signature: {
      functionName: 'groupAnagrams',
      params: [{ name: 'strs', type: 'string[]' }],
      returnType: 'list<list<string>>',
      compareMode: 'unordered-nested',
    },
    tests: [
      {
        input: '["eat","tea","tan","ate","nat","bat"]',
        expectedOutput: '[["bat"],["nat","tan"],["ate","eat","tea"]]',
      },
    ],
    code: {
      python: `class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        g = defaultdict(list)
        for s in strs: g[''.join(sorted(s))].append(s)
        return list(g.values())`,
      javascript: `var groupAnagrams = function(strs) {
  const g = new Map();
  for (const s of strs) { const k = [...s].sort().join(''); if (!g.has(k)) g.set(k, []); g.get(k).push(s); }
  return [...g.values()];
};`,
      java: `class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> g = new HashMap<>();
        for (String s : strs) { char[] c = s.toCharArray(); Arrays.sort(c); g.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(s); }
        return new ArrayList<>(g.values());
    }
}`,
      cpp17: `class Solution {
public:
    vector<vector<string>> groupAnagrams(vector<string>& strs) {
        unordered_map<string, vector<string>> g;
        for (auto& s : strs) { string k = s; sort(k.begin(), k.end()); g[k].push_back(s); }
        vector<vector<string>> out; for (auto& [k, v] : g) out.push_back(v); return out;
    }
};`,
    },
  },
  {
    name: 'floating point (findMedianSortedArrays)',
    signature: {
      functionName: 'findMedianSortedArrays',
      params: [
        { name: 'nums1', type: 'int[]' },
        { name: 'nums2', type: 'int[]' },
      ],
      returnType: 'double',
      compareMode: 'float',
    },
    tests: [
      { input: '[1,3]\n[2]', expectedOutput: '2.00000' },
      { input: '[1,2]\n[3,4]', expectedOutput: '2.50000' },
    ],
    code: {
      python: `class Solution:
    def findMedianSortedArrays(self, nums1: List[int], nums2: List[int]) -> float:
        a = sorted(nums1 + nums2); n = len(a)
        return a[n // 2] if n % 2 else (a[n // 2 - 1] + a[n // 2]) / 2`,
      javascript: `var findMedianSortedArrays = function(nums1, nums2) {
  const a = [...nums1, ...nums2].sort((x, y) => x - y), n = a.length;
  return n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2;
};`,
      java: `class Solution {
    public double findMedianSortedArrays(int[] nums1, int[] nums2) {
        int[] a = IntStream.concat(Arrays.stream(nums1), Arrays.stream(nums2)).sorted().toArray(); int n = a.length;
        return n % 2 == 1 ? a[n / 2] : (a[n / 2 - 1] + a[n / 2]) / 2.0;
    }
}`,
      cpp17: `class Solution {
public:
    double findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {
        vector<int> a(nums1); a.insert(a.end(), nums2.begin(), nums2.end()); sort(a.begin(), a.end()); int n = a.size();
        return n % 2 ? a[n / 2] : (a[n / 2 - 1] + a[n / 2]) / 2.0;
    }
};`,
    },
  },
  {
    name: 'char grid (numIslands)',
    signature: { functionName: 'numIslands', params: [{ name: 'grid', type: 'char[][]' }], returnType: 'int' },
    tests: [
      {
        input: '[["1","1","0","0","0"],["1","1","0","0","0"],["0","0","1","0","0"],["0","0","0","1","1"]]',
        expectedOutput: '3',
      },
    ],
    code: {
      python: `class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        R, C, n = len(grid), len(grid[0]), 0
        def sink(r, c):
            if 0 <= r < R and 0 <= c < C and grid[r][c] == '1':
                grid[r][c] = '0'
                for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)): sink(r + dr, c + dc)
        for r in range(R):
            for c in range(C):
                if grid[r][c] == '1': n += 1; sink(r, c)
        return n`,
      javascript: `var numIslands = function(grid) {
  const R = grid.length, C = grid[0].length; let n = 0;
  const sink = (r, c) => { if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] !== '1') return; grid[r][c] = '0'; sink(r+1,c); sink(r-1,c); sink(r,c+1); sink(r,c-1); };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (grid[r][c] === '1') { n++; sink(r, c); }
  return n;
};`,
      java: `class Solution {
    int R, C;
    public int numIslands(char[][] grid) {
        R = grid.length; C = grid[0].length; int n = 0;
        for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) if (grid[r][c] == '1') { n++; sink(grid, r, c); }
        return n;
    }
    void sink(char[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] != '1') return;
        g[r][c] = '0'; sink(g, r+1, c); sink(g, r-1, c); sink(g, r, c+1); sink(g, r, c-1);
    }
}`,
      cpp17: `class Solution {
public:
    int numIslands(vector<vector<char>>& grid) {
        int R = grid.size(), C = grid[0].size(), n = 0;
        function<void(int,int)> sink = [&](int r, int c) {
            if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] != '1') return;
            grid[r][c] = '0'; sink(r+1,c); sink(r-1,c); sink(r,c+1); sink(r,c-1);
        };
        for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) if (grid[r][c] == '1') { n++; sink(r, c); }
        return n;
    }
};`,
    },
  },
];

run('LeetCode-style harness (real Docker)', () => {
  for (const p of PROBLEMS) {
    describe(p.name, () => {
      it.each(Object.keys(p.code))('%s', async (language) => {
        const r = await go(language, p.code[language], p.signature, p.tests);
        if (r.verdict !== 'Accepted') {
          // Make failures readable in the test output.
          throw new Error(`${r.verdict}\n${r.compileOutput || ''}\n${JSON.stringify(r.cases, null, 1).slice(0, 1500)}`);
        }
        expect(r.passed).toBe(p.tests.length);
      });
    });
  }

  const twoSum = { functionName: 'twoSum', params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }], returnType: 'int[]' };
  const tsTests = [{ input: '[2,7,11,15]\n9', expectedOutput: '[0,1]' }];

  it('keeps the user’s own prints separate from the returned value', async () => {
    const r = await go(
      'python',
      'class Solution:\n    def twoSum(self, nums, target):\n        print("checking", nums)\n        return [0, 1]',
      twoSum,
      tsTests
    );
    expect(r.verdict).toBe('Accepted');
    expect(r.cases[0].stdout).toBe('checking [2, 7, 11, 15]');
    expect(r.cases[0].output).toBe('[0,1]');
  });

  it('reports Wrong Answer with the returned value', async () => {
    const r = await go('javascript', 'var twoSum = function(nums, target) { return [1, 0]; };', twoSum, tsTests);
    expect(r.verdict).toBe('Wrong Answer');
    expect(r.cases[0].output).toBe('[1,0]');
  });

  it('points compile errors at the user’s own line numbers (C++ and Java)', async () => {
    const cpp = await go('cpp17', 'class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) { return undefined_name; }\n};', twoSum, tsTests);
    expect(cpp.verdict).toBe('Compilation Error');
    expect(cpp.compileOutput).toMatch(/main\.cpp:3:/);
    const java = await go('java', 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        return undefinedName;\n    }\n}', twoSum, tsTests);
    expect(java.verdict).toBe('Compilation Error');
    expect(java.compileOutput).toMatch(/Main\.java:3:/);
  });

  it('points Python runtime errors at the user’s own line', async () => {
    const r = await go('python', 'class Solution:\n    def twoSum(self, nums, target):\n        return nums[99]', twoSum, tsTests);
    expect(r.verdict).toBe('Runtime Error');
    expect(r.cases[0].stderr).toMatch(/main\.py", line 3/);
    expect(r.cases[0].stderr).toContain('IndexError');
  });

  it('treats exiting before returning as a runtime error', async () => {
    const r = await go('python', 'import sys\nclass Solution:\n    def twoSum(self, nums, target):\n        print("[0,1]"); sys.exit(0)', twoSum, tsTests);
    expect(r.verdict).toBe('Runtime Error');
    expect(r.cases[0].stderr).toMatch(/exited before twoSum returned/);
  });
});
