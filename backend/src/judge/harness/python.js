const { TYPES, usesType, isDesign, visibleParams } = require('./types');

// Everything the user's code may rely on without importing it (same as LeetCode).
const BASE_PRELUDE = `import sys, json, math, heapq, bisect, itertools, functools, collections, string, re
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

// Only added when a problem uses graph nodes, so users can still name their own classes Node.
const GRAPH_PRELUDE = `class Node:
    def __init__(self, val=0, neighbors=None):
        self.val = val
        self.neighbors = neighbors if neighbors is not None else []
`;

const API_PRELUDE = {
  isBadVersion: `__rl_bad_version = 0
def isBadVersion(version: int) -> bool:
    return version >= __rl_bad_version
`,
};

// The driver is data-driven: the spec (params, return type, options) is embedded as JSON.
const DRIVER = `
def __rl_tree(v):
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
def __rl_graph(adj):
    if not adj: return None, []
    nodes = [Node(i + 1) for i in range(len(adj))]
    for i, nb in enumerate(adj): nodes[i].neighbors = [nodes[j - 1] for j in nb]
    return nodes[0], nodes
def __rl_find(root, val):
    stack = [root]
    while stack:
        n = stack.pop()
        if n is None: continue
        if n.val == val: return n
        stack.append(n.right); stack.append(n.left)
    return None
def __rl_ser(v, t=None):
    if isinstance(v, ListNode):
        out, steps = [], 0
        while v is not None:
            out.append(v.val); v = v.next; steps += 1
            if steps > 200000: raise RuntimeError('returned linked list is too long or has a cycle')
        return out
    if isinstance(v, TreeNode):
        out, q = [], deque([v])
        while q:
            n = q.popleft()
            if n is None: out.append(None); continue
            out.append(n.val); q.append(n.left); q.append(n.right)
        while out and out[-1] is None: out.pop()
        return out
    if v is None and t in ('ListNode', 'TreeNode', 'GraphNode'): return []
    if isinstance(v, (list, tuple)): return [__rl_ser(x) for x in v]
    return v
def __rl_ser_graph(node, originals):
    if node is None: return []
    seen, order, q = {id(node): node}, [], deque([node])
    while q:
        n = q.popleft(); order.append(n)
        for m in n.neighbors:
            if id(m) not in seen: seen[id(m)] = m; q.append(m)
    if any(id(n) in originals for n in order): return 'returned the original nodes instead of a copy'
    order.sort(key=lambda n: n.val)
    return [[m.val for m in n.neighbors] for n in order]
def __rl_decode(spec, raw):
    vals, nodes, graph = {}, {}, set()
    for p in spec:
        name, t, v = p['name'], p['type'], raw[p['name']]
        if t == 'ListNode':
            ns = [ListNode(x) for x in v]
            for a, b in zip(ns, ns[1:]): a.next = b
            nodes[name] = ns; vals[name] = ns[0] if ns else None
        elif t == 'TreeNode': vals[name] = __rl_tree(v)
        elif t == 'ListNode[]': vals[name] = __rl_conv_args(['ListNode'] * len(v), v)
        elif t == 'GraphNode':
            vals[name], ns = __rl_graph(v); graph.update(id(n) for n in ns)
        elif t == 'double': vals[name] = float(v)
        else: vals[name] = v
    for p in spec:
        name = p['name']
        if p.get('cycle'):
            pos, ns = vals[p['cycle']], nodes[name]
            if ns and 0 <= pos < len(ns): ns[-1].next = ns[pos]
        if p.get('joinTo'):
            j = p['joinTo']; ns = nodes[name][:vals[j['keep']]]; other = nodes[j['list']]; at = vals[j['at']]
            target = other[at] if at < len(other) else None
            for a, b in zip(ns, ns[1:]): a.next = b
            if ns: ns[-1].next = target
            vals[name] = ns[0] if ns else target
        if p['type'] == 'TreeNodeRef': vals[name] = __rl_find(vals[p['in']], vals[name])
    return vals, nodes, graph
def __rl_out(result, ret, opts, nodes, graph):
    how = opts.get('returnAs')
    if how == 'val': return None if result is None else result.val
    if how == 'index':
        if result is None: return -1
        for i, n in enumerate(nodes[opts['indexIn']]):
            if n is result: return i
        return 'returned a node that is not in the list'
    if ret == 'GraphNode': return __rl_ser_graph(result, graph)
    if ret == 'double' and result is not None: return float(result)
    return __rl_ser(result, ret)
def __rl_emit(value):
    sys.stdout.flush()
    sys.stdout.write('\\n__RL_RESULT__ ' + json.dumps(value, separators=(',', ':')) + '\\n')
