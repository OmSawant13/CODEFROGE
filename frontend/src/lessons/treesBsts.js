/*
 * Lesson: Binary trees and BSTs (12 LPA, plan Days 37-41).
 * DFS & BFS traversals, the universal bottom-up pattern, BST ordering vs general LCA,
 * carrying values down vs bubbling height up (diameter), range validation and tree reconstruction.
 */
import { P, arr, tree, vars, text, opts, parseList, parseNumber, listText } from './_kit.js';

// Heap-indexed trees for compact TreeView rendering (children of i: 2i+1, 2i+2).
const SAMPLE_TREE = [4, 2, 7, 1, 3, 6, 9];

// ---------- Day 37 ----------

const INORDER_CODE = [
  'def inorder(node):',
  '    if not node: return',
  '    inorder(node.left)        # L',
  '    out.append(node.val)      # Root',
  '    inorder(node.right)       # R',
];
function simulateInorder(vals) {
  // Support compact up-to-7 heap array
  const t = [...vals];
  const out = [];
  const marks = {};
  const notes = {};
  const f = [{ line: 0, say: 'Inorder visits Left subtree, then current Root, then Right subtree. Watch a BST come out SORTED.', views: [tree(t, { label: 'binary tree' }), arr(out, { label: 'out' })] }];
  let asked = false;
  function go(i) {
    if (i >= t.length || t[i] === null || t[i] === undefined) return;
    marks[i] = 'current';
    f.push({ line: 2, say: `At ${t[i]}: go left first.`, views: [tree(t, { label: 'binary tree', marks: { ...marks }, notes: { ...notes } }), arr(out, { label: 'out' })] });
    go(2 * i + 1);
    if (!asked && out.length >= 2) {
      asked = true;
      f.push({
        line: 3,
        say: `Finished left subtree of ${t[i]}.`,
        views: [tree(t, { label: 'binary tree', marks: { ...marks, [i]: 'current' }, notes: { ...notes } }), arr(out, { label: 'out' })],
        ask: {
          q: `Which node gets appended next after finishing ${t[i]}'s left side?`,
          options: opts(String(t[i]), 'right child first', 'root of whole tree'),
          answer: String(t[i]),
          why: `In Left-Root-Right order, once Left returns, we record the current node (${t[i]}) BEFORE visiting Right.`,
        },
      });
    }
    out.push(t[i]);
    marks[i] = 'done';
    notes[i] = `#${out.length}`;
    f.push({ line: 3, say: `Record ${t[i]} -> out = [${out.join(', ')}]. Now explore right.`, views: [tree(t, { label: 'binary tree', marks: { ...marks }, notes: { ...notes } }), arr(out, { label: 'out', marks: { [out.length - 1]: 'new' } })] });
    go(2 * i + 2);
  }
  go(0);
  f.push({ line: 0, say: `Inorder traversal: [${out.join(', ')}].`, views: [tree(t, { label: 'visited order', marks, notes }), text(`[${out.join(', ')}]`)] });
  return f;
}

