const bcrypt = require('bcrypt');
const { env, validateEnv } = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const { User, Problem, ProblemTestCase } = require('../models');
const { ROLES } = require('./constants');

const SEED_PROBLEMS = [
  {
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    tags: ['Arrays', 'Hash Maps'],
    description:
      'Suppose you are building a ledger reconciliation tool and need to locate two distinct transactions whose values sum exactly to a target audit amount.\n\nGiven an array of integers `nums` and an integer `target`, print the 0-based indices of the two numbers such that they add up to `target`. Each input is guaranteed to have **exactly one** valid pair, and you may not use the same element twice. Print the two indices in ascending order.',
    inputFormat:
      'First line: two integers `n` and `target`.\nSecond line: `n` space-separated integers representing `nums`.',
    outputFormat: 'Two space-separated integers `i j` (0-based indices with `i < j`).',
    constraints: [
      '2 <= n <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    examples: [
      {
        input: '4 9\n2 7 11 15',
        output: '0 1',
        explanation: 'Because nums[0] + nums[1] == 2 + 7 == 9, output 0 1.',
      },
      {
        input: '3 6\n3 2 4',
        output: '1 2',
        explanation: 'nums[1] + nums[2] == 2 + 4 == 6.',
      },
    ],
    expectedTimeComplexity: 'O(n)',
    expectedSpaceComplexity: 'O(n)',
    editorial:
      '**1. Brute-Force Approach (O(n²))**\nCheck every pair `(i, j)` with `i < j` and test whether `nums[i] + nums[j] == target`. On `n = 10^5`, this requires roughly `5 * 10^9` operations and triggers Time Limit Exceeded.\n\n**2. Key Insight**\nWhile scanning element `x = nums[i]`, we already know the exact partner value we need: `complement = target - x`. Instead of searching forward with an inner loop, ask a hash map in `O(1)` average time whether `complement` appeared earlier.\n\n**3. Step-by-Step Dry Run (`nums = [2, 7, 11, 15], target = 9`)**\n- `i = 0, x = 2`: Need `9 - 2 = 7` (not in map). Store `seen[2] = 0`.\n- `i = 1, x = 7`: Need `9 - 7 = 2` (found at index `0`!). Print `0 1`.\n\n**4. Common Pitfalls**\nAlways check the map **before** inserting `nums[i]` so the same index cannot pair with itself when `target = 2 * nums[i]`.',
    starterCode: {
      python: `import sys

def solve():
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    target = int(data[1])
    nums = list(map(int, data[2:2+n]))
    # Write your solution here
    seen = {}
    for i, num in enumerate(nums):
        comp = target - num
        if comp in seen:
            print(seen[comp], i)
            return
        seen[num] = i

if __name__ == "__main__":
    solve()
`,
      javascript: `'use strict';
const fs = require('fs');

function solve() {
  const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
  if (tokens.length < 2 || !tokens[0]) return;
  const n = Number(tokens[0]);
  const target = Number(tokens[1]);
  const nums = tokens.slice(2, 2 + n).map(Number);

  // Write your solution here
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const comp = target - nums[i];
    if (seen.has(comp)) {
      console.log(seen.get(comp) + ' ' + i);
      return;
    }
    seen.set(nums[i], i);
  }
}

solve();
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringTokenizer st = new StringTokenizer(br.readLine());
        int n = Integer.parseInt(st.nextToken());
        long target = Long.parseLong(st.nextToken());
        st = new StringTokenizer(br.readLine());
        Map<Long, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            long val = Long.parseLong(st.nextToken());
            long comp = target - val;
            if (seen.containsKey(comp)) {
                System.out.println(seen.get(comp) + " " + i);
                return;
            }
            seen.put(val, i);
        }
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long target;
    if (!(cin >> n >> target)) return 0;
    unordered_map<long long, int> seen;
    for (int i = 0; i < n; ++i) {
        long long x;
        cin >> x;
        long long comp = target - x;
        if (seen.count(comp)) {
            cout << seen[comp] << " " << i << "\n";
            return 0;
        }
        seen[x] = i;
    }
    return 0;
}
`,
    },
    sampleTestCases: [
      { input: '4 9\n2 7 11 15\n', expectedOutput: '0 1' },
      { input: '3 6\n3 2 4\n', expectedOutput: '1 2' },
    ],
    hiddenTestCases: [
      { input: '2 6\n3 3\n', expectedOutput: '0 1' },
      { input: '5 -8\n-1 -2 -3 -4 -5\n', expectedOutput: '2 4' },
      { input: '6 100\n10 20 30 40 50 60\n', expectedOutput: '3 5' },
    ],
  },
  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'Easy',
    tags: ['Strings', 'Stacks'],
    description:
      'Compilers and expression parsers rely on balanced delimiters before evaluating code. Given a string `s` containing just the characters `(`, `)`, `{`, `}`, `[` and `]`, determine whether every opening bracket is properly closed.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the exact reverse order they were opened (LIFO).\n3. Every closing bracket has a matching opening bracket.',
    inputFormat: 'A single line containing string `s`.',
    outputFormat: 'Print `true` if valid, otherwise `false`.',
    constraints: ['1 <= s.length <= 10^4', "s consists of parentheses only '()[]{}'."],
    examples: [
      { input: '()[]{}', output: 'true', explanation: 'All brackets match in proper order.' },
      { input: '([)]', output: 'false', explanation: 'Brackets are interleaved improperly.' },
    ],
    expectedTimeComplexity: 'O(n)',
    expectedSpaceComplexity: 'O(n)',
    editorial:
      '**1. Key Insight**\nThe most recently opened unmatched bracket must always be the very next bracket closed—a textbook Last-In-First-Out (`Stack`) invariant.\n\n**2. Algorithm**\n- Push every `(`, `[`, `{` onto a stack.\n- On a closing bracket `)`, `]`, `}`, verify the stack is non-empty and its top matches the corresponding opener; otherwise return `false`.\n- After scanning the full string, return `true` only if the stack is empty.\n\n**3. Common Pitfalls**\nForgetting to check `stack.empty()` at the end lets unclosed openers like `"((("` falsely pass.',
    starterCode: {
      python: `import sys

s = sys.stdin.read().strip()
# Write your solution and print "true" or "false"
`,
      javascript: `'use strict';
const fs = require('fs');
const s = fs.readFileSync(0, 'utf8').trim();
// Write your solution and print "true" or "false"
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine().trim();
        // Write your solution and print "true" or "false"
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    // Write your solution and print "true" or "false"
    return 0;
}
`,
    },
    sampleTestCases: [
      { input: '()[]{}\n', expectedOutput: 'true' },
      { input: '([)]\n', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { input: '{[]}\n', expectedOutput: 'true' },
      { input: '(\n', expectedOutput: 'false' },
      { input: '(([]){})()\n', expectedOutput: 'true' },
    ],
  },
  {
    title: 'Binary Search',
    slug: 'binary-search',
    difficulty: 'Easy',
    tags: ['Arrays', 'Binary Search'],
    description:
      'Imagine searching a sorted index of timestamps or book pages: checking every entry linearly takes `O(n)` time, whereas halving the remaining search space at every comparison locates any entry in logarithmic steps.\n\nGiven a sorted array of distinct integers `nums` in ascending order and a `target` integer, print the 0-based index of `target` if it exists in `nums`, or `-1` otherwise. Your solution must run in **O(log n)** time.',
    inputFormat: 'First line: `n` and `target`.\nSecond line: `n` sorted integers.',
    outputFormat: 'Single integer: index or `-1`.',
    constraints: ['1 <= n <= 10^5', '-10^9 <= nums[i], target <= 10^9'],
    examples: [
      { input: '6 9\n-1 0 3 5 9 12', output: '4', explanation: '9 appears at index 4.' },
      { input: '6 2\n-1 0 3 5 9 12', output: '-1', explanation: '2 does not exist in nums.' },
    ],
    expectedTimeComplexity: 'O(log n)',
    expectedSpaceComplexity: 'O(1)',
    editorial:
      '**1. Naive Approach (O(n))**\nScanning left-to-right ignores the sorted invariant and fails the `O(log n)` requirement.\n\n**2. Key Insight (Halving Invariant)**\nMaintain a closed search interval `[left, right]` initialized to `[0, n - 1]`. Inspecting the middle index `mid = left + (right - left) // 2` eliminates half of the remaining elements on each comparison:\n- If `nums[mid] == target`, return `mid`.\n- If `nums[mid] < target`, discard `[left, mid]` by setting `left = mid + 1`.\n- If `nums[mid] > target`, discard `[mid, right]` by setting `right = mid - 1`.\n\n**3. Step-by-Step Trace (`nums = [-1, 0, 3, 5, 9, 12], target = 9`)**\n- Step 1: `left=0, right=5 -> mid=2` (`nums[2]=3 < 9`) -> `left = 3`.\n- Step 2: `left=3, right=5 -> mid=4` (`nums[4]=9 == 9`) -> Found at index `4`.\n\n**4. Common Pitfalls**\nUse `left <= right` (closed interval) so a 1-element remaining range `[k, k]` is still checked, and compute `left + (right - left) / 2` to avoid 32-bit integer overflow in C++/Java.',
    starterCode: {
      python: `import sys
data = sys.stdin.read().split()
n, target = int(data[0]), int(data[1])
nums = list(map(int, data[2:2+n]))
# Print index or -1
`,
      javascript: `const fs = require('fs');
const t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const [n, target] = t;
const nums = t.slice(2, 2 + n);
// Print index or -1
`,
      java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long target = sc.nextLong();
        long[] nums = new long[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextLong();
        // Print index or -1
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; long long target;
    cin >> n >> target;
    vector<long long> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    // Print index or -1
    return 0;
}
`,
    },
    sampleTestCases: [
      { input: '6 9\n-1 0 3 5 9 12\n', expectedOutput: '4' },
      { input: '6 2\n-1 0 3 5 9 12\n', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { input: '1 5\n5\n', expectedOutput: '0' },
      { input: '5 -10\n-10 -3 0 4 8\n', expectedOutput: '0' },
      { input: '5 8\n-10 -3 0 4 8\n', expectedOutput: '4' },
    ],
  },
  {
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming', 'Greedy'],
    description:
      'Given an integer array `nums`, find the contiguous non-empty subarray with the largest sum, and print its sum.',
    inputFormat: 'First line: integer `n`.\nSecond line: `n` space-separated integers.',
    outputFormat: 'Single integer representing the maximum subarray sum.',
    constraints: ['1 <= n <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      {
        input: '9\n-2 1 -3 4 -1 2 1 -5 4',
        output: '6',
        explanation: 'The subarray [4,-1,2,1] has the largest sum 6.',
      },
    ],
    expectedTimeComplexity: 'O(n)',
    expectedSpaceComplexity: 'O(1)',
    editorial:
      "Kadane's Algorithm: maintain `curr = max(x, curr + x)` and `best = max(best, curr)` as you scan once.",
    starterCode: {
      python: `import sys
data = list(map(int, sys.stdin.read().split()))
n, nums = data[0], data[1:]
# Write Kadane's algorithm
`,
      javascript: `const fs = require('fs');
const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const nums = data.slice(1);
// Write Kadane's algorithm
`,
      java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] nums = new long[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextLong();
        // Write Kadane's algorithm
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;
int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];
    // Write Kadane's algorithm
    return 0;
}
`,
    },
    sampleTestCases: [{ input: '9\n-2 1 -3 4 -1 2 1 -5 4\n', expectedOutput: '6' }],
    hiddenTestCases: [
      { input: '1\n-5\n', expectedOutput: '-5' },
      { input: '5\n5 4 -1 7 8\n', expectedOutput: '23' },
    ],
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating-characters',
    difficulty: 'Medium',
    tags: ['Strings', 'Hash Maps', 'Sliding Window'],
    description:
      'Given a string `s`, find the length of the longest substring without repeating characters.',
    inputFormat: 'A single line containing string `s`.',
    outputFormat: 'Single integer: maximum substring length.',
    constraints: ['0 <= s.length <= 5 * 10^4'],
    examples: [
      {
        input: 'abcabcbb',
        output: '3',
        explanation: 'The answer is "abc", with the length of 3.',
      },
      {
        input: 'bbbbb',
        output: '1',
        explanation: 'The answer is "b", with the length of 1.',
      },
    ],
    expectedTimeComplexity: 'O(n)',
    expectedSpaceComplexity: 'O(min(n, charset))',
    editorial:
      'Use a sliding window `[left, right]` and a hash map storing the last seen index of each character.',
    starterCode: {
      python: `import sys
s = sys.stdin.read().rstrip('\\n')
# Print max length
`,
      javascript: `const fs = require('fs');
const s = fs.readFileSync(0, 'utf8').replace(/\\r?\\n$/, '');
// Print max length
`,
      java: `import java.io.*;
public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String s = br.readLine();
        if (s == null) s = "";
        // Print max length
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;
int main() {
    string s;
    getline(cin, s);
    // Print max length
    return 0;
}
`,
    },
    sampleTestCases: [
      { input: 'abcabcbb\n', expectedOutput: '3' },
      { input: 'bbbbb\n', expectedOutput: '1' },
    ],
    hiddenTestCases: [
      { input: 'pwwkew\n', expectedOutput: '3' },
      { input: 'abcdef\n', expectedOutput: '6' },
    ],
  },
  {
    title: 'Container With Most Water',
    slug: 'container-with-most-water',
    difficulty: 'Medium',
    tags: ['Arrays', 'Two Pointers', 'Greedy'],
    description:
      'You are given an integer array `height` of length `n`. Find two lines that together with the x-axis form a container, such that the container contains the most water. Print the maximum amount of water a container can store.',
    inputFormat: 'First line: integer `n`.\nSecond line: `n` non-negative integers.',
    outputFormat: 'Single integer: maximum area.',
    constraints: ['2 <= n <= 10^5', '0 <= height[i] <= 10^4'],
    examples: [
      {
        input: '9\n1 8 6 2 5 4 8 3 7',
        output: '49',
        explanation: 'Lines at index 1 (height 8) and 8 (height 7) hold min(8,7)*(8-1) = 49.',
      },
    ],
    expectedTimeComplexity: 'O(n)',
    expectedSpaceComplexity: 'O(1)',
    editorial:
      'Start two pointers at `0` and `n - 1`. At each step compute area and advance whichever pointer has the smaller height.',
    starterCode: {
      python: `import sys
data = list(map(int, sys.stdin.read().split()))
h = data[1:]
# Two pointers solution
`,
      javascript: `const fs = require('fs');
const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const h = data.slice(1);
// Two pointers solution
`,
      java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] h = new long[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextLong();
        // Two pointers solution
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    vector<long long> h(n);
    for (int i = 0; i < n; ++i) cin >> h[i];
    // Two pointers solution
    return 0;
}
`,
    },
    sampleTestCases: [{ input: '9\n1 8 6 2 5 4 8 3 7\n', expectedOutput: '49' }],
    hiddenTestCases: [
      { input: '2\n1 1\n', expectedOutput: '1' },
      { input: '5\n4 3 2 1 4\n', expectedOutput: '16' },
    ],
  },
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    difficulty: 'Easy',
    tags: ['Dynamic Programming'],
    description:
      'You are climbing a staircase. It takes `n` steps to reach the top. Each time you can either climb `1` or `2` steps. In how many distinct ways can you climb to the top?',
    inputFormat: 'Single integer `n`.',
    outputFormat: 'Single integer: number of distinct ways.',
    constraints: ['1 <= n <= 45'],
    examples: [
      { input: '3', output: '3', explanation: '1+1+1, 1+2, 2+1.' },
    ],
    expectedTimeComplexity: 'O(n)',
    expectedSpaceComplexity: 'O(1)',
    editorial: 'This follows the Fibonacci recurrence `dp[i] = dp[i-1] + dp[i-2]`.',
    starterCode: {
      python: `import sys
n = int(sys.stdin.read().strip())
# Print number of ways
`,
      javascript: `const fs = require('fs');
const n = Number(fs.readFileSync(0, 'utf8').trim());
// Print number of ways
`,
      java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        // Print number of ways
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    // Print number of ways
    return 0;
}
`,
    },
    sampleTestCases: [{ input: '3\n', expectedOutput: '3' }],
    hiddenTestCases: [
      { input: '1\n', expectedOutput: '1' },
      { input: '10\n', expectedOutput: '89' },
      { input: '30\n', expectedOutput: '1346269' },
    ],
  },
  {
    title: 'Coin Change',
    slug: 'coin-change',
    difficulty: 'Medium',
    tags: ['Dynamic Programming'],
    description:
      'You are given an integer array `coins` representing coins of different denominations and an integer `amount` representing a total amount of money. Print the fewest number of coins that you need to make up that amount. If that amount cannot be made up by any combination of the coins, print `-1`.',
    inputFormat: 'First line: `n` and `amount`.\nSecond line: `n` coin denominations.',
    outputFormat: 'Single integer: minimum coin count or `-1`.',
    constraints: ['1 <= n <= 12', '1 <= coins[i] <= 2^31 - 1', '0 <= amount <= 10^4'],
    examples: [
      { input: '3 11\n1 2 5', output: '3', explanation: '11 = 5 + 5 + 1.' },
      { input: '1 3\n2', output: '-1', explanation: 'Cannot form 3 using only 2.' },
    ],
    expectedTimeComplexity: 'O(n * amount)',
    expectedSpaceComplexity: 'O(amount)',
    editorial:
      'Bottom-up DP array `dp[0..amount]` initialized to `INF` with `dp[0] = 0`, transitioning `dp[a] = min(dp[a], dp[a - c] + 1)`.',
    starterCode: {
      python: `import sys
data = list(map(int, sys.stdin.read().split()))
n, amount = data[0], data[1]
coins = data[2:2+n]
# Bottom-up DP
`,
      javascript: `const fs = require('fs');
const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const [n, amount] = data;
const coins = data.slice(2, 2 + n);
// Bottom-up DP
`,
      java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), amount = sc.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();
        // Bottom-up DP
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, amount; cin >> n >> amount;
    vector<int> coins(n);
    for (int i = 0; i < n; ++i) cin >> coins[i];
    // Bottom-up DP
    return 0;
}
`,
    },
    sampleTestCases: [
      { input: '3 11\n1 2 5\n', expectedOutput: '3' },
      { input: '1 3\n2\n', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { input: '1 0\n1\n', expectedOutput: '0' },
      { input: '4 6249\n186 419 83 408\n', expectedOutput: '20' },
    ],
  },
  {
    title: 'Kth Largest Element in an Array',
    slug: 'kth-largest-element-in-an-array',
    difficulty: 'Medium',
    tags: ['Arrays', 'Heaps'],
    description:
      'Given an integer array `nums` and an integer `k`, print the `k`-th largest element in the array (note that it is the `k`-th largest element in sorted order, not the `k`-th distinct element).',
    inputFormat: 'First line: `n` and `k`.\nSecond line: `n` space-separated integers.',
    outputFormat: 'Single integer: the k-th largest value.',
    constraints: ['1 <= k <= n <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      { input: '6 2\n3 2 1 5 6 4', output: '5', explanation: 'Sorted descending: 6, 5, 4, 3, 2, 1.' },
    ],
    expectedTimeComplexity: 'O(n log k)',
    expectedSpaceComplexity: 'O(k)',
    editorial: 'Maintain a min-heap of size `k` or apply Quickselect for expected linear time.',
    starterCode: {
      python: `import sys, heapq
