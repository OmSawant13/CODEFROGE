const { TYPES, usesType, isDesign, visibleParams } = require('./types');

// One line, so user code starts on line 2. Users may add their own imports below it.
const PRELUDE = 'import java.util.*; import java.util.function.*; import java.util.stream.*; import java.io.*; import java.math.*;\n';

// type -> RL converter method
const CONVERTERS = {
  int: 'toInt',
  long: 'toLong',
  double: 'toDouble',
  bool: 'toBool',
  string: 'toStr',
  char: 'toChar',
  'int[]': 'toIntArr',
  'long[]': 'toLongArr',
  'double[]': 'toDoubleArr',
  'bool[]': 'toBoolArr',
  'string[]': 'toStrArr',
  'char[]': 'toCharArr',
  'int[][]': 'toIntMat',
  'char[][]': 'toCharMat',
  'list<int>': 'toIntList',
  'list<string>': 'toStrList',
  'list<list<int>>': 'toIntListList',
  'list<list<string>>': 'toStrListList',
  ListNode: 'toListNode',
  'ListNode[]': 'toListNodeArr',
  TreeNode: 'toTree',
};

const SUPPORT = `
class ListNode {
    int val; ListNode next;
    ListNode() {} ListNode(int val) { this.val = val; } ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
class TreeNode {
    int val; TreeNode left; TreeNode right;
    TreeNode() {} TreeNode(int val) { this.val = val; }
    TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}
final class RL {
    static int badVersion = 0;
    private final String s; private int i = 0;
    private RL(String s) { this.s = s; }
    static Object parse(String text) { RL p = new RL(text.trim()); Object v = p.value(); return v; }
    private void ws() { while (i < s.length() && Character.isWhitespace(s.charAt(i))) i++; }
    private Object value() {
        ws(); char c = s.charAt(i);
        if (c == '[') { i++; List<Object> out = new ArrayList<>(); ws();
            if (s.charAt(i) == ']') { i++; return out; }
            while (true) { out.add(value()); ws(); char d = s.charAt(i++); if (d == ']') return out; } }
        if (c == '"') { i++; StringBuilder sb = new StringBuilder();
            while (true) { char d = s.charAt(i++); if (d == '"') return sb.toString();
                if (d == '\\\\') { char e = s.charAt(i++);
                    switch (e) { case 'n': sb.append('\\n'); break; case 't': sb.append('\\t'); break; case 'r': sb.append('\\r'); break;
                        case 'b': sb.append('\\b'); break; case 'f': sb.append('\\f'); break;
                        case 'u': sb.append((char) Integer.parseInt(s.substring(i, i + 4), 16)); i += 4; break;
                        default: sb.append(e); } }
                else sb.append(d); } }
        if (s.startsWith("true", i)) { i += 4; return Boolean.TRUE; }
        if (s.startsWith("false", i)) { i += 5; return Boolean.FALSE; }
        if (s.startsWith("null", i)) { i += 4; return null; }
        int st = i; while (i < s.length() && "+-0123456789.eE".indexOf(s.charAt(i)) >= 0) i++;
        String num = s.substring(st, i);
        if (num.contains(".") || num.contains("e") || num.contains("E")) return Double.parseDouble(num);
        return Long.parseLong(num);
    }
    @SuppressWarnings("unchecked") static List<Object> L(Object o) { return (List<Object>) o; }
    static int toInt(Object o) { return ((Number) o).intValue(); }
    static long toLong(Object o) { return ((Number) o).longValue(); }
    static double toDouble(Object o) { return ((Number) o).doubleValue(); }
    static boolean toBool(Object o) { return (Boolean) o; }
    static String toStr(Object o) { return (String) o; }
    static char toChar(Object o) { return ((String) o).charAt(0); }
    static int[] toIntArr(Object o) { List<Object> l = L(o); int[] a = new int[l.size()]; for (int k = 0; k < a.length; k++) a[k] = toInt(l.get(k)); return a; }
    static long[] toLongArr(Object o) { List<Object> l = L(o); long[] a = new long[l.size()]; for (int k = 0; k < a.length; k++) a[k] = toLong(l.get(k)); return a; }
    static double[] toDoubleArr(Object o) { List<Object> l = L(o); double[] a = new double[l.size()]; for (int k = 0; k < a.length; k++) a[k] = toDouble(l.get(k)); return a; }
    static boolean[] toBoolArr(Object o) { List<Object> l = L(o); boolean[] a = new boolean[l.size()]; for (int k = 0; k < a.length; k++) a[k] = toBool(l.get(k)); return a; }
    static String[] toStrArr(Object o) { List<Object> l = L(o); String[] a = new String[l.size()]; for (int k = 0; k < a.length; k++) a[k] = toStr(l.get(k)); return a; }
    static char[] toCharArr(Object o) { List<Object> l = L(o); char[] a = new char[l.size()]; for (int k = 0; k < a.length; k++) a[k] = toChar(l.get(k)); return a; }
    static int[][] toIntMat(Object o) { List<Object> l = L(o); int[][] a = new int[l.size()][]; for (int k = 0; k < a.length; k++) a[k] = toIntArr(l.get(k)); return a; }
    static char[][] toCharMat(Object o) { List<Object> l = L(o); char[][] a = new char[l.size()][]; for (int k = 0; k < a.length; k++) a[k] = toCharArr(l.get(k)); return a; }
    static List<Integer> toIntList(Object o) { List<Integer> r = new ArrayList<>(); for (Object x : L(o)) r.add(toInt(x)); return r; }
    static List<String> toStrList(Object o) { List<String> r = new ArrayList<>(); for (Object x : L(o)) r.add(toStr(x)); return r; }
    static List<List<Integer>> toIntListList(Object o) { List<List<Integer>> r = new ArrayList<>(); for (Object x : L(o)) r.add(toIntList(x)); return r; }
    static List<List<String>> toStrListList(Object o) { List<List<String>> r = new ArrayList<>(); for (Object x : L(o)) r.add(toStrList(x)); return r; }
    static ListNode[] toNodes(Object o) { List<Object> l = L(o); ListNode[] ns = new ListNode[l.size()];
        for (int k = 0; k < ns.length; k++) ns[k] = new ListNode(toInt(l.get(k)));
        for (int k = 0; k + 1 < ns.length; k++) ns[k].next = ns[k + 1]; return ns; }
    static TreeNode findTree(TreeNode root, int val) { ArrayDeque<TreeNode> st = new ArrayDeque<>(); if (root != null) st.push(root);
        while (!st.isEmpty()) { TreeNode n = st.pop(); if (n.val == val) return n; if (n.right != null) st.push(n.right); if (n.left != null) st.push(n.left); }
        return null; }
    static ListNode[] toListNodeArr(Object o) { List<Object> l = L(o); ListNode[] a = new ListNode[l.size()]; for (int k = 0; k < a.length; k++) a[k] = toListNode(l.get(k)); return a; }
    static ListNode toListNode(Object o) { ListNode head = new ListNode(), cur = head; for (Object x : L(o)) { cur.next = new ListNode(toInt(x)); cur = cur.next; } return head.next; }
    static TreeNode toTree(Object o) {
        List<Object> v = L(o); if (v.isEmpty() || v.get(0) == null) return null;
        TreeNode root = new TreeNode(toInt(v.get(0))); ArrayDeque<TreeNode> q = new ArrayDeque<>(); q.add(root); int k = 1;
        while (!q.isEmpty() && k < v.size()) { TreeNode n = q.poll();
            if (k < v.size() && v.get(k) != null) { n.left = new TreeNode(toInt(v.get(k))); q.add(n.left); } k++;
            if (k < v.size() && v.get(k) != null) { n.right = new TreeNode(toInt(v.get(k))); q.add(n.right); } k++; }
        return root;
    }
    static String ser(Object o) { StringBuilder sb = new StringBuilder(); ser(o, sb); return sb.toString(); }
    private static void str(String x, StringBuilder sb) {
        sb.append('"');
        for (int k = 0; k < x.length(); k++) { char c = x.charAt(k);
            if (c == '"' || c == '\\\\') sb.append('\\\\').append(c);
            else if (c == '\\n') sb.append("\\\\n"); else if (c == '\\t') sb.append("\\\\t"); else if (c == '\\r') sb.append("\\\\r");
            else if (c < 0x20) sb.append(String.format("\\\\u%04x", (int) c)); else sb.append(c); }
        sb.append('"');
    }
    private static void num(double d, StringBuilder sb) {
        if (Double.isNaN(d) || Double.isInfinite(d)) sb.append("null");
        else if (d == Math.rint(d) && Math.abs(d) < 1e15) sb.append((long) d); else sb.append(d);
    }
    private static void ser(Object o, StringBuilder sb) {
        if (o == null) { sb.append("null"); return; }
        if (o instanceof Integer || o instanceof Long || o instanceof Short || o instanceof Byte) { sb.append(o); return; }
        if (o instanceof Double || o instanceof Float) { num(((Number) o).doubleValue(), sb); return; }
        if (o instanceof Boolean) { sb.append(o); return; }
        if (o instanceof String) { str((String) o, sb); return; }
        if (o instanceof Character) { str(String.valueOf(o), sb); return; }
        if (o instanceof int[]) { int[] a = (int[]) o; sb.append('['); for (int k = 0; k < a.length; k++) { if (k > 0) sb.append(','); sb.append(a[k]); } sb.append(']'); return; }
        if (o instanceof long[]) { long[] a = (long[]) o; sb.append('['); for (int k = 0; k < a.length; k++) { if (k > 0) sb.append(','); sb.append(a[k]); } sb.append(']'); return; }
        if (o instanceof double[]) { double[] a = (double[]) o; sb.append('['); for (int k = 0; k < a.length; k++) { if (k > 0) sb.append(','); num(a[k], sb); } sb.append(']'); return; }
        if (o instanceof boolean[]) { boolean[] a = (boolean[]) o; sb.append('['); for (int k = 0; k < a.length; k++) { if (k > 0) sb.append(','); sb.append(a[k]); } sb.append(']'); return; }
        if (o instanceof char[]) { char[] a = (char[]) o; sb.append('['); for (int k = 0; k < a.length; k++) { if (k > 0) sb.append(','); str(String.valueOf(a[k]), sb); } sb.append(']'); return; }
        if (o instanceof Object[]) { Object[] a = (Object[]) o; sb.append('['); for (int k = 0; k < a.length; k++) { if (k > 0) sb.append(','); ser(a[k], sb); } sb.append(']'); return; }
        if (o instanceof Iterable) { sb.append('['); boolean first = true; for (Object x : (Iterable<?>) o) { if (!first) sb.append(','); first = false; ser(x, sb); } sb.append(']'); return; }
        if (o instanceof ListNode) { sb.append('['); ListNode n = (ListNode) o; int steps = 0;
            while (n != null) { if (steps > 0) sb.append(','); sb.append(n.val); n = n.next;
                if (++steps > 200000) throw new RuntimeException("returned linked list is too long or has a cycle"); }
            sb.append(']'); return; }
        if (o instanceof TreeNode) { List<String> out = new ArrayList<>();
            LinkedList<TreeNode> queue = new LinkedList<>(); queue.add((TreeNode) o);
            while (!queue.isEmpty()) { TreeNode n = queue.poll(); if (n == null) { out.add("null"); continue; } out.add(String.valueOf(n.val)); queue.add(n.left); queue.add(n.right); }
            while (!out.isEmpty() && out.get(out.size() - 1).equals("null")) out.remove(out.size() - 1);
            sb.append('[').append(String.join(",", out)).append(']'); return; }
        sb.append("null");
    }
}
`;


