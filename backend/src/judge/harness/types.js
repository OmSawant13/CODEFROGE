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
  'ListNode[]': { py: 'List[Optional[ListNode]]', js: 'ListNode[]', java: 'ListNode[]', cpp: 'vector<ListNode*>' },
  // A node inside another TreeNode param, given in the input by its value (LCA problems).
  TreeNodeRef: { py: "'TreeNode'", js: 'TreeNode', java: 'TreeNode', cpp: 'TreeNode*' },
  // Graph node with .val and .neighbors, given as a 1-indexed adjacency list (Clone Graph).
  GraphNode: { py: "Optional['Node']", js: '_Node', java: 'Node', cpp: 'Node*' },

  void: { py: 'None', js: 'void', java: 'void', cpp: 'void' },
};

const COMPARE_MODES = ['exact', 'unordered', 'unordered-nested', 'float'];

function isArrayType(t) {
  return t.endsWith('[]') || t.startsWith('list<');
}

const NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;

function isDesign(sig) {
  return sig && sig.kind === 'design';
}

/** Parameters the user's function actually receives (hidden ones only shape the input). */
function visibleParams(sig) {
  return (sig.params || []).filter((p) => !p.hidden);
}

function checkParams(params, where) {
  if (!Array.isArray(params)) throw new Error(`${where}: params must be an array`);
  for (const p of params) {
    if (!NAME_RE.test(p.name || '')) throw new Error(`${where}: invalid param name: ${p.name}`);
    if (!TYPES[p.type] || p.type === 'void') throw new Error(`${where}: unsupported param type: ${p.type}`);
  }
}

/**
 * Throws a readable error when a signature is malformed.
 *
 * Function problems: { functionName, params, returnType, outputParam?, compareMode?,
 *   returnAs?: 'val' | 'index', indexIn?, api?: 'isBadVersion', apiParam? }
 *   params may carry: hidden (read from input, not passed), cycle: '<param>' (link the list's tail
 *   to that index), joinTo: { list, at, keep } (share a tail with another list), in: '<tree param>'
 *   (for TreeNodeRef).
 * Design problems: { kind: 'design', className, constructorParams, methods: [{ name, params, returnType }] }
 *   Input is LeetCode's two lines: ["Cls","op",...] and [[ctor args],[op args],...].
 */
function validateSignature(sig) {
  if (!sig || typeof sig !== 'object') throw new Error('signature is required');
  if (sig.compareMode && !COMPARE_MODES.includes(sig.compareMode)) {
    throw new Error(`unknown compareMode: ${sig.compareMode}`);
  }
  if (isDesign(sig)) {
    if (!NAME_RE.test(sig.className || '')) throw new Error(`invalid className: ${sig.className}`);
    checkParams(sig.constructorParams || [], 'constructor');
    if (!Array.isArray(sig.methods) || sig.methods.length === 0) throw new Error('design problems need methods');
    for (const m of sig.methods) {
      if (!NAME_RE.test(m.name || '')) throw new Error(`invalid method name: ${m.name}`);
      checkParams(m.params, m.name);
      if (!TYPES[m.returnType]) throw new Error(`${m.name}: unsupported return type ${m.returnType}`);
    }
    return true;
  }
  if (!NAME_RE.test(sig.functionName || '')) throw new Error(`invalid functionName: ${sig.functionName}`);
  if (!Array.isArray(sig.params) || sig.params.length === 0) throw new Error('params must be a non-empty array');
  checkParams(sig.params, sig.functionName);
  const names = new Set(sig.params.map((p) => p.name));
  for (const p of sig.params) {
    if (p.cycle && !names.has(p.cycle)) throw new Error(`${p.name}: cycle refers to unknown param ${p.cycle}`);
    if (p.joinTo && !['list', 'at', 'keep'].every((k) => names.has(p.joinTo[k]))) {
      throw new Error(`${p.name}: joinTo needs list, at and keep params`);
    }
    if (p.type === 'TreeNodeRef' && !names.has(p.in)) throw new Error(`${p.name}: TreeNodeRef needs "in"`);
  }
  if (!TYPES[sig.returnType]) throw new Error(`unsupported return type: ${sig.returnType}`);
  if (sig.returnType === 'void' && !names.has(sig.outputParam)) {
    throw new Error('void functions need outputParam naming the parameter to judge');
  }
  if (sig.alsoReturnParam && !names.has(sig.alsoReturnParam)) throw new Error('alsoReturnParam must name a param');
  if (sig.returnAs && !['val', 'index'].includes(sig.returnAs)) throw new Error(`unknown returnAs: ${sig.returnAs}`);
  if (sig.returnAs === 'index' && !names.has(sig.indexIn)) throw new Error('returnAs index needs indexIn');
  if (sig.api && !(sig.api === 'isBadVersion' && names.has(sig.apiParam))) throw new Error(`unsupported api: ${sig.api}`);
  return true;
}

function usesType(sig, name) {
  if (isDesign(sig)) {
    return [...(sig.constructorParams || []), ...sig.methods.flatMap((m) => [...m.params, { type: m.returnType }])].some(
      (p) => p.type === name
    );
  }
  return sig.returnType === name || sig.params.some((p) => p.type === name);
}

module.exports = { TYPES, COMPARE_MODES, isArrayType, isDesign, visibleParams, validateSignature, usesType };