data = list(map(int, sys.stdin.read().split()))
n, k = data[0], data[1]
nums = data[2:2+n]
# Print kth largest
`,
      javascript: `const fs = require('fs');
const data = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const [n, k] = data;
const nums = data.slice(2, 2 + n);
// Print kth largest
`,
      java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        // Print kth largest
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n, k; cin >> n >> k;
    vector<int> nums(n);
    for (int i = 0; i < n; ++i) cin >> nums[i];
    // Print kth largest
    return 0;
}
`,
    },
    sampleTestCases: [{ input: '6 2\n3 2 1 5 6 4\n', expectedOutput: '5' }],
    hiddenTestCases: [
      { input: '9 4\n3 2 3 1 2 4 5 5 6\n', expectedOutput: '4' },
      { input: '1 1\n42\n', expectedOutput: '42' },
    ],
  },
  {
    title: 'Word Ladder Shortest Path',
    slug: 'word-ladder-shortest-path',
    difficulty: 'Hard',
    tags: ['Graphs', 'Strings', 'Queues'],
    description:
      'Given `beginWord`, `endWord`, and a dictionary `wordList` of `n` words, print the number of words in the shortest transformation sequence from `beginWord` to `endWord` such that only one letter can be changed at a time and each transformed word must exist in `wordList`. Print `0` if no such sequence exists.',
    inputFormat:
      'First line: `beginWord` `endWord` `n`.\nSecond line: `n` space-separated words.',
    outputFormat: 'Single integer: shortest transformation length or `0`.',
    constraints: ['1 <= beginWord.length <= 10', '1 <= n <= 5000'],
    examples: [
      {
        input: 'hit cog 6\nhot dot dog lot log cog',
        output: '5',
        explanation: 'hit -> hot -> dot -> dog -> cog has 5 words.',
      },
    ],
    expectedTimeComplexity: 'O(M^2 * N)',
    expectedSpaceComplexity: 'O(M * N)',
    editorial:
      'Model words as graph nodes where edges connect words differing by 1 character, then run BFS from `beginWord` to find the shortest path length.',
    starterCode: {
      python: `import sys
from collections import deque
tokens = sys.stdin.read().split()
begin_word, end_word, n = tokens[0], tokens[1], int(tokens[2])
word_list = tokens[3:3+n]
# BFS shortest path
`,
      javascript: `const fs = require('fs');
const tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/);
const [beginWord, endWord, nStr] = tokens;
const wordList = tokens.slice(3, 3 + Number(nStr));
// BFS shortest path
`,
      java: `import java.util.*;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String beginWord = sc.next(), endWord = sc.next();
        int n = sc.nextInt();
        List<String> words = new ArrayList<>();
        for (int i = 0; i < n; i++) words.add(sc.next());
        // BFS shortest path
    }
}
`,
      cpp17: `#include <bits/stdc++.h>
using namespace std;
int main() {
    string beginWord, endWord; int n;
    cin >> beginWord >> endWord >> n;
    vector<string> words(n);
    for (int i = 0; i < n; ++i) cin >> words[i];
    // BFS shortest path
    return 0;
}
`,
    },
    sampleTestCases: [{ input: 'hit cog 6\nhot dot dog lot log cog\n', expectedOutput: '5' }],
    hiddenTestCases: [
      { input: 'hit cog 5\nhot dot dog lot log\n', expectedOutput: '0' },
      { input: 'a c 3\na b c\n', expectedOutput: '2' },
    ],
  },
];