const GRAPH_SUPPORT = `
class Node {
    public int val;
    public List<Node> neighbors;
    public Node() { val = 0; neighbors = new ArrayList<Node>(); }
    public Node(int _val) { val = _val; neighbors = new ArrayList<Node>(); }
    public Node(int _val, ArrayList<Node> _neighbors) { val = _val; neighbors = _neighbors; }
}
final class RLG {
    static Node[] toGraph(Object o) { List<Object> adj = RL.L(o); Node[] ns = new Node[adj.size()];
        for (int k = 0; k < ns.length; k++) ns[k] = new Node(k + 1);
        for (int k = 0; k < ns.length; k++) for (Object x : RL.L(adj.get(k))) ns[k].neighbors.add(ns[RL.toInt(x) - 1]);
        return ns; }
    static String ser(Node root, Node[] originals) {
        if (root == null) return "[]";
        Set<Node> orig = Collections.newSetFromMap(new IdentityHashMap<>()); orig.addAll(Arrays.asList(originals));
        Set<Node> seen = Collections.newSetFromMap(new IdentityHashMap<>()); List<Node> order = new ArrayList<>();
        ArrayDeque<Node> q = new ArrayDeque<>(); q.add(root); seen.add(root);
        while (!q.isEmpty()) { Node n = q.poll(); order.add(n); for (Node m : n.neighbors) if (seen.add(m)) q.add(m); }
        for (Node n : order) if (orig.contains(n)) return "\\"returned the original nodes instead of a copy\\"";
        order.sort((x, y) -> Integer.compare(x.val, y.val));
        StringBuilder sb = new StringBuilder("[");
        for (int k = 0; k < order.size(); k++) { if (k > 0) sb.append(','); sb.append('[');
            List<Node> nb = order.get(k).neighbors; for (int t = 0; t < nb.size(); t++) { if (t > 0) sb.append(','); sb.append(nb.get(t).val); }
            sb.append(']'); }
        return sb.append(']').toString();
    }
}
`;