const BFS_CODE = [
  'q = deque([root])',
  'while q:',
  '    level = []',
  '    for _ in range(len(q)):       # lock in THIS level size!',
  '        node = q.popleft()',
  '        level.append(node.val)',
  '        if node.left:  q.append(node.left)',
  '        if node.right: q.append(node.right)',
  '    out.append(level)',
];
function simulateLevelOrder(vals) {
  const t = [...vals];
  const f = [{ line: 0, say: 'Put root in a FIFO queue. The secret to grouping by levels is reading `len(q)` BEFORE the inner loop pushes children.', views: [tree(t, { label: 'tree' }), arr([t[0]], { label: 'queue' })] }];
  const q = [0];
  const levels = [];
  const marks = {};
  let lvl = 0;
  let asked = false;
  while (q.length) {
    const sz = q.length;
    const cur = [];
    if (!asked && lvl === 1) {
      asked = true;
      f.push({
        line: 3,
        say: `Start of level ${lvl}: queue currently holds [${q.map((i) => t[i]).join(', ')}] (size ${sz}).`,
        views: [tree(t, { label: 'tree', marks: { ...marks } }), arr(q.map((i) => t[i]), { label: 'queue' }), vars({ level: lvl, sz })],
        ask: {
          q: `Why do we loop \`for _ in range(len(q))\` instead of \`while q\`?`,
          options: opts('so newly pushed children wait for the NEXT level', 'to reverse each level', 'to avoid using a queue'),
          answer: 'so newly pushed children wait for the NEXT level',
          why: `Capturing size = ${sz} freezes the boundary of level ${lvl}. Children appended inside the loop stay in the queue for level ${lvl + 1}.`,
        },
      });
    }
    for (let k = 0; k < sz; k += 1) {
      const idx = q.shift();
      cur.push(t[idx]);
      marks[idx] = 'done';
      const l = 2 * idx + 1;
      const r = 2 * idx + 2;
      if (l < t.length && t[l] !== null && t[l] !== undefined) q.push(l);
      if (r < t.length && t[r] !== null && t[r] !== undefined) q.push(r);
    }
    levels.push(`[${cur.join(',')}]`);
    f.push({ line: 8, say: `Level ${lvl} done -> [${cur.join(', ')}]. Queue for next level: [${q.map((i) => t[i]).join(', ')}].`, views: [tree(t, { label: 'tree', marks: { ...marks } }), arr(q.map((i) => t[i]), { label: 'queue' }), arr(levels, { label: 'levels', showIndex: false })] });
    lvl += 1;
  }
  f.push({ line: 1, say: `All levels collected: ${levels.join(' ')}.`, views: [text(levels.join('  '))] });
  return f;
}

// ---------- Day 38 ----------

const DEPTH_CODE = [
  'def maxDepth(root):',
  '    if not root: return 0',
  '    left = maxDepth(root.left)',
  '    right = maxDepth(root.right)',
  '    return 1 + max(left, right)',
];
function simulateMaxDepth(vals) {
  const t = [...vals];
  const marks = {};
  const notes = {};
  const f = [{ line: 0, say: 'Trust recursion: each node asks left for its depth, right for its depth, and returns 1 + max(left, right).', views: [tree(t, { label: 'binary tree' })] }];
  let asked = false;
  function go(i) {
    if (i >= t.length || t[i] === null || t[i] === undefined) return 0;
    marks[i] = 'current';
    f.push({ line: 2, say: `At ${t[i]}: ask left and right children for their max depth.`, views: [tree(t, { label: 'binary tree', marks: { ...marks }, notes: { ...notes } })] });
    const l = go(2 * i + 1);
    const r = go(2 * i + 2);
    const h = 1 + Math.max(l, r);
    marks[i] = 'done';
    notes[i] = `d=${h}`;
    if (!asked && i === 0 && t.length >= 3) {
      asked = true;
      f.push({
        line: 4,
        say: `Root ${t[0]} received left depth = ${l}, right depth = ${r}.`,
        views: [tree(t, { label: 'binary tree', marks: { ...marks }, notes: { ...notes } }), vars({ left: l, right: r })],
        ask: { q: `Left returned ${l} and right returned ${r}. What does root ${t[0]} return?`, options: opts(h, l + r, Math.max(l, r)), answer: String(h), why: `Height includes the root edge/node itself: 1 + max(${l}, ${r}) = ${h}.` },
      });
    } else {
      f.push({ line: 4, say: `Node ${t[i]}: 1 + max(${l}, ${r}) = ${h}.`, views: [tree(t, { label: 'binary tree', marks: { ...marks }, notes: { ...notes } })] });
    }
    return h;
  }
  const ans = go(0);
  f.push({ line: 4, say: `Tree max depth = ${ans}.`, views: [tree(t, { label: 'heights bottom-up', marks, notes }), text(`Max depth: ${ans}`)] });
  return f;
}

// ---------- Day 39 ----------