def __rl_conv_args(types, args):
    out = []
    for t, v in zip(types, args):
        if t == 'ListNode':
            head = cur = ListNode()
            for x in v: cur.next = ListNode(x); cur = cur.next
            out.append(head.next)
        elif t == 'TreeNode': out.append(__rl_tree(v))
        elif t == 'double': out.append(float(v))
        else: out.append(v)
    return out
def __rl_main():
    lines = sys.stdin.read().split('\\n')
    S = __RL_SPEC
    if S.get('kind') == 'design':
        ops, argss = json.loads(lines[0]), json.loads(lines[1])
        cls, obj, out = globals()[S['className']], None, []
        methods = {m['name']: m for m in S['methods']}
        for op, a in zip(ops, argss):
            if op == S['className']:
                obj = cls(*__rl_conv_args([p['type'] for p in S.get('constructorParams', [])], a)); out.append(None)
            else:
                m = methods[op]
                r = getattr(obj, op)(*__rl_conv_args([p['type'] for p in m['params']], a))
                out.append(None if m['returnType'] == 'void' else __rl_ser(r, m['returnType']))
        __rl_emit(out); return
    raw = {p['name']: json.loads(lines[i]) for i, p in enumerate(S['params'])}
    vals, nodes, graph = __rl_decode(S['params'], raw)
    if S.get('api') == 'isBadVersion':
        globals()['__rl_bad_version'] = vals[S['apiParam']]
    args = [vals[p['name']] for p in S['params'] if not p.get('hidden')]
    result = getattr(Solution(), S['functionName'])(*args)
    if S['returnType'] == 'void': result = vals[S['outputParam']]
    value = __rl_out(result, S['returnType'], S, nodes, graph)
    if S.get('alsoReturnParam'): value = [value, __rl_ser(vals[S['alsoReturnParam']])]
    __rl_emit(value)
__rl_main()
`;

function prelude(sig) {
  let p = BASE_PRELUDE;
  if (usesType(sig, 'GraphNode')) p += GRAPH_PRELUDE;
  if (sig.api && API_PRELUDE[sig.api]) p += API_PRELUDE[sig.api];
  return p;
}

function build(userCode, sig) {
  const pre = prelude(sig);
  const source = `${pre}${userCode.replace(/\s+$/, '')}\n__RL_SPEC = json.loads(${JSON.stringify(JSON.stringify(sig))})\n${DRIVER}`;
  return { source, lineOffset: pre.split('\n').length - 1 };
}

const hint = (t) => TYPES[t].py;

function commentDefs(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode') || usesType(sig, 'ListNode[]')) {
    lines.push(
      '# Definition for singly-linked list.',
      '# class ListNode:',
      '#     def __init__(self, val=0, next=None):',
      '#         self.val = val',
      '#         self.next = next'
    );
  }
  if (usesType(sig, 'TreeNode') || usesType(sig, 'TreeNodeRef')) {
    lines.push(
      '# Definition for a binary tree node.',
      '# class TreeNode:',
      '#     def __init__(self, val=0, left=None, right=None):',
      '#         self.val = val',
      '#         self.left = left',
      '#         self.right = right'
    );
  }
  if (usesType(sig, 'GraphNode')) {
    lines.push(
      '# Definition for a graph node.',
      '# class Node:',
      '#     def __init__(self, val=0, neighbors=None):',
      '#         self.val = val',
      '#         self.neighbors = neighbors if neighbors is not None else []'
    );
  }
  if (sig.api === 'isBadVersion') {
    lines.push('# The isBadVersion API is already defined for you.', '# def isBadVersion(version: int) -> bool:');
  }
  if (lines.length) lines.push('');
  return lines;
}

function starter(sig) {
  const lines = commentDefs(sig);
  if (isDesign(sig)) {
    const ctor = (sig.constructorParams || []).map((p) => `, ${p.name}: ${hint(p.type)}`).join('');
    lines.push(`class ${sig.className}:`, '', `    def __init__(self${ctor}):`, '        pass', '');
    for (const m of sig.methods) {
      const ps = m.params.map((p) => `, ${p.name}: ${hint(p.type)}`).join('');
      lines.push(`    def ${m.name}(self${ps}) -> ${hint(m.returnType)}:`, '        pass', '');
    }
    return lines.join('\n');
  }
  const params = visibleParams(sig).map((p) => `${p.name}: ${hint(p.type)}`).join(', ');
  lines.push(
    'class Solution:',
    `    def ${sig.functionName}(self${params ? `, ${params}` : ''}) -> ${hint(sig.returnType)}:`,
    sig.returnType === 'void'
      ? `        """Do not return anything, modify ${sig.outputParam} in-place instead."""`
      : '        pass',
    ''
  );
  return lines.join('\n');
}

module.exports = { build, starter };