const API_SUPPORT = {
  isBadVersion: `
class VersionControl {
    boolean isBadVersion(int version) { return version >= RL.badVersion; }
}
`,
};

const READ_LINES =
  '        String[] lines = new String(System.in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).split("\\\\n", -1);';
const EMIT = (expr) => `        System.out.flush();
        System.out.print("\\n__RL_RESULT__ " + ${expr} + "\\n");
        System.out.flush();`;

const conv = (type, expr) => `RL.${CONVERTERS[type]}(${expr})`;

function designMain(sig) {
  const ctor = sig.constructorParams || [];
  const cases = [
    `                case "${sig.className}": obj = new ${sig.className}(${ctor.map((p, i) => conv(p.type, `a.get(${i})`)).join(', ')}); sb.append("null"); break;`,
    ...sig.methods.map((m) => {
      const call = `obj.${m.name}(${m.params.map((p, i) => conv(p.type, `a.get(${i})`)).join(', ')})`;
      return m.returnType === 'void'
        ? `                case "${m.name}": ${call}; sb.append("null"); break;`
        : `                case "${m.name}": sb.append(RL.ser(${call})); break;`;
    }),
  ].join('\n');
  return `
public class Main {
    public static void main(String[] argv) throws Exception {
${READ_LINES}
        List<Object> ops = RL.L(RL.parse(lines[0])); List<Object> argss = RL.L(RL.parse(lines[1]));
        StringBuilder sb = new StringBuilder("["); ${sig.className} obj = null;
        for (int k = 0; k < ops.size(); k++) {
            List<Object> a = RL.L(argss.get(k)); if (k > 0) sb.append(',');
            String op = (String) ops.get(k);
            switch (op) {
${cases}
                default: throw new RuntimeException("Unknown operation " + op);
            }
        }
        sb.append(']');
${EMIT('sb.toString()')}
    }
}
`;
}

