const { TYPES, usesType } = require('./types');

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

function build(userCode, sig) {
  // LeetCode's Java starter is "class Solution"; a public class would clash with Main.
  const code = userCode.replace(/\bpublic\s+class\s+Solution\b/, 'class Solution').replace(/\s+$/, '');
  const decls = sig.params
    .map((p, i) => `        ${TYPES[p.type].java} a${i} = RL.${CONVERTERS[p.type]}(RL.parse(lines.length > ${i} ? lines[${i}] : "null"));`)
    .join('\n');
  const args = sig.params.map((_, i) => `a${i}`).join(', ');
  const call =
    sig.returnType === 'void'
      ? `        sol.${sig.functionName}(${args});\n        Object result = a${sig.params.findIndex((p) => p.name === sig.outputParam)};`
      : `        Object result = sol.${sig.functionName}(${args});`;
  const main = `
public class Main {
    public static void main(String[] argv) throws Exception {
        String[] lines = new String(System.in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).split("\\n", -1);
${decls}
        Solution sol = new Solution();
${call}
        System.out.flush();
        String out = (result == null && ${sig.returnType === 'ListNode' || sig.returnType === 'TreeNode'}) ? "[]" : RL.ser(result);
        System.out.print("\\n__RL_RESULT__ " + out + "\\n");
        System.out.flush();
    }
}
`;
  return { source: PRELUDE + code + '\n' + SUPPORT + main, lineOffset: 1 };
}

function starter(sig) {
  const lines = [];
  if (usesType(sig, 'ListNode')) {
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
  if (usesType(sig, 'TreeNode')) {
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
  const params = sig.params.map((p) => `${TYPES[p.type].java} ${p.name}`).join(', ');
  lines.push(
    'class Solution {',
    `    public ${TYPES[sig.returnType].java} ${sig.functionName}(${params}) {`,
    '        ',
    '    }',
    '}',
    ''
  );
  return lines.join('\n');
}

module.exports = { build, starter };
