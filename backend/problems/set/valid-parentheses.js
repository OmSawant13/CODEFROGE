module.exports = {
  slug: 'valid-parentheses',
  title: 'Valid Parentheses',
  difficulty: 'Easy',
  tags: ['Strings', 'Stacks'],
  leetcode: 'https://leetcode.com/problems/valid-parentheses/',
  statement: `A string \`s\` contains only the characters \`(\`, \`)\`, \`[\`, \`]\`, \`{\` and \`}\`.

Return \`true\` if every bracket is closed by the **same type** of bracket, in the **right order**, and every closing bracket has a matching opener. Otherwise return \`false\`.`,
  constraints: ['1 <= s.length <= 10^4', 's consists only of the characters ()[]{}'],
  signature: { functionName: 'isValid', params: [{ name: 's', type: 'string' }], returnType: 'bool' },
  examples: [
    { args: ['()[]{}'], output: true },
    { args: ['([)]'], output: false, explanation: 'The ] closes a ( that is still open.' },
    { args: ['{[]}'], output: true },
  ],
  edgeCases: [['('], [')'], ['(('], ['(([]){})()'], [']['], ['{[()()]}'], ['{[(])}']],
  generate(rng) {
    const pairs = ['()', '[]', '{}'];
    const valid = (n) => {
      // Build a balanced string by pushing/popping a random stack.
      const stack = [];
      let s = '';
      while (s.length + stack.length < n || stack.length) {
        if (s.length + stack.length < n && (stack.length === 0 || rng.bool())) {
          const p = rng.pick(pairs);
          s += p[0];
          stack.push(p[1]);
        } else {
          s += stack.pop();
        }
      }
      return s;
    };
    const out = [];
    for (const n of [10, 100, 1000, 10000]) {
      const v = valid(n);
      out.push([v]);
      const chars = v.split('');
      const k = rng.int(0, chars.length - 1);
      chars[k] = rng.pick('()[]{}'.split(''));
      out.push([chars.join('')]);
    }
    return out;
  },
  reference: `class Solution:
    def isValid(self, s: str) -> bool:
        match = {')': '(', ']': '[', '}': '{'}
        stack = []
        for c in s:
            if c in match:
                if not stack or stack.pop() != match[c]:
                    return False
            else:
                stack.append(c)
        return not stack`,
  hints: [
    'The most recently opened bracket must be the first one to close.',
    'A stack gives you exactly "the most recent one" in O(1).',
  ],
  complexity: { time: 'O(n)', space: 'O(n)' },
  editorial: `Push every opening bracket on a stack. For a closing bracket, the top of the stack must be its partner; pop it. If the stack is empty at a closer, or not empty at the end, the string is invalid.`,
};
