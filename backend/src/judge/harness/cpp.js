const { TYPES, isArrayType, usesType, isDesign, visibleParams } = require('./types');

// Line 1 must stay exactly "#include <bits/stdc++.h>" so the precompiled header is used.
// Everything else is on line 2, so the user's code starts on line 3.
const BASE_LINE2 =
  'using namespace std; ' +
  'struct ListNode { int val; ListNode *next; ListNode() : val(0), next(nullptr) {} ListNode(int x) : val(x), next(nullptr) {} ListNode(int x, ListNode *next) : val(x), next(next) {} }; ' +
  'struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode() : val(0), left(nullptr), right(nullptr) {} TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {} };';
const GRAPH_LINE2 =
  ' class Node { public: int val; vector<Node*> neighbors; Node() { val = 0; neighbors = vector<Node*>(); } Node(int _val) { val = _val; neighbors = vector<Node*>(); } Node(int _val, vector<Node*> _neighbors) { val = _val; neighbors = _neighbors; } };';
const API_LINE2 = {
  isBadVersion: ' int rl_bad_version = 0; bool isBadVersion(int version) { return version >= rl_bad_version; }',
};

// Line 1 must stay exactly "#include <bits/stdc++.h>" so the precompiled header is used.
// Everything else is on line 2, so the user's code starts on line 3.
function prelude(sig) {
  let line2 = BASE_LINE2;
  if (usesType(sig, 'GraphNode')) line2 += GRAPH_LINE2;
  if (sig.api && API_LINE2[sig.api]) line2 += API_LINE2[sig.api];
  return `#include <bits/stdc++.h>\n${line2}\n`;
}

