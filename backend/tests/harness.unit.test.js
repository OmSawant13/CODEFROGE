const { jsonOutputsMatch } = require('../src/judge/checker');
const { parseResult, remapLines, starterCodes } = require('../src/judge/harness');
const { validateSignature } = require('../src/judge/harness/types');

describe('harness: JSON checker modes', () => {
  it('exact compares values, not spacing', () => {
    expect(jsonOutputsMatch('[0,1]', '[0, 1]')).toBe(true);
    expect(jsonOutputsMatch('[1,0]', '[0,1]')).toBe(false);
    expect(jsonOutputsMatch('true', 'true')).toBe(true);
    expect(jsonOutputsMatch('"abc"', '"abd"')).toBe(false);
  });

  it('unordered ignores top-level order only', () => {
    expect(jsonOutputsMatch('[1,0]', '[0,1]', 'unordered')).toBe(true);
    expect(jsonOutputsMatch('[[2,1],[3]]', '[[3],[1,2]]', 'unordered')).toBe(false);
  });

  it('unordered-nested ignores order inside and between groups', () => {
    expect(
      jsonOutputsMatch('[["tan","nat"],["bat"]]', '[["bat"],["nat","tan"]]', 'unordered-nested')
    ).toBe(true);
    expect(jsonOutputsMatch('[[1,2]]', '[[1,2],[3]]', 'unordered-nested')).toBe(false);
  });

  it('float allows small differences', () => {
    expect(jsonOutputsMatch('2.5', '2.50000', 'float')).toBe(true);
    expect(jsonOutputsMatch('2.000001', '2', 'float')).toBe(true);
    expect(jsonOutputsMatch('2.01', '2', 'float')).toBe(false);
  });

  it('treats unparseable output as wrong', () => {
    expect(jsonOutputsMatch('', '1')).toBe(false);
    expect(jsonOutputsMatch('[1,', '[1]')).toBe(false);
  });
});

describe('harness: result parsing and error lines', () => {
  it('splits user prints from the returned value (last marker wins)', () => {
    const out = 'debug 1\n__RL_RESULT__ [9]\nmore\n\n__RL_RESULT__ [0,1]\n';
    // A fake marker printed by the user is just part of their output; print()'s trailing newline is trimmed.
    expect(parseResult(out)).toEqual({ userStdout: 'debug 1\n__RL_RESULT__ [9]\nmore', result: '[0,1]' });
    expect(parseResult('\n__RL_RESULT__ 5\n')).toEqual({ userStdout: '', result: '5' });
    expect(parseResult('no marker').result).toBeNull();
  });

  it('shifts error line numbers back into the user’s code', () => {
    expect(remapLines('File "/box/main.py", line 20, in f', 'python', 17, 10)).toBe('File "/box/main.py", line 3, in f');
    expect(remapLines('main.cpp:5:12: error', 'cpp17', 2, 10)).toBe('main.cpp:3:12: error');
    expect(remapLines('Main.java:300: error', 'java', 1, 10)).toBe('Main.java:300 (judge harness): error');
  });
});

describe('harness: signatures and starter code', () => {
  const sig = {
    functionName: 'reverseList',
    params: [{ name: 'head', type: 'ListNode' }],
    returnType: 'ListNode',
  };

  it('generates LeetCode-shaped starter code for every language', () => {
    const s = starterCodes(sig);
    expect(s.python).toContain('def reverseList(self, head: Optional[ListNode]) -> Optional[ListNode]:');
    expect(s.javascript).toContain('var reverseList = function(head) {');
    expect(s.java).toContain('public ListNode reverseList(ListNode head) {');
    expect(s.cpp17).toContain('ListNode* reverseList(ListNode* head) {');
    expect(s.cpp17).toContain('Definition for singly-linked list.');
  });

  it('passes containers by reference in C++', () => {
    const s = starterCodes({
      functionName: 'twoSum',
      params: [{ name: 'nums', type: 'int[]' }, { name: 'target', type: 'int' }],
      returnType: 'int[]',
    });
    expect(s.cpp17).toContain('vector<int> twoSum(vector<int>& nums, int target)');
  });

  it('rejects malformed signatures', () => {
    expect(() => validateSignature({ functionName: 'f', params: [{ name: 'x', type: 'banana' }], returnType: 'int' })).toThrow(/unsupported param type/);
    expect(() => validateSignature({ functionName: 'f', params: [{ name: 'x', type: 'int[]' }], returnType: 'void' })).toThrow(/outputParam/);
    expect(() => validateSignature({ functionName: '1bad', params: [{ name: 'x', type: 'int' }], returnType: 'int' })).toThrow(/functionName/);
  });
});
