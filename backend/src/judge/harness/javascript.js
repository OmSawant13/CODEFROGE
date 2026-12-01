const { TYPES, usesType, isDesign, visibleParams } = require('./types');

// Kept on ONE line so the user's code starts on line 2 (error line numbers stay readable).
function prelude(sig) {
  let p =
    'function ListNode(val, next) { this.val = (val === undefined ? 0 : val); this.next = (next === undefined ? null : next); } ' +
    'function TreeNode(val, left, right) { this.val = (val === undefined ? 0 : val); this.left = (left === undefined ? null : left); this.right = (right === undefined ? null : right); }';
  if (usesType(sig, 'GraphNode')) {
    p += ' function _Node(val, neighbors) { this.val = val === undefined ? 0 : val; this.neighbors = neighbors === undefined ? [] : neighbors; }';
  }
  return `${p}\n`;
}

const DRIVER = `
;(function __rl_main() {
  const S = __RL_SPEC;
  const tree = (v) => {
    if (!v.length || v[0] === null) return null;
    const root = new TreeNode(v[0]); const q = [root]; let i = 1, h = 0;
    while (h < q.length && i < v.length) {
      const n = q[h++];
      if (i < v.length && v[i] !== null) { n.left = new TreeNode(v[i]); q.push(n.left); } i++;
      if (i < v.length && v[i] !== null) { n.right = new TreeNode(v[i]); q.push(n.right); } i++;
    }
    return root;
  };
  const list = (v) => { const ns = v.map((x) => new ListNode(x)); for (let i = 0; i + 1 < ns.length; i++) ns[i].next = ns[i + 1]; return ns; };
  const find = (root, val) => { const st = [root]; while (st.length) { const n = st.pop(); if (!n) continue; if (n.val === val) return n; st.push(n.right, n.left); } return null; };
  const ser = (v, t) => {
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
    if ((v === null || v === undefined) && (t === 'ListNode' || t === 'TreeNode' || t === 'GraphNode')) return [];
    if (Array.isArray(v)) return v.map((x) => ser(x));
    if (v === undefined) return null;
    return v;
  };
  const conv = (t, v) => (t === 'ListNode' ? (list(v)[0] || null) : t === 'TreeNode' ? tree(v) : v);
  const emit = (value) => process.stdout.write('\\n__RL_RESULT__ ' + JSON.stringify(value) + '\\n');
  const lines = require('fs').readFileSync(0, 'utf8').split('\\n');

  if (S.kind === 'design') {
    const ops = JSON.parse(lines[0]), argss = JSON.parse(lines[1]);
    const Cls = eval(S.className); const methods = {}; for (const m of S.methods) methods[m.name] = m;
    let obj = null; const out = [];
    ops.forEach((op, k) => {
      const a = argss[k];
      if (op === S.className) { obj = new Cls(...(S.constructorParams || []).map((p, i) => conv(p.type, a[i]))); out.push(null); return; }
      const m = methods[op];
      const r = obj[op](...m.params.map((p, i) => conv(p.type, a[i])));
      out.push(m.returnType === 'void' ? null : ser(r, m.returnType));
    });
    emit(out); return;
  }

  const vals = {}, nodes = {}, graph = new Set();
  S.params.forEach((p, i) => {
    const v = JSON.parse(lines[i]);
    if (p.type === 'ListNode') { nodes[p.name] = list(v); vals[p.name] = nodes[p.name][0] || null; }
    else if (p.type === 'TreeNode') vals[p.name] = tree(v);
    else if (p.type === 'ListNode[]') vals[p.name] = v.map((l) => list(l)[0] || null);
    else if (p.type === 'GraphNode') {
      const ns = v.map((_, k) => new _Node(k + 1)); v.forEach((nb, k) => { ns[k].neighbors = nb.map((j) => ns[j - 1]); });
      ns.forEach((n) => graph.add(n)); vals[p.name] = ns[0] || null;
    } else vals[p.name] = v;
  });
  for (const p of S.params) {
    if (p.cycle) { const ns = nodes[p.name], pos = vals[p.cycle]; if (ns.length && pos >= 0 && pos < ns.length) ns[ns.length - 1].next = ns[pos]; }
    if (p.joinTo) {
      const j = p.joinTo, ns = nodes[p.name].slice(0, vals[j.keep]), other = nodes[j.list], at = vals[j.at];
      const target = at < other.length ? other[at] : null;
      for (let i = 0; i + 1 < ns.length; i++) ns[i].next = ns[i + 1];
      if (ns.length) ns[ns.length - 1].next = target;
      vals[p.name] = ns.length ? ns[0] : target;
    }
    if (p.type === 'TreeNodeRef') vals[p.name] = find(vals[p.in], vals[p.name]);
  }
  const args = S.params.filter((p) => !p.hidden).map((p) => vals[p.name]);

  let fn = null;
  if (S.api === 'isBadVersion') {
    const bad = vals[S.apiParam];
    fn = solution((version) => version >= bad);
  } else {
    try { fn = eval(S.functionName); } catch (e) { fn = null; }
    if (typeof fn !== 'function' && typeof Solution === 'function') { const sol = new Solution(); fn = sol[S.functionName] && sol[S.functionName].bind(sol); }
  }
  if (typeof fn !== 'function') throw new Error('Function ' + S.functionName + ' was not found. Keep the name from the starter code.');
  let result = fn(...args);
  if (S.returnType === 'void') result = vals[S.outputParam];

  let out;
  if (S.returnAs === 'val') out = result ? result.val : null;
  else if (S.returnAs === 'index') { out = result ? nodes[S.indexIn].indexOf(result) : -1; if (out === -1 && result) out = 'returned a node that is not in the list'; }
  else if (S.returnType === 'GraphNode') {
    if (!result) out = [];
    else {
      const order = [], seen = new Set([result]), q = [result]; let h = 0;
      while (h < q.length) { const n = q[h++]; order.push(n); for (const m of n.neighbors) if (!seen.has(m)) { seen.add(m); q.push(m); } }
      out = order.some((n) => graph.has(n)) ? 'returned the original nodes instead of a copy'
        : order.sort((a, b) => a.val - b.val).map((n) => n.neighbors.map((m) => m.val));
    }
  } else out = ser(result, S.returnType);
  if (S.alsoReturnParam) out = [out, ser(vals[S.alsoReturnParam])];
  emit(out);
})();
`;