const SUPPORT = `
namespace rlh {
struct JV { int kind = 0; bool b = false; string num, str; vector<JV> arr; }; // 0 null 1 bool 2 num 3 str 4 arr
struct Parser {
    const string &s; size_t i = 0;
    explicit Parser(const string &t) : s(t) {}
    void ws() { while (i < s.size() && isspace((unsigned char)s[i])) i++; }
    JV value() {
        ws(); JV v;
        if (i >= s.size()) return v;
        char c = s[i];
        if (c == '[') { i++; v.kind = 4; ws(); if (s[i] == ']') { i++; return v; }
            while (true) { v.arr.push_back(value()); ws(); char d = s[i++]; if (d == ']') return v; } }
        if (c == '"') { i++; v.kind = 3;
            while (true) { char d = s[i++]; if (d == '"') return v;
                if (d == '\\\\') { char e = s[i++];
                    if (e == 'n') v.str += '\\n'; else if (e == 't') v.str += '\\t'; else if (e == 'r') v.str += '\\r';
                    else if (e == 'u') { v.str += (char) stoi(s.substr(i, 4), nullptr, 16); i += 4; } else v.str += e; }
                else v.str += d; } }
        if (s.compare(i, 4, "true") == 0) { i += 4; v.kind = 1; v.b = true; return v; }
        if (s.compare(i, 5, "false") == 0) { i += 5; v.kind = 1; return v; }
        if (s.compare(i, 4, "null") == 0) { i += 4; return v; }
        size_t st = i; while (i < s.size() && strchr("+-0123456789.eE", s[i])) i++;
        v.kind = 2; v.num = s.substr(st, i - st); return v;
    }
};
inline JV parse(const string &line) { Parser p(line); return p.value(); }

inline void from(const JV &j, int &x) { x = (int) stoll(j.num); }
inline void from(const JV &j, long long &x) { x = stoll(j.num); }
inline void from(const JV &j, double &x) { x = stod(j.num); }
inline void from(const JV &j, bool &x) { x = j.b; }
inline void from(const JV &j, string &x) { x = j.str; }
inline void from(const JV &j, char &x) { x = j.str.empty() ? '\\0' : j.str[0]; }
template <class T> void from(const JV &j, vector<T> &x) { x.clear(); for (const JV &e : j.arr) { T t; from(e, t); x.push_back(t); } }
inline vector<ListNode *> nodes(const JV &j) { vector<ListNode *> ns; for (const JV &e : j.arr) ns.push_back(new ListNode((int) stoll(e.num)));
    for (size_t k = 0; k + 1 < ns.size(); k++) ns[k]->next = ns[k + 1]; return ns; }
inline TreeNode *findTree(TreeNode *root, int val) { vector<TreeNode *> st{root};
    while (!st.empty()) { TreeNode *n = st.back(); st.pop_back(); if (!n) continue; if (n->val == val) return n; st.push_back(n->right); st.push_back(n->left); }
    return nullptr; }
inline void from(const JV &j, ListNode *&x) { ListNode head; ListNode *cur = &head; for (const JV &e : j.arr) { cur->next = new ListNode((int) stoll(e.num)); cur = cur->next; } x = head.next; }
inline void from(const JV &j, TreeNode *&x) {
    const auto &v = j.arr; if (v.empty() || v[0].kind == 0) { x = nullptr; return; }
    x = new TreeNode((int) stoll(v[0].num)); deque<TreeNode *> q{x}; size_t k = 1;
    while (!q.empty() && k < v.size()) { TreeNode *n = q.front(); q.pop_front();
        if (k < v.size() && v[k].kind != 0) { n->left = new TreeNode((int) stoll(v[k].num)); q.push_back(n->left); } k++;
        if (k < v.size() && v[k].kind != 0) { n->right = new TreeNode((int) stoll(v[k].num)); q.push_back(n->right); } k++; }
}

inline string quote(const string &x) {
    string o = "\\""; for (char c : x) { if (c == '"' || c == '\\\\') { o += '\\\\'; o += c; } else if (c == '\\n') o += "\\\\n";
        else if (c == '\\t') o += "\\\\t"; else if ((unsigned char) c < 0x20) { char b[8]; snprintf(b, sizeof b, "\\\\u%04x", c); o += b; } else o += c; }
    return o + "\\"";
}
inline string ser(int x) { return to_string(x); }
inline string ser(long long x) { return to_string(x); }
inline string ser(long x) { return to_string(x); }
inline string ser(double x) { if (!isfinite(x)) return "null"; char b[64]; snprintf(b, sizeof b, "%.10g", x); return b; }
inline string ser(bool x) { return x ? "true" : "false"; }
inline string ser(const string &x) { return quote(x); }
inline string ser(char x) { return quote(string(1, x)); }
template <class T> string ser(const vector<T> &v) { string o = "["; for (size_t k = 0; k < v.size(); k++) { if (k) o += ","; o += ser((T) v[k]); } return o + "]"; }
inline string ser(ListNode *n) { string o = "["; int steps = 0; while (n) { if (steps) o += ","; o += to_string(n->val); n = n->next;
        if (++steps > 200000) throw runtime_error("returned linked list is too long or has a cycle"); } return o + "]"; }
inline string ser(TreeNode *root) { vector<string> out; deque<TreeNode *> q{root};
    while (!q.empty()) { TreeNode *n = q.front(); q.pop_front(); if (!n) { out.push_back("null"); continue; } out.push_back(to_string(n->val)); q.push_back(n->left); q.push_back(n->right); }
    while (!out.empty() && out.back() == "null") out.pop_back();
    string o = "["; for (size_t k = 0; k < out.size(); k++) { if (k) o += ","; o += out[k]; } return o + "]"; }
} // namespace rlh
`;


const GRAPH_SUPPORT = `
namespace rlh {
inline vector<Node *> graph(const JV &j) { vector<Node *> ns; for (size_t k = 0; k < j.arr.size(); k++) ns.push_back(new Node((int) k + 1));
    for (size_t k = 0; k < j.arr.size(); k++) for (const JV &e : j.arr[k].arr) ns[k]->neighbors.push_back(ns[stoll(e.num) - 1]);
    return ns; }
inline string serGraph(Node *root, const vector<Node *> &originals) {
    if (!root) return "[]";
    unordered_set<Node *> orig(originals.begin(), originals.end()), seen{root}; vector<Node *> order; deque<Node *> q{root};
    while (!q.empty()) { Node *n = q.front(); q.pop_front(); order.push_back(n); for (Node *m : n->neighbors) if (seen.insert(m).second) q.push_back(m); }
    for (Node *n : order) if (orig.count(n)) return "\\"returned the original nodes instead of a copy\\"";
    sort(order.begin(), order.end(), [](Node *a, Node *b) { return a->val < b->val; });
    string o = "["; for (size_t k = 0; k < order.size(); k++) { if (k) o += ","; o += "[";
        for (size_t t = 0; t < order[k]->neighbors.size(); t++) { if (t) o += ","; o += to_string(order[k]->neighbors[t]->val); } o += "]"; }
    return o + "]";
}
} // namespace rlh
`;