function functionMain(sig) {
  const idx = Object.fromEntries(sig.params.map((p, i) => [p.name, i]));
  const decode = sig.params
    .map((p, i) => {
      const parsed = `RL.parse(lines.length > ${i} ? lines[${i}] : "null")`;
      if (p.type === 'ListNode') return `        ListNode[] n${i} = RL.toNodes(${parsed}); ListNode a${i} = n${i}.length > 0 ? n${i}[0] : null;`;
      if (p.type === 'GraphNode') return `        Node[] g${i} = RLG.toGraph(${parsed}); Node a${i} = g${i}.length > 0 ? g${i}[0] : null;`;
      if (p.type === 'TreeNodeRef') return `        int r${i} = RL.toInt(${parsed});`;
      return `        ${TYPES[p.type].java} a${i} = ${conv(p.type, parsed)};`;
    })
    .join('\n');
  const links = sig.params
    .map((p, i) => {
      const out = [];
      if (p.cycle) {
        const c = idx[p.cycle];
        out.push(`        if (n${i}.length > 0 && a${c} >= 0 && a${c} < n${i}.length) n${i}[n${i}.length - 1].next = n${i}[a${c}];`);
      }
      if (p.joinTo) {
        const L = idx[p.joinTo.list];
        const at = idx[p.joinTo.at];
        const keep = idx[p.joinTo.keep];
        out.push(`        { ListNode target = a${at} < n${L}.length ? n${L}[a${at}] : null; ListNode[] ns = Arrays.copyOf(n${i}, Math.min(a${keep}, n${i}.length));
          for (int k = 0; k + 1 < ns.length; k++) ns[k].next = ns[k + 1]; if (ns.length > 0) ns[ns.length - 1].next = target; a${i} = ns.length > 0 ? ns[0] : target; }`);
      }
      if (p.type === 'TreeNodeRef') out.push(`        TreeNode a${i} = RL.findTree(a${idx[p.in]}, r${i});`);
      return out.join('\n');
    })
    .filter(Boolean)
    .join('\n');
  const api = sig.api === 'isBadVersion' ? `        RL.badVersion = a${idx[sig.apiParam]};` : '';
  const args = sig.params.map((p, i) => (p.hidden ? null : `a${i}`)).filter(Boolean).join(', ');
  const call =
    sig.returnType === 'void'
      ? `        sol.${sig.functionName}(${args});\n        Object result = a${idx[sig.outputParam]};`
      : `        Object result = sol.${sig.functionName}(${args});`;
  let out;
  if (sig.returnAs === 'val') {
    out = `result == null ? "null" : String.valueOf(((${TYPES[sig.returnType].java}) result).val)`;
  } else if (sig.returnAs === 'index') {
    const n = idx[sig.indexIn];
    out = `(result == null ? "-1" : java.util.stream.IntStream.range(0, n${n}.length).filter(k -> n${n}[k] == result).mapToObj(String::valueOf).findFirst().orElse("\\"returned a node that is not in the list\\""))`;
  } else if (sig.returnType === 'GraphNode') {
    out = `RLG.ser((Node) result, g${sig.params.findIndex((p) => p.type === 'GraphNode')})`;
  } else {
    out = `((result == null && ${['ListNode', 'TreeNode'].includes(sig.returnType)}) ? "[]" : RL.ser(result))`;
  }
  return `
public class Main {
    public static void main(String[] argv) throws Exception {
${READ_LINES}
${decode}
${links}
${api}
        Solution sol = new Solution();
${call}
        String out = ${out};${sig.alsoReturnParam ? `\n        out = "[" + out + "," + RL.ser(a${idx[sig.alsoReturnParam]}) + "]";` : ''}
${EMIT('out')}
    }
}
`;
}