function build(userCode, sig) {
  const source = `${prelude(sig)}${userCode.replace(/\s+$/, '')}\nconst __RL_SPEC = ${JSON.stringify(sig)};${DRIVER}`;
  return { source, lineOffset: 1 };
}

const jsType = (t) => TYPES[t].js;

function commentDefs(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode') || usesType(sig, 'ListNode[]')) {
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
  if (usesType(sig, 'TreeNode') || usesType(sig, 'TreeNodeRef')) {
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
  if (usesType(sig, 'GraphNode')) {
    lines.push(
      '/**',
      ' * // Definition for a _Node.',
      ' * function _Node(val, neighbors) {',
      ' *    this.val = val === undefined ? 0 : val;',
      ' *    this.neighbors = neighbors === undefined ? [] : neighbors;',
      ' * };',
      ' */'
    );
  }
  if (lines.length) lines.push('');
  return lines;
}

function starter(sig) {
  const lines = commentDefs(sig);
  if (isDesign(sig)) {
    const ctor = sig.constructorParams || [];
    lines.push('/**');
    for (const p of ctor) lines.push(` * @param {${jsType(p.type)}} ${p.name}`);
    lines.push(' */', `var ${sig.className} = function(${ctor.map((p) => p.name).join(', ')}) {`, '    ', '};', '');
    for (const m of sig.methods) {
      lines.push('/**');
      for (const p of m.params) lines.push(` * @param {${jsType(p.type)}} ${p.name}`);
      lines.push(
        ` * @return {${jsType(m.returnType)}}`,
        ' */',
        `${sig.className}.prototype.${m.name} = function(${m.params.map((p) => p.name).join(', ')}) {`,
        '    ',
        '};',
        ''
      );
    }
    return lines.join('\n');
  }
  if (sig.api === 'isBadVersion') {
    lines.push(
      '/**',
      ' * Definition for isBadVersion()',
      ' *',
      ' * @param {integer} version number',
      ' * @return {boolean} whether the version is bad',
      ' * isBadVersion = function(version) {',
      ' *     ...',
      ' * };',
      ' */',
      '',
      '/**',
      ' * @param {function} isBadVersion()',
      ' * @return {function}',
      ' */',
      'var solution = function(isBadVersion) {',
      '    /**',
      '     * @param {integer} n Total versions',
      '     * @return {integer} The first bad version',
      '     */',
      '    return function(n) {',
      '        ',
      '    };',
      '};',
      ''
    );
    return lines.join('\n');
  }
  const params = visibleParams(sig);
  lines.push('/**');
  for (const p of params) lines.push(` * @param {${jsType(p.type)}} ${p.name}`);
  lines.push(
    sig.returnType === 'void'
      ? ` * @return {void} Do not return anything, modify ${sig.outputParam} in-place instead.`
      : ` * @return {${jsType(sig.returnType)}}`,
    ' */',
    `var ${sig.functionName} = function(${params.map((p) => p.name).join(', ')}) {`,
    '    ',
    '};',
    ''
  );
  return lines.join('\n');
}

module.exports = { build, starter };
