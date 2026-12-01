/**
 * Type table for LeetCode-style function problems.
 *
 * A problem's signature looks like:
 *   { functionName: 'twoSum',
 *     params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
 *     returnType: 'int[]' }
 *
 * Test input = one JSON value per parameter, one per line (LeetCode's own format):
 *   [2,7,11,15]
 *   9
 * Expected output = the JSON of the return value, e.g. [0,1].
 * Trees are level-order arrays with nulls ([3,9,20,null,null,15,7]); linked lists are arrays.
 *
 * `returnType: 'void'` + `outputParam: 'nums'` means "the function modifies nums in place;
 * judge nums afterwards" (Sort Colors, Rotate Image, Reverse String...).
 */

// name -> how it is spelled in each language's starter code
const TYPES = {
  int: { py: 'int', js: 'number', java: 'int', cpp: 'int' },
  long: { py: 'int', js: 'number', java: 'long', cpp: 'long long' },
  double: { py: 'float', js: 'number', java: 'double', cpp: 'double' },
  bool: { py: 'bool', js: 'boolean', java: 'boolean', cpp: 'bool' },
  string: { py: 'str', js: 'string', java: 'String', cpp: 'string' },
  char: { py: 'str', js: 'character', java: 'char', cpp: 'char' },

  'int[]': { py: 'List[int]', js: 'number[]', java: 'int[]', cpp: 'vector<int>' },
  'long[]': { py: 'List[int]', js: 'number[]', java: 'long[]', cpp: 'vector<long long>' },
  'double[]': { py: 'List[float]', js: 'number[]', java: 'double[]', cpp: 'vector<double>' },
  'bool[]': { py: 'List[bool]', js: 'boolean[]', java: 'boolean[]', cpp: 'vector<bool>' },
  'string[]': { py: 'List[str]', js: 'string[]', java: 'String[]', cpp: 'vector<string>' },
  'char[]': { py: 'List[str]', js: 'character[]', java: 'char[]', cpp: 'vector<char>' },
  'int[][]': { py: 'List[List[int]]', js: 'number[][]', java: 'int[][]', cpp: 'vector<vector<int>>' },
  'char[][]': { py: 'List[List[str]]', js: 'character[][]', java: 'char[][]', cpp: 'vector<vector<char>>' },

  // Java's LeetCode signatures use List<...> for these; other languages treat them like arrays.
  'list<int>': { py: 'List[int]', js: 'number[]', java: 'List<Integer>', cpp: 'vector<int>' },
  'list<string>': { py: 'List[str]', js: 'string[]', java: 'List<String>', cpp: 'vector<string>' },
  'list<list<int>>': {
    py: 'List[List[int]]',
    js: 'number[][]',
    java: 'List<List<Integer>>',
    cpp: 'vector<vector<int>>',
  },
  'list<list<string>>': {
    py: 'List[List[str]]',
    js: 'string[][]',
    java: 'List<List<String>>',
    cpp: 'vector<vector<string>>',
  },

  ListNode: { py: 'Optional[ListNode]', js: 'ListNode', java: 'ListNode', cpp: 'ListNode*' },
  TreeNode: { py: 'Optional[TreeNode]', js: 'TreeNode', java: 'TreeNode', cpp: 'TreeNode*' },

  void: { py: 'None', js: 'void', java: 'void', cpp: 'void' },
};

const COMPARE_MODES = ['exact', 'unordered', 'unordered-nested', 'float'];

function isArrayType(t) {
  return t.endsWith('[]') || t.startsWith('list<');
}

/** Throws a readable error when a signature is malformed. */
function validateSignature(sig) {
  if (!sig || typeof sig !== 'object') throw new Error('signature is required');
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(sig.functionName || '')) {
    throw new Error(`invalid functionName: ${sig.functionName}`);
  }
  if (!Array.isArray(sig.params) || sig.params.length === 0) throw new Error('params must be a non-empty array');
  for (const p of sig.params) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(p.name || '')) throw new Error(`invalid param name: ${p.name}`);
    if (!TYPES[p.type] || p.type === 'void') throw new Error(`unsupported param type: ${p.type}`);
  }
  if (!TYPES[sig.returnType]) throw new Error(`unsupported return type: ${sig.returnType}`);
  if (sig.returnType === 'void') {
    const out = sig.params.find((p) => p.name === sig.outputParam);
    if (!out) throw new Error('void functions need outputParam naming the parameter to judge');
  }
  if (sig.compareMode && !COMPARE_MODES.includes(sig.compareMode)) {
    throw new Error(`unknown compareMode: ${sig.compareMode}`);
  }
  return true;
}

function usesType(sig, name) {
  return sig.returnType === name || sig.params.some((p) => p.type === name);
}

module.exports = { TYPES, COMPARE_MODES, isArrayType, validateSignature, usesType };