function build(userCode, sig) {
  // LeetCode's Java starter is "class Solution"; a public class would clash with Main.
  const code = userCode
    .replace(/\bpublic\s+class\s+Solution\b/, 'class Solution')
    .replace(isDesign(sig) ? new RegExp(`\\bpublic\\s+class\\s+${sig.className}\\b`) : /$^/, `class ${sig.className}`)
    .replace(/\s+$/, '');
  let support = SUPPORT;
  if (usesType(sig, 'GraphNode')) support += GRAPH_SUPPORT;
  if (sig.api && API_SUPPORT[sig.api]) support += API_SUPPORT[sig.api];
  const main = isDesign(sig) ? designMain(sig) : functionMain(sig);
  return { source: PRELUDE + code + '\n' + support + main, lineOffset: 1 };
}

function commentDefs(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode') || usesType(sig, 'ListNode[]')) {
    lines.push(
      '/**',
      ' * Definition for singly-linked list.',
      ' * public class ListNode {',
      ' *     int val;',
      ' *     ListNode next;',
      ' *     ListNode() {}',
      ' *     ListNode(int val) { this.val = val; }',
      ' *     ListNode(int val, ListNode next) { this.val = val; this.next = next; }',
      ' * }',
      ' */'
    );
  }
  if (usesType(sig, 'TreeNode') || usesType(sig, 'TreeNodeRef')) {
    lines.push(
      '/**',
      ' * Definition for a binary tree node.',
      ' * public class TreeNode {',
      ' *     int val;',
      ' *     TreeNode left;',
      ' *     TreeNode right;',
      ' *     TreeNode() {}',
      ' *     TreeNode(int val) { this.val = val; }',
      ' *     TreeNode(int val, TreeNode left, TreeNode right) {',
      ' *         this.val = val;',
      ' *         this.left = left;',
      ' *         this.right = right;',
      ' *     }',
      ' * }',
      ' */'
    );
  }
  if (usesType(sig, 'GraphNode')) {
    lines.push(
      '/*',
      '// Definition for a Node.',
      'class Node {',
      '    public int val;',
      '    public List<Node> neighbors;',
      '    public Node() { val = 0; neighbors = new ArrayList<Node>(); }',
      '    public Node(int _val) { val = _val; neighbors = new ArrayList<Node>(); }',
      '    public Node(int _val, ArrayList<Node> _neighbors) { val = _val; neighbors = _neighbors; }',
      '}',
      '*/'
    );
  }
  if (lines.length) lines.push('');
  return lines;
}

function starter(sig) {
  const lines = commentDefs(sig);
  const jt = (t) => TYPES[t].java;
  if (isDesign(sig)) {
    const ctor = (sig.constructorParams || []).map((p) => `${jt(p.type)} ${p.name}`).join(', ');
    lines.push(`class ${sig.className} {`, '', `    public ${sig.className}(${ctor}) {`, '        ', '    }');
    for (const m of sig.methods) {
      lines.push('    ', `    public ${jt(m.returnType)} ${m.name}(${m.params.map((p) => `${jt(p.type)} ${p.name}`).join(', ')}) {`, '        ', '    }');
    }
    lines.push('}', '');
    return lines.join('\n');
  }
  const params = visibleParams(sig).map((p) => `${jt(p.type)} ${p.name}`).join(', ');
  if (sig.api === 'isBadVersion') {
    lines.push(
      '/* The isBadVersion API is defined in the parent class VersionControl.',
      '      boolean isBadVersion(int version); */',
      '',
      'public class Solution extends VersionControl {'
    );
  } else {
    lines.push('class Solution {');
  }
  lines.push(`    public ${jt(sig.returnType)} ${sig.functionName}(${params}) {`, '        ', '    }', '}', '');
  return lines.join('\n');
}

module.exports = { build, starter };
