const { TYPES, usesType } = require('./types');

// Kept on ONE line so the user's code starts on line 2 (error line numbers stay readable).
const PRELUDE =
  'function ListNode(val, next) { this.val = (val === undefined ? 0 : val); this.next = (next === undefined ? null : next); } ' +
  'function TreeNode(val, left, right) { this.val = (val === undefined ? 0 : val); this.left = (left === undefined ? null : left); this.right = (right === undefined ? null : right); }\n';

const DRIVER = `
;(function __rl_main() {
  const __rl_toList = (v) => { const head = new ListNode(); let cur = head; for (const x of v) { cur.next = new ListNode(x); cur = cur.next; } return head.next; };
  const __rl_toTree = (v) => {
    if (!v.length || v[0] === null) return null;
    const root = new TreeNode(v[0]); const q = [root]; let i = 1, h = 0;
    while (h < q.length && i < v.length) {
      const n = q[h++];
      if (i < v.length && v[i] !== null) { n.left = new TreeNode(v[i]); q.push(n.left); } i++;
      if (i < v.length && v[i] !== null) { n.right = new TreeNode(v[i]); q.push(n.right); } i++;
    }
    return root;
  };
  const __rl_conv = (v, t) => (t === 'ListNode' ? __rl_toList(v) : t === 'TreeNode' ? __rl_toTree(v) : v);
  const __rl_ser = (v) => {
    if (v instanceof ListNode) {
      const out = []; let steps = 0;
      while (v) { out.push(v.val); v = v.next; if (++steps > 200000) throw new Error('returned linked list is too long or has a cycle'); }
      return out;
    }
    if (v instanceof TreeNode) {
      const out = []; const q = [v]; let h = 0;
      while (h < q.length) { const n = q[h++]; if (n === null) { out.push(null); continue; } out.push(n.val); q.push(n.left); q.push(n.right); }
      while (out.length && out[out.length - 1] === null) out.pop();
      return out;
    }
    if (Array.isArray(v)) return v.map(__rl_ser);
    if (v === undefined) return null;
    return v;
  };
  const lines = require('fs').readFileSync(0, 'utf8').split('\\n');
  const args = __RL_TYPES.map((t, i) => __rl_conv(JSON.parse(lines[i]), t));
  let fn = null;
  try { fn = eval(__RL_FN); } catch (e) { fn = null; }
  if (typeof fn !== 'function' && typeof Solution === 'function') {
    const sol = new Solution(); fn = sol[__RL_FN] && sol[__RL_FN].bind(sol);
  }
  if (typeof fn !== 'function') throw new Error('Function ' + __RL_FN + ' was not found. Keep the name from the starter code.');
  let result = fn(...args);
  if (__RL_OUT !== null) result = args[__RL_OUT];
  if ((result === null || result === undefined) && (__RL_RET === 'ListNode' || __RL_RET === 'TreeNode')) result = []; // empty list/tree is [] in LeetCode format
  process.stdout.write('\\n__RL_RESULT__ ' + JSON.stringify(__rl_ser(result)) + '\\n');
})();
`;

function build(userCode, sig) {
  const types = sig.params.map((p) => p.type);
  const outIdx = sig.returnType === 'void' ? sig.params.findIndex((p) => p.name === sig.outputParam) : null;
  const source =
    PRELUDE +
    userCode.replace(/\s+$/, '') +
    '\n' +
    `const __RL_TYPES = ${JSON.stringify(types)}; const __RL_FN = ${JSON.stringify(sig.functionName)}; const __RL_RET = ${JSON.stringify(sig.returnType)}; const __RL_OUT = ${
      outIdx === null ? 'null' : outIdx
    };` +
    DRIVER;
  return { source, lineOffset: 1 };
}

function starter(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode')) {
    lines.push(
      '/**',
      ' * Definition for singly-linked list.',
      ' * function ListNode(val, next) {',
      ' *     this.val = (val===undefined ? 0 : val)',
      ' *     this.next = (next===undefined ? null : next)',
      ' * }',
      ' */'
    );
  }
  if (usesType(sig, 'TreeNode')) {
    lines.push(
      '/**',
      ' * Definition for a binary tree node.',
      ' * function TreeNode(val, left, right) {',
      ' *     this.val = (val===undefined ? 0 : val)',
      ' *     this.left = (left===undefined ? null : left)',
      ' *     this.right = (right===undefined ? null : right)',
      ' * }',
      ' */'
    );
  }
  lines.push('/**');
  for (const p of sig.params) lines.push(` * @param {${TYPES[p.type].js}} ${p.name}`);
  lines.push(
    sig.returnType === 'void'
      ? ` * @return {void} Do not return anything, modify ${sig.outputParam} in-place instead.`
      : ` * @return {${TYPES[sig.returnType].js}}`,
    ' */',
    `var ${sig.functionName} = function(${sig.params.map((p) => p.name).join(', ')}) {`,
    '    ',
    '};',
    ''
  );
  return lines.join('\n');
}

module.exports = { build, starter };
