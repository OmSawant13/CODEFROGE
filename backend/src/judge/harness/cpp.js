const { TYPES, isArrayType, usesType } = require('./types');

// Line 1 must stay exactly "#include <bits/stdc++.h>" so the precompiled header is used.
// Everything else is on line 2, so the user's code starts on line 3.
const PRELUDE =
  '#include <bits/stdc++.h>\n' +
  'using namespace std; ' +
  'struct ListNode { int val; ListNode *next; ListNode() : val(0), next(nullptr) {} ListNode(int x) : val(x), next(nullptr) {} ListNode(int x, ListNode *next) : val(x), next(next) {} }; ' +
  'struct TreeNode { int val; TreeNode *left; TreeNode *right; TreeNode() : val(0), left(nullptr), right(nullptr) {} TreeNode(int x) : val(x), left(nullptr), right(nullptr) {} TreeNode(int x, TreeNode *left, TreeNode *right) : val(x), left(left), right(right) {} };\n';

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

function build(userCode, sig) {
  const decls = sig.params
    .map(
      (p, i) =>
        `    ${TYPES[p.type].cpp} a${i}${p.type === 'ListNode' || p.type === 'TreeNode' ? ' = nullptr' : ''}; rlh::from(rlh::parse(lines.size() > ${i} ? lines[${i}] : string("null")), a${i});`
    )
    .join('\n');
  const args = sig.params.map((_, i) => `a${i}`).join(', ');
  const outIdx = sig.params.findIndex((p) => p.name === sig.outputParam);
  const call =
    sig.returnType === 'void'
      ? `    sol.${sig.functionName}(${args});\n    string out = rlh::ser(a${outIdx});`
      : `    auto result = sol.${sig.functionName}(${args});\n    string out = rlh::ser(result);`;
  const main = `
int main() {
    ios::sync_with_stdio(false);
    string all((istreambuf_iterator<char>(cin)), istreambuf_iterator<char>());
    vector<string> lines; { string cur; for (char c : all) { if (c == '\\n') { lines.push_back(cur); cur.clear(); } else cur += c; } lines.push_back(cur); }
${decls}
    Solution sol;
${call}
    cout << "\\n__RL_RESULT__ " << out << "\\n";
    cout.flush();
    return 0;
}
`;
  return { source: PRELUDE + userCode.replace(/\s+$/, '') + '\n' + SUPPORT + main, lineOffset: 2 };
}

function cppParam(p) {
  const t = TYPES[p.type].cpp;
  // LeetCode passes containers by reference.
  return isArrayType(p.type) ? `${t}& ${p.name}` : `${t} ${p.name}`;
}

function starter(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode')) {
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
  if (usesType(sig, 'TreeNode')) {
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
  lines.push(
    'class Solution {',
    'public:',
    `    ${TYPES[sig.returnType].cpp} ${sig.functionName}(${sig.params.map(cppParam).join(', ')}) {`,
    '        ',
    '    }',
    '};',
    ''
  );
  return lines.join('\n');
}

module.exports = { build, starter };
