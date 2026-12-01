export const PROBLEM_CATEGORIES = [
  'Arrays',
  'Strings',
  'Hash Maps',
  'Two Pointers',
  'Sliding Window',
  'Prefix Sum',
  'Binary Search',
  'Linked Lists',
  'Stacks',
  'Queues',
  'Intervals',
  'Trees',
  'Graphs',
  'Heaps',
  'Recursion',
  'Backtracking',
  'Dynamic Programming',
  'Greedy',
  'Bit Manipulation',
  'Math',
  'Matrix',
  'Sorting',
  'Design',
];

export const LANGUAGES = [
  { id: 'python', label: 'Python 3.11', monacoLang: 'python' },
  { id: 'javascript', label: 'JavaScript (Node 18)', monacoLang: 'javascript' },
  { id: 'java', label: 'Java 17', monacoLang: 'java' },
  { id: 'cpp17', label: 'C++17 (GCC 12)', monacoLang: 'cpp' },
];

export const VERDICT_OPTIONS = [
  'Accepted',
  'Wrong Answer',
  'Time Limit Exceeded',
  'Memory Limit Exceeded',
  'Output Limit Exceeded',
  'Runtime Error',
  'Compilation Error',
  'Internal Error',
];

export const DEFAULT_TEMPLATES = {
  python: `import sys\n\ndef solve():\n    data = sys.stdin.read().split()\n    # Write your solution here\n\nif __name__ == "__main__":\n    solve()\n`,
  javascript: `'use strict';\nconst fs = require('fs');\n\nfunction solve() {\n  const input = fs.readFileSync(0, 'utf8').trim();\n  // Write your solution here\n}\n\nsolve();\n`,
  java: `import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        Scanner sc = new Scanner(System.in);\n        // Write your solution here\n    }\n}\n`,
  cpp17: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // Write your solution here\n    return 0;\n}\n`,
};