const BST_SEARCH_CODE = [
  'while root and root.val != val:',
  '    root = root.left if val < root.val else root.right',
  'return root',
];
function simulateBstSearch(target) {
  const t = [8, 4, 12, 2, 6, 10, 14];
  let idx = 0;
  const marks = {};
  const f = [{ line: 0, say: `BST invariant: every left value < node < every right value. Search for ${target} by discarding half the tree at every node.`, views: [tree(t, { label: `BST (target = ${target})`, marks: { 0: 'current' } })] }];
  let asked = false;
  while (idx < t.length) {
    const v = t[idx];
    if (v === target) {
      marks[idx] = 'new';
      f.push({ line: 2, say: `Found ${target} at node ${v}!`, views: [tree(t, { label: 'BST', marks }), text(`Found node ${v}`)] });
      return f;
    }
    const left = target < v;
    if (!asked) {
      asked = true;
      f.push({
        line: 1,
        say: `Currently at ${v}, looking for ${target}.`,
        views: [tree(t, { label: `BST (target = ${target})`, marks: { ...marks, [idx]: 'current' } })],
        ask: {
          q: `${target} ${left ? '<' : '>'} ${v}. Which child do we walk to?`,
          options: opts(left ? 'left child' : 'right child', left ? 'right child' : 'left child'),
          answer: left ? 'left child' : 'right child',
          why: left ? `Everything in the right subtree of ${v} is > ${v}, so ${target} can only live on the left.` : `Everything in the left subtree is < ${v}, so ${target} can only live on the right.`,
        },
      });
    }
    marks[idx] = 'done';
    idx = left ? 2 * idx + 1 : 2 * idx + 2;
    if (idx < t.length) {
      marks[idx] = 'current';
      f.push({ line: 1, say: `Step ${left ? 'left' : 'right'} to ${t[idx]}.`, views: [tree(t, { label: 'BST', marks: { ...marks } })] });
    }
  }
  f.push({ line: 2, say: `Fell off a null child: ${target} is not in the BST.`, views: [tree(t, { label: 'BST', marks }), text('Not found (null)')] });
  return f;
}

// ---------- Day 40 & Day 41 ----------

const VALID_CODE = [
  'def valid(node, lo, hi):',
  '    if not node: return True',
  '    if not (lo < node.val < hi): return False',
  '    return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)',
];
function simulateValidateBst(vals) {
  const t = [...vals];
  const marks = {};
  const notes = {};
  const fmt = (x) => (x === -Infinity ? '-∞' : x === Infinity ? '+∞' : x);
  const f = [{ line: 0, say: 'Pass an allowed open range (lo, hi) DOWN to every node. Going left caps hi = node.val; going right raises lo = node.val.', views: [tree(t, { label: 'candidate BST' })] }];
  let asked = false;
  function go(i, lo, hi) {
    if (i >= t.length || t[i] === null || t[i] === undefined) return true;
    const v = t[i];
    notes[i] = `(${fmt(lo)},${fmt(hi)})`;
    const ok = v > lo && v < hi;
    if (!ok) {
      marks[i] = 'bad';
      f.push({ line: 2, say: `VIOLATION at ${v}: must lie strictly inside (${fmt(lo)}, ${fmt(hi)})!`, views: [tree(t, { label: 'BST check', marks: { ...marks }, notes: { ...notes } })] });
      return false;
    }
    marks[i] = 'done';
    if (!asked && i > 0 && i % 2 === 0) {
      asked = true;
      f.push({
        line: 3,
        say: `Node ${v} fits inside (${fmt(lo)}, ${fmt(hi)}).`,
        views: [tree(t, { label: 'BST check', marks: { ...marks, [i]: 'current' }, notes: { ...notes } })],
        ask: {
          q: `If ${v} now steps into its LEFT child, what upper bound hi must that left child obey?`,
          options: opts(String(v), fmt(hi), fmt(lo)),
          answer: String(v),
          why: `Anything in ${v}'s left subtree must be strictly less than ${v}, so the range tightens to (${fmt(lo)}, ${v}).`,
        },
      });
    } else {
      f.push({ line: 2, say: `Node ${v} sits strictly inside (${fmt(lo)}, ${fmt(hi)}): ok.`, views: [tree(t, { label: 'BST check', marks: { ...marks }, notes: { ...notes } })] });
    }
    return go(2 * i + 1, lo, v) && go(2 * i + 2, v, hi);
  }
  const ans = go(0, -Infinity, Infinity);
  f.push({ line: 3, say: ans ? 'Every node respected its ancestor range: valid BST!' : 'Found a node violating an ancestor range: NOT a valid BST!', views: [tree(t, { label: 'BST check', marks, notes }), text(ans ? 'true (valid BST)' : 'false (invalid BST)')] });
  return f;
}

