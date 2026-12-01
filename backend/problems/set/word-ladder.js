const { LOWER } = require('../_lib');

module.exports = {
  slug: 'word-ladder',
  title: 'Word Ladder',
  difficulty: 'Hard',
  tags: ['Graphs', 'Strings'],
  leetcode: 'https://leetcode.com/problems/word-ladder/',
  statement: `You can change \`beginWord\` into \`endWord\` one letter at a time, and every word along the way (after the first) must be in \`wordList\`.

Return the number of words in the **shortest** such chain, including both ends, or \`0\` if no chain exists.`,
  constraints: [
    '1 <= beginWord.length <= 10',
    'endWord and every word in wordList have the same length as beginWord',
    '1 <= wordList.length <= 5000',
    'All words are lowercase and wordList has no duplicates.',
  ],
  signature: {
    functionName: 'ladderLength',
    params: [
      { name: 'beginWord', type: 'string' },
      { name: 'endWord', type: 'string' },
      { name: 'wordList', type: 'list<string>' },
    ],
    returnType: 'int',
  },
  examples: [
    {
      args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']],
      output: 5,
      explanation: 'hit → hot → dot → dog → cog.',
    },
    { args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log']], output: 0, explanation: 'cog is not in the list.' },
  ],
  edgeCases: [['a', 'c', ['a', 'b', 'c']], ['hot', 'dog', ['hot', 'dog']], ['abc', 'abd', ['abd']]],
  generate(rng) {
    const out = [];
    for (const [len, count, alpha] of [[3, 50, 'abcd'], [4, 400, 'abcde'], [5, 3000, 'abcdef'], [6, 5000, LOWER.slice(0, 5)]]) {
      const words = new Set();
      while (words.size < count) words.add(rng.string(len, alpha));
      const list = [...words];
      out.push([rng.string(len, alpha), rng.pick(list), rng.shuffle(list)]);
    }
    return out;
  },
  reference: `class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: List[str]) -> int:
        words = set(wordList)
        if endWord not in words:
            return 0
        q, seen = deque([(beginWord, 1)]), {beginWord}
        while q:
            w, d = q.popleft()
            if w == endWord:
                return d
            for i in range(len(w)):
                for c in 'abcdefghijklmnopqrstuvwxyz':
                    nw = w[:i] + c + w[i + 1:]
                    if nw in words and nw not in seen:
                        seen.add(nw)
                        q.append((nw, d + 1))
        return 0`,
  hints: [
    'Treat each word as a node; two words are connected if they differ in exactly one letter.',
    'Shortest path in an unweighted graph: which traversal finds it?',
  ],
  complexity: { time: 'O(N × L × 26)', space: 'O(N × L)' },
  editorial: `**BFS.** Start from beginWord. For each word in the queue, try changing every position to every letter; any result that is in the word list and not yet visited is one step further. The first time you reach endWord, its BFS depth is the answer.`,
};