async function seedDatabase() {
  validateEnv();
  await connectDB();

  let admin = await User.findOne({ role: ROLES.ADMIN });
  if (!admin) {
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@codeforge.dev';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@12345';
    const passwordHash = await bcrypt.hash(adminPassword, env.bcryptSaltRounds);
    admin = await User.create({
      username: 'codeforge_admin',
      email: adminEmail,
      passwordHash,
      role: ROLES.ADMIN,
      bio: 'Platform Administrator',
    });
    console.log(`Created seed admin user: ${admin.email}`);
  }

  const refreshExisting = process.argv.includes('--refresh');
  let createdCount = 0;
  let updatedCount = 0;
  for (const item of SEED_PROBLEMS) {
    const { hiddenTestCases, ...problemFields } = item;
    const exists = await Problem.findOne({ slug: problemFields.slug });
    if (exists) {
      if (refreshExisting) {
        await Problem.updateOne({ _id: exists._id }, { $set: problemFields });
        updatedCount += 1;
      }
      continue;
    }

    const problem = await Problem.create({
      ...problemFields,
      createdBy: admin._id,
    });

    if (hiddenTestCases.length > 0) {
      await ProblemTestCase.insertMany(
        hiddenTestCases.map((tc, idx) => ({
          problemId: problem._id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          order: idx,
          weight: 1,
          isHidden: true,
        }))
      );
    }
    createdCount += 1;
  }

  console.log(`Seed complete: ${createdCount} inserted, ${updatedCount} refreshed.`);
  await disconnectDB();
}

if (require.main === module) {
  seedDatabase().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = { SEED_PROBLEMS, seedDatabase };