// ---------- syntax ----------

const SYN_TREES = {
  type: 'syntax',
  title: 'Tree DFS & Level-order BFS in your language',
  code: {
    py: ['def dfs(root):', '    if not root: return 0', '    return 1 + max(dfs(root.left), dfs(root.right))', '', 'q = deque([root]) if root else deque()', 'while q:', '    for _ in range(len(q)):', '        cur = q.popleft()'],
    java: ['int maxDepth(TreeNode root) {', '    if (root == null) return 0;', '    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));', '}', 'Queue<TreeNode> q = new ArrayDeque<>();', 'if (root != null) q.offer(root);', 'while (!q.isEmpty()) {', '    for (int sz = q.size(); sz > 0; sz--) { TreeNode cur = q.poll(); }', '}'],
    cpp: ['int maxDepth(TreeNode* root) {', '    if (!root) return 0;', '    return 1 + max(maxDepth(root->left), maxDepth(root->right));', '}', 'queue<TreeNode*> q;', 'if (root) q.push(root);', 'while (!q.empty()) {', '    for (int sz = q.size(); sz > 0; --sz) { auto cur = q.front(); q.pop(); }', '}'],
    js: ['function maxDepth(root) {', '  if (!root) return 0;', '  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));', '}', 'const q = root ? [root] : [];', 'while (q.length) {', '  const next = [];', '  for (const cur of q) { if (cur.left) next.push(cur.left); if (cur.right) next.push(cur.right); }', '}'],
  },
  notes: {
    py: { 3: 'One queue-length snapshot cleanly splits levels.' },
    java: { 7: 'Capture `sz = q.size()` before adding children inside the loop!' },
    cpp: { 7: 'Check `!root` before dereferencing `root->left` or `root->val`.' },
    js: { 7: 'Rebuilding `next` per level is `O(n)` total (unlike `q.shift()` in a tight loop!).' },
  },
};

// ---------- the lesson ----------

const TRAVERSALS = P('DFS orders & level-order BFS', [
  {
    type: 'story',
    title: 'Reading a family tree',
    body: [
      'Two ways to tour a tree: dive all the way down one branch before backing up (**DFS**), or sweep floor by floor from top to bottom (**BFS / level order**).',
      '**3 DFS orders:** **Preorder** (visit node *before* children — copies a tree), **Inorder** (left, node, right — reads a BST in sorted order!), **Postorder** (children *before* node — deletes or computes subtree height/diameter bottom-up).',
    ],
    views: [tree(SAMPLE_TREE, { label: 'BST [4,2,7,1,3,6,9] -> Inorder reads 1,2,3,4,6,7,9' })],
    note: 'BST inorder = sorted array',
  },
  {
    type: 'dryrun',
    title: 'Dry run: Inorder traversal',
    intro: 'Try `[4,2,7,1,3,6,9]` or enter 1 to 7 values.',
    code: INORDER_CODE,
    simulate: simulateInorder,
    input: SAMPLE_TREE,
    inputLabel: 'level-order node values (1 to 7 numbers)',
    parseInput: (t) => parseList(t, { min: 1, max: 99, minLen: 1, maxLen: 7 }),
    formatInput: listText,
  },
  {
    type: 'dryrun',
    title: 'Dry run: Level-order BFS',
    intro: 'Watch `len(q)` separate each depth into its own list.',
    code: BFS_CODE,
    simulate: simulateLevelOrder,
    input: [3, 9, 20, null, null, 15, 7],
    inputLabel: 'node values (1 to 7 numbers)',
    parseInput: (t) => parseList(t, { min: 1, max: 99, minLen: 1, maxLen: 7 }),
    formatInput: (v) => v.filter((x) => x !== null).join(', '),
  },
  SYN_TREES,
]);

