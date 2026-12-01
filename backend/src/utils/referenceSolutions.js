/**
 * Author-side reference solutions for the seed problems, keyed by slug.
 * Never stored in the database or sent to clients. `npm run verify:problems` judges them
 * against every sample + hidden test so wrong expected outputs are caught before users see them.
 */
const REFERENCE_SOLUTIONS = {
  'two-sum': {
    python: `import sys
data = sys.stdin.read().split()
n, target = int(data[0]), int(data[1])
nums = list(map(int, data[2:2 + n]))
seen = {}
for i, x in enumerate(nums):
    if target - x in seen:
        print(seen[target - x], i)
        break
    seen[x] = i
`,
    javascript: `const t = require('fs').readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);
const [n, target] = t;
const seen = new Map();
for (let i = 0; i < n; i++) {
  const x = t[2 + i];
  if (seen.has(target - x)) { console.log(seen.get(target - x) + ' ' + i); break; }
  seen.set(x, i);
}
`,
    java: `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        in.nextToken(); long target = (long) in.nval;
        Map<Long, Integer> seen = new HashMap<>();
        for (int i = 0; i < n; i++) {
            in.nextToken(); long x = (long) in.nval;
            Integer j = seen.get(target - x);
            if (j != null) { System.out.println(j + " " + i); return; }
            seen.put(x, i);
        }
    }
}
`,
    cpp17: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; long long target;
    cin >> n >> target;
    unordered_map<long long, int> seen;
    for (int i = 0; i < n; ++i) {
        long long x; cin >> x;
        auto it = seen.find(target - x);
        if (it != seen.end()) { cout << it->second << ' ' << i << '\\n'; return 0; }
        seen[x] = i;
    }
}
`,
  },

  'valid-parentheses': {
    python: `s = input().strip()
pairs = {')': '(', ']': '[', '}': '{'}
stack = []
ok = True
for c in s:
    if c in '([{':
        stack.append(c)
    elif not stack or stack.pop() != pairs[c]:
        ok = False
        break
print('true' if ok and not stack else 'false')
`,
  },

  'binary-search': {
    python: `import sys
d = list(map(int, sys.stdin.read().split()))
n, target, a = d[0], d[1], d[2:2 + d[0]]
lo, hi, ans = 0, n - 1, -1
while lo <= hi:
    mid = (lo + hi) // 2
    if a[mid] == target:
        ans = mid
        break
    if a[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
print(ans)
`,
  },

  'maximum-subarray': {
    python: `import sys
d = list(map(int, sys.stdin.read().split()))
a = d[1:1 + d[0]]
best = cur = a[0]
for x in a[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
print(best)
`,
  },

  'longest-substring-without-repeating-characters': {
    python: `import sys
s = sys.stdin.readline().rstrip('\\n')
last, start, best = {}, 0, 0
for i, c in enumerate(s):
    if last.get(c, -1) >= start:
        start = last[c] + 1
    last[c] = i
    best = max(best, i - start + 1)
print(best)
`,
  },

  'container-with-most-water': {
    python: `import sys
d = list(map(int, sys.stdin.read().split()))
h = d[1:1 + d[0]]
i, j, best = 0, len(h) - 1, 0
while i < j:
    best = max(best, (j - i) * min(h[i], h[j]))
    if h[i] < h[j]:
        i += 1
    else:
        j -= 1
print(best)
`,
  },

  'climbing-stairs': {
    python: `n = int(input())
a, b = 1, 1
for _ in range(n - 1):
    a, b = b, a + b
print(b)
`,
  },

  'coin-change': {
    python: `import sys
d = list(map(int, sys.stdin.read().split()))
n, amount, coins = d[0], d[1], d[2:2 + d[0]]
INF = float('inf')
dp = [0] + [INF] * amount
for v in range(1, amount + 1):
    for c in coins:
        if c <= v and dp[v - c] + 1 < dp[v]:
            dp[v] = dp[v - c] + 1
print(dp[amount] if dp[amount] != INF else -1)
`,
  },

  'kth-largest-element-in-an-array': {
    python: `import sys, heapq
d = list(map(int, sys.stdin.read().split()))
n, k, a = d[0], d[1], d[2:2 + d[0]]
print(heapq.nlargest(k, a)[-1])
`,
  },

  'word-ladder-shortest-path': {
    python: `import sys
from collections import deque
t = sys.stdin.read().split()
begin, end, n = t[0], t[1], int(t[2])
words = set(t[3:3 + n])
if end not in words:
    print(0)
    sys.exit()
q, seen = deque([(begin, 1)]), {begin}
while q:
    w, d = q.popleft()
    if w == end:
        print(d)
        sys.exit()
    for i in range(len(w)):
        for c in 'abcdefghijklmnopqrstuvwxyz':
            nw = w[:i] + c + w[i + 1:]
            if nw in words and nw not in seen:
                seen.add(nw)
                q.append((nw, d + 1))
print(0)
`,
  },
};

module.exports = { REFERENCE_SOLUTIONS };