const READ_LINES = `    ios::sync_with_stdio(false);
    string all((istreambuf_iterator<char>(cin)), istreambuf_iterator<char>());
    vector<string> lines; { string cur; for (char c : all) { if (c == '\\n') { lines.push_back(cur); cur.clear(); } else cur += c; } lines.push_back(cur); }`;
const EMIT = (expr) => `    cout << "\\n__RL_RESULT__ " << ${expr} << "\\n";
    cout.flush();
    return 0;`;
const line = (i) => `rlh::parse(lines.size() > ${i} ? lines[${i}] : string("null"))`;

function designMain(sig) {
  const ctor = sig.constructorParams || [];
  const decl = (params) =>
    params.map((p, i) => `${TYPES[p.type].cpp} p${i}${p.type === 'ListNode' || p.type === 'TreeNode' ? ' = nullptr' : ''}; rlh::from(a.arr[${i}], p${i});`).join(' ');
  const callArgs = (params) => params.map((_, i) => `p${i}`).join(', ');
  const branches = [
    `if (op == "${sig.className}") { ${decl(ctor)} obj = new ${sig.className}(${callArgs(ctor)}); out += "null"; }`,
    ...sig.methods.map((m) =>
      m.returnType === 'void'
        ? `else if (op == "${m.name}") { ${decl(m.params)} obj->${m.name}(${callArgs(m.params)}); out += "null"; }`
        : `else if (op == "${m.name}") { ${decl(m.params)} out += rlh::ser(obj->${m.name}(${callArgs(m.params)})); }`
    ),
    'else { throw runtime_error("Unknown operation " + op); }',
  ].join('\n        ');
  return `
int main() {
${READ_LINES}
    rlh::JV ops = rlh::parse(lines[0]), argss = rlh::parse(lines[1]);
    ${sig.className} *obj = nullptr; string out = "[";
    for (size_t k = 0; k < ops.arr.size(); k++) {
        const rlh::JV &a = argss.arr[k]; const string op = ops.arr[k].str; if (k) out += ",";
        ${branches}
    }
    out += "]";
${EMIT('out')}
}
`;
}

function functionMain(sig) {
  const idx = Object.fromEntries(sig.params.map((p, i) => [p.name, i]));
  const decode = sig.params
    .map((p, i) => {
      if (p.type === 'ListNode') return `    vector<ListNode *> n${i} = rlh::nodes(${line(i)}); ListNode *a${i} = n${i}.empty() ? nullptr : n${i}[0];`;
      if (p.type === 'GraphNode') return `    vector<Node *> g${i} = rlh::graph(${line(i)}); Node *a${i} = g${i}.empty() ? nullptr : g${i}[0];`;
      if (p.type === 'TreeNodeRef') return `    int r${i} = 0; rlh::from(${line(i)}, r${i});`;
      const init = p.type === 'TreeNode' ? ' = nullptr' : '';
      return `    ${TYPES[p.type].cpp} a${i}${init}; rlh::from(${line(i)}, a${i});`;
    })
    .join('\n');
  const links = sig.params
    .map((p, i) => {
      const out = [];
      if (p.cycle) {
        const c = idx[p.cycle];
        out.push(`    if (!n${i}.empty() && a${c} >= 0 && a${c} < (int) n${i}.size()) n${i}.back()->next = n${i}[a${c}];`);
      }
      if (p.joinTo) {
        const L = idx[p.joinTo.list];
        const at = idx[p.joinTo.at];
        const keep = idx[p.joinTo.keep];
        out.push(`    { ListNode *target = a${at} < (int) n${L}.size() ? n${L}[a${at}] : nullptr; vector<ListNode *> ns(n${i}.begin(), n${i}.begin() + min((size_t) a${keep}, n${i}.size()));
      for (size_t k = 0; k + 1 < ns.size(); k++) ns[k]->next = ns[k + 1]; if (!ns.empty()) ns.back()->next = target; a${i} = ns.empty() ? target : ns[0]; }`);
      }
      if (p.type === 'TreeNodeRef') out.push(`    TreeNode *a${i} = rlh::findTree(a${idx[p.in]}, r${i});`);
      return out.join('\n');
    })
    .filter(Boolean)
    .join('\n');
  const api = sig.api === 'isBadVersion' ? `    rl_bad_version = a${idx[sig.apiParam]};` : '';
  const args = sig.params.map((p, i) => (p.hidden ? null : `a${i}`)).filter(Boolean).join(', ');
  let call;
  let out;
  if (sig.returnType === 'void') {
    call = `    sol.${sig.functionName}(${args});`;
    out = `rlh::ser(a${idx[sig.outputParam]})`;
  } else {
    call = `    auto result = sol.${sig.functionName}(${args});`;
    if (sig.returnAs === 'val') out = 'string(result ? to_string(result->val) : "null")';
    else if (sig.returnAs === 'index') {
      const n = idx[sig.indexIn];
      out = `[&]() -> string { if (!result) return "-1"; for (size_t k = 0; k < n${n}.size(); k++) if (n${n}[k] == result) return to_string(k); return "\\"returned a node that is not in the list\\""; }()`;
    } else if (sig.returnType === 'GraphNode') out = `rlh::serGraph(result, g${sig.params.findIndex((p) => p.type === 'GraphNode')})`;
    else out = 'rlh::ser(result)';
  }
  return `
int main() {
${READ_LINES}
${decode}
${links}
${api}
    Solution sol;
${call}
    string out = ${out};${sig.alsoReturnParam ? `\n    out = "[" + out + "," + rlh::ser(a${idx[sig.alsoReturnParam]}) + "]";` : ''}
${EMIT('out')}
}
`;
}