const UNIVERSAL = P('The universal tree pattern', [
  {
    type: 'explain',
    title: 'Ask left, ask right, combine at root',
    body: [
      'Most binary tree questions have the exact same skeleton: (1) handle `root == null` base case, (2) trust recursion to answer `root.left` and `root.right`, (3) combine them at `root`.',
      '**Same Tree:** `p.val == q.val and same(p.left, q.left) and same(p.right, q.right)`. **Symmetric Tree:** write `mirror(a, b)` that compares `a.left` with `b.right` AND `a.right` with `b.left`!',
    ],
    views: [tree([1, 2, 2, 3, 4, 4, 3], { label: 'symmetric mirror: left.left == right.right', marks: { 3: 'new', 6: 'new' } })],
  },
  {
    type: 'dryrun',
    title: 'Dry run: maximum depth',
    code: DEPTH_CODE,
    simulate: simulateMaxDepth,
    input: [3, 9, 20, 1, 2],
    inputLabel: 'up to 7 node values',
    parseInput: (t) => parseList(t, { min: 1, max: 99, minLen: 1, maxLen: 7 }),
    formatInput: listText,
  },
]);

const LCA_BST = P('LCA & Binary Search Trees', [
  {
    type: 'explain',
    title: 'LCA: any Binary Tree vs a BST',
    body: [
      '**In a general Binary Tree:** if `root` is `null`, `p`, or `q`, return `root`. Recurse into `L = lca(left)` and `R = lca(right)`. If BOTH are non-null, `p` and `q` split across two sides, so `root` is their lowest common ancestor! Otherwise return whichever side is non-null.',
      '**In a BST:** we don\'t even need to search both sides! While `root` exists: if both `p, q < root.val`, step left; if both `p, q > root.val`, step right; the moment they **split** (or one equals `root`), `root` is the LCA in `O(height)` time and `O(1)` space.',
    ],
    code: [
      '# General Binary Tree LCA:',
      'if not root or root == p or root == q: return root',
      'L, R = lca(root.left, p, q), lca(root.right, p, q)',
      'return root if (L and R) else (L or R)',
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: search in a BST',
    intro: 'Fixed BST `[8, 4, 12, 2, 6, 10, 14]`. Type any number `0..20` to trace.',
    code: BST_SEARCH_CODE,
    simulate: simulateBstSearch,
    input: 6,
    inputLabel: 'target number (0 to 20)',
    parseInput: (t) => parseNumber(t, { min: 0, max: 20 }),
    formatInput: (v) => String(v),
  },
]);

const PATHS_DIAMETER = P('Returning height vs tracking a global best', [
  {
    type: 'explain',
    title: 'Path Sum, Two Sum in a BST & Diameter',
    body: [
      '**Path Sum:** carry `target - root.val` **downward**; check `root.left is None and root.right is None and remain == 0` (must end at a LEAF, not a half-child!).',
      '**Diameter of Binary Tree:** the longest path between ANY two nodes might NOT pass through the root! At each node, postorder computes `L` and `R` heights, updates `best = max(best, L + R)` (edges through this bend), and returns `1 + max(L, R)` upward.',
      '**Two Sum IV (BST):** either DFS with a `seen` hash set (`k - val in seen`), or collect sorted inorder and run two pointers.',
    ],
    views: [vars({ 'updates global best': 'L + R', 'returns to parent': '1 + max(L, R)' })],
    note: 'two different jobs per node!',
  },
  {
    type: 'mistake',
    title: 'Returning the diameter instead of the height up the recursion',
    body: [
      'A parent cannot attach a path to a child\'s *bent* diameter (`L + R`); it can only continue straight down ONE leg (`1 + max(L, R)`).',
      'Always separate what a node **updates globally** (`best`) from what it **returns to its parent** (`height`).',
    ],
    wrong: ['return L + R                 # parent cannot connect to both branches!'],
    right: ['best = max(best, L + R); return 1 + max(L, R)'],
  },
]);

const VALIDATION_BUILD = P('Validate BST, Kth smallest & reconstruct', [
  {
    type: 'mistake',
    title: 'Only checking root.left.val < root.val < root.right.val',
    body: [
      'Checking only immediate children fails on `[5, 4, 6, null, null, 3, 7]`: `3 < 6` looks fine locally, yet `3` sits in the right subtree of `5` where EVERY node must be `> 5`!',
      'Pass an explicit `(lo, hi)` interval down from ancestors instead.',
    ],
    wrong: ['return valid(node.left) and node.left.val < node.val   # misses grandchildren!'],
    right: ['return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: validate BST with (lo, hi) bounds',
    intro: 'Default `[5, 1, 6, 0, 2, 3, 7]` catches `3` violating `> 5`! Try valid `[4, 2, 6, 1, 3, 5, 7]` too.',
    code: VALID_CODE,
    simulate: simulateValidateBst,
    input: [5, 1, 6, 0, 2, 3, 7],
    inputLabel: 'level-order values (1 to 7 numbers)',
    parseInput: (t) => parseList(t, { min: 0, max: 99, minLen: 1, maxLen: 7 }),
    formatInput: listText,
  },
  {
    type: 'explain',
    title: 'Kth Smallest & Construct from Preorder + Inorder',
    body: [
      '**Kth Smallest Element in a BST:** iterative inorder traversal using an explicit stack stops on the `k`th pop in `O(H + k)` time without traversing the whole tree.',
      '**Construct Binary Tree from Preorder and Inorder:** `preorder[0]` is ALWAYS the root. Look up `mid = idx_in_inorder[root_val]` using a hash map (`O(1)`): everything left of `mid` in `inorder` belongs to the left subtree (`left_size = mid - in_lo` elements right after `preorder[pre_lo]`), and everything right belongs to the right subtree.',
    ],
    code: [
      '# Construct tree helper (use index map so lookup is O(1)):',
      'root_val = preorder[pre_lo]',
      'mid = in_idx[root_val]',
      'left_sz = mid - in_lo',
      'root.left  = build(pre_lo + 1, pre_lo + left_sz, in_lo, mid - 1)',
      'root.right = build(pre_lo + left_sz + 1, pre_hi, mid + 1, in_hi)',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: tree reconstruction',
    ask: {
      q: 'Why can you reconstruct a unique binary tree from `Preorder + Inorder` (distinct values), while `Preorder` alone is not enough?',
      options: opts('Preorder picks each root; Inorder reveals which nodes go Left vs Right of it', 'Inorder picks the root; Preorder sorts values', 'Preorder omits leaf nodes'),
      answer: 'Preorder picks each root; Inorder reveals which nodes go Left vs Right of it',
      why: 'Preorder gives the root first, and splitting the Inorder array around that root gives the exact size and members of the left vs right subtree.',
    },
  },
]);

export default {
  id: 'binary-trees-and-bsts',
  days: {
    37: [TRAVERSALS],
    38: [UNIVERSAL],
    39: [LCA_BST],
    40: [PATHS_DIAMETER],
    41: [VALIDATION_BUILD],
  },
  uses: {
    'binary-tree-inorder-traversal': 'Left -> Root -> Right (sorted order on a BST)',
    'binary-tree-preorder-traversal': 'Root -> Left -> Right',
    'binary-tree-level-order-traversal': 'BFS queue snapping len(q) per level',
    'maximum-depth-of-binary-tree': '1 + max(leftDepth, rightDepth)',
    'same-tree': 'compare vals and both matching subtrees',
    'symmetric-tree': 'mirror(a.left, b.right) and mirror(a.right, b.left)',
    'lowest-common-ancestor-of-a-binary-tree': 'return root when p and q split across L and R',
    'lowest-common-ancestor-of-a-binary-search-tree': 'walk down until p and q diverge around root',
    'search-in-a-binary-search-tree': 'follow val < root.val left or right in O(H)',
    'two-sum-iv-input-is-a-bst': 'DFS + hash set or sorted inorder two-pointers',
    'path-sum': 'carry remaining sum down and verify at leaves',
    'diameter-of-binary-tree': 'update best = max(best, L + R), return 1 + max(L, R)',
    'validate-binary-search-tree': 'pass narrowing (lo, hi) bounds from ancestors',
    'kth-smallest-element-in-a-bst': 'inorder traversal stopping at element k',
    'construct-binary-tree-from-preorder-and-inorder-traversal': 'preorder gives root, inorder index map splits left/right sizes',
  },
};
