const { TYPES, usesType } = require('./types');

// Everything the user's code may rely on without importing it (same as LeetCode).
const PRELUDE = `import sys, json, math, heapq, bisect, itertools, functools, collections, string, re
from typing import *
from collections import *
from functools import lru_cache, cache, reduce
from heapq import heappush, heappop, heapify, nlargest, nsmallest
from bisect import bisect_left, bisect_right, insort
from math import inf, gcd, sqrt, ceil, floor, log2
sys.setrecursionlimit(200000)
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right
`;

const DRIVER = `
def __rl_to_list(v):
    head = cur = ListNode()
    for x in v:
        cur.next = ListNode(x)
        cur = cur.next
    return head.next
def __rl_to_tree(v):
    if not v or v[0] is None:
        return None
    root = TreeNode(v[0]); q = deque([root]); i = 1
    while q and i < len(v):
        node = q.popleft()
        if i < len(v) and v[i] is not None:
            node.left = TreeNode(v[i]); q.append(node.left)
        i += 1
        if i < len(v) and v[i] is not None:
            node.right = TreeNode(v[i]); q.append(node.right)
        i += 1
    return root
def __rl_conv(v, t):
    if t == 'ListNode': return __rl_to_list(v)
    if t == 'TreeNode': return __rl_to_tree(v)
    if t == 'double': return float(v)
    return v
def __rl_ser(v):
    if isinstance(v, ListNode):
        out, seen = [], 0
        while v is not None:
            out.append(v.val); v = v.next; seen += 1
            if seen > 200000: raise RuntimeError('returned linked list is too long or has a cycle')
        return out
    if isinstance(v, TreeNode):
        out, q = [], deque([v])
        while q:
            n = q.popleft()
            if n is None: out.append(None); continue
            out.append(n.val); q.append(n.left); q.append(n.right)
        while out and out[-1] is None: out.pop()
        return out
    if isinstance(v, (list, tuple)): return [__rl_ser(x) for x in v]
    if isinstance(v, float) and v.is_integer(): return v
    return v
def __rl_main():
    lines = sys.stdin.read().split('\\n')
    args = [__rl_conv(json.loads(lines[i]), t) for i, t in enumerate(__RL_TYPES)]
    sol = Solution()
    result = getattr(sol, __RL_FN)(*args)
    if __RL_OUT is not None: result = args[__RL_OUT]
    if result is None and __RL_RET in ('ListNode', 'TreeNode'): result = []  # empty list/tree is [] in LeetCode format
    sys.stdout.flush()
    sys.stdout.write('\\n__RL_RESULT__ ' + json.dumps(__rl_ser(result), separators=(',', ':')) + '\\n')
__rl_main()
`;

function build(userCode, sig) {
  const types = sig.params.map((p) => p.type);
  const outIdx = sig.returnType === 'void' ? sig.params.findIndex((p) => p.name === sig.outputParam) : null;
  const source =
    PRELUDE +
    userCode.replace(/\s+$/, '') +
    '\n' +
    `__RL_TYPES = ${JSON.stringify(types)}\n__RL_FN = ${JSON.stringify(sig.functionName)}\n__RL_RET = ${JSON.stringify(sig.returnType)}\n__RL_OUT = ${
      outIdx === null ? 'None' : outIdx
    }\n` +
    DRIVER;
  return { source, lineOffset: PRELUDE.split('\n').length - 1 };
}

function starter(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode')) {
    lines.push(
      '# Definition for singly-linked list.',
      '# class ListNode:',
      '#     def __init__(self, val=0, next=None):',
      '#         self.val = val',
      '#         self.next = next'
    );
  }
  if (usesType(sig, 'TreeNode')) {
    lines.push(
      '# Definition for a binary tree node.',
      '# class TreeNode:',
      '#     def __init__(self, val=0, left=None, right=None):',
      '#         self.val = val',
      '#         self.left = left',
      '#         self.right = right'
    );
  }
  const params = sig.params.map((p) => `${p.name}: ${TYPES[p.type].py}`).join(', ');
  lines.push(
    'class Solution:',
    `    def ${sig.functionName}(self, ${params}) -> ${TYPES[sig.returnType].py}:`,
    sig.returnType === 'void'
      ? `        """Do not return anything, modify ${sig.outputParam} in-place instead."""`
      : '        pass',
    ''
  );
  return lines.join('\n');
}

module.exports = { build, starter };
