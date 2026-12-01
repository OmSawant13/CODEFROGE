module.exports = {
  slug: 'longest-substring-without-repeating-characters',
  title: 'Longest Substring Without Repeating Characters',
  difficulty: 'Medium',
  tags: ['Strings', 'Hash Maps', 'Sliding Window'],
  leetcode: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
  statement: `Return the length of the longest **contiguous** piece of \`s\` in which no character appears twice.`,
  constraints: ['0 <= s.length <= 5 * 10^4', 's consists of English letters, digits, symbols and spaces.'],
  signature: { functionName: 'lengthOfLongestSubstring', params: [{ name: 's', type: 'string' }], returnType: 'int' },
  examples: [
    { args: ['abcabcbb'], output: 3, explanation: '"abc" is the longest.' },
    { args: ['bbbbb'], output: 1 },
    { args: ['pwwkew'], output: 3, explanation: '"wke". Note "pwke" is not contiguous.' },
  ],
  edgeCases: [[''], [' '], ['au'], ['dvdf'], ['abba'], ['tmmzuxt']],
  generate(rng) {
    const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
    return [
      [rng.string(100, 'abc')],
      [rng.string(1000, 'abcdefghijklmnopqrstuvwxyz')],
      [rng.string(50000, ascii)],
      [rng.string(50000, 'ab')],
    ];
  },
  reference: `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last, start, best = {}, 0, 0
        for i, c in enumerate(s):
            if last.get(c, -1) >= start:
                start = last[c] + 1
            last[c] = i
            best = max(best, i - start + 1)
        return best`,
  hints: [
    'Keep a window that never contains a repeat. When a repeat enters, where must the window start now?',
  ],
  complexity: { time: 'O(n)', space: 'O(k), k = alphabet size' },
  editorial: `**Sliding window.** Remember the last index of every character. When character c was last seen inside the current window, move the window start just past that position. The window is always repeat-free, so track its largest size.`,
};