function build(userCode, sig) {
  const pre = prelude(sig);
  let support = SUPPORT;
  if (usesType(sig, 'GraphNode')) support += GRAPH_SUPPORT;
  const main = isDesign(sig) ? designMain(sig) : functionMain(sig);
  return { source: pre + userCode.replace(/\s+$/, '') + '\n' + support + main, lineOffset: 2 };
}

function cppParam(p) {
  const t = TYPES[p.type].cpp;
  // LeetCode passes containers by reference.
  return isArrayType(p.type) ? `${t}& ${p.name}` : `${t} ${p.name}`;
}

function commentDefs(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode') || usesType(sig, 'ListNode[]')) {
    lines.push(
      '/**',
      ' * Definition for singly-linked list.',
      ' * struct ListNode {',
      ' *     int val;',
      ' *     ListNode *next;',
      ' *     ListNode() : val(0), next(nullptr) {}',
      ' *     ListNode(int x) : val(x), next(nullptr) {}',
      ' *     ListNode(int x, ListNode *next) : val(x), next(next) {}',
      ' * };',
      ' */'
    );
  }
  if (usesType(sig, 'TreeNode') || usesType(sig, 'TreeNodeRef')) {
    lines.push(
      '/**',
      ' * Definition for a binary tree node.',
      ' * struct TreeNode {',
      ' *     int val;',
      ' *     TreeNode *left;',
      ' *     TreeNode *right;',
      ' *     TreeNode() : val(0), left(nullptr), right(nullptr) {}',
      ' *     TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}',
      ' *     TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {}',
      ' * };',
      ' */'
    );
  }
  if (usesType(sig, 'GraphNode')) {
    lines.push(
      '/*',
      '// Definition for a Node.',
      'class Node {',
      'public:',
      '    int val;',
      '    vector<Node*> neighbors;',
      '    Node() { val = 0; neighbors = vector<Node*>(); }',
      '    Node(int _val) { val = _val; neighbors = vector<Node*>(); }',
      '    Node(int _val, vector<Node*> _neighbors) { val = _val; neighbors = _neighbors; }',
      '};',
      '*/'
    );
  }
  if (sig.api === 'isBadVersion') {
    lines.push('// The API isBadVersion is defined for you.', '// bool isBadVersion(int version);');
  }
  if (lines.length) lines.push('');
  return lines;
}

function starter(sig) {
  const lines = commentDefs(sig);
  if (isDesign(sig)) {
    lines.push(`class ${sig.className} {`, 'public:', `    ${sig.className}(${(sig.constructorParams || []).map(cppParam).join(', ')}) {`, '        ', '    }');
    for (const m of sig.methods) {
      lines.push('    ', `    ${TYPES[m.returnType].cpp} ${m.name}(${m.params.map(cppParam).join(', ')}) {`, '        ', '    }');
    }
    lines.push('};', '');
    return lines.join('\n');
  }
  lines.push(
    'class Solution {',
    'public:',
    `    ${TYPES[sig.returnType].cpp} ${sig.functionName}(${visibleParams(sig).map(cppParam).join(', ')}) {`,
    '        ',
    '    }',
    '};',
    ''
  );
  return lines.join('\n');
}

module.exports = { build, starter };
