/**
 * Sprints: the DSA concepts to master for a target package (LPA), each backed by problems from
 * the problem set. Levels are cumulative: 12 LPA assumes everything in 3 LPA and 6 LPA.
 *
 * This is a rough guide built from what coding rounds at each level typically test. Actual
 * offers also depend on projects, communication, college, company and the year's market.
 */
const SPRINTS = [
  {
    id: '3-lpa',
    label: '3 LPA',
    title: 'Clear the coding round',
    audience: 'Mass-hiring drives and service companies',
    rounds: 'Usually 1-2 easy questions in 45-90 minutes, often next to an aptitude test. Clean, correct code on arrays, strings and simple math matters more than clever tricks.',
    weeks: 3,
    concepts: [
      {
        id: 'loops-math',
        name: 'Loops and basic math',
        learn: ['Writing loops without off-by-one errors', 'Digits of a number, divisibility, powers of two', 'Dry-running code on paper'],
        problems: ['fizz-buzz', 'number-of-steps-to-reduce-a-number-to-zero', 'fibonacci-number', 'power-of-two', 'happy-number'],
      },
      {
        id: 'arrays',
        name: 'Arrays',
        learn: ['Traversal and in-place updates', 'Running totals', 'Copying vs. modifying in place'],
        problems: ['concatenation-of-array', 'running-sum-of-1d-array', 'richest-customer-wealth', 'remove-element', 'move-zeroes', 'find-pivot-index'],
      },
      {
        id: 'strings',
        name: 'Strings',
        learn: ['Reversing and comparing', 'Character counts', 'Skipping characters you do not care about'],
        problems: ['reverse-string', 'valid-palindrome', 'valid-anagram'],
      },
      {
        id: 'hashing-basics',
        name: 'Hashing basics',
        learn: ['HashMap / dict / unordered_map', 'Counting with a map', 'Trading memory for speed'],
        problems: ['two-sum', 'contains-duplicate', 'majority-element', 'single-number'],
      },
      {
        id: 'sorting-searching',
        name: 'Sorting and binary search',
        learn: ['When sorting first makes a problem easy', 'Classic binary search', 'Lower bound (insert position)'],
        problems: ['binary-search', 'search-insert-position', 'remove-duplicates-from-sorted-array', 'merge-sorted-array'],
      },
      {
        id: 'stack-basics',
        name: 'Stack and queue basics',
        learn: ['Last-in-first-out vs. first-in-first-out', 'Matching brackets'],
        problems: ['valid-parentheses', 'implement-queue-using-stacks'],
      },
      {
        id: 'linked-list-basics',
        name: 'Linked list basics',
        learn: ['Walking a list with a pointer', 'Reversing links', 'Slow and fast pointers'],
        problems: ['reverse-linked-list', 'middle-of-the-linked-list'],
      },
      {
        id: 'first-patterns',
        name: 'First patterns',
        learn: ['Keeping the best value so far', "Kadane's algorithm"],
        problems: ['best-time-to-buy-and-sell-stock', 'maximum-subarray', 'climbing-stairs'],
      },
    ],
  },
  {
    id: '6-lpa',
    label: '6 LPA',
    title: 'Know the core patterns',
    audience: 'Better-paying service roles and smaller product companies',
    rounds: 'Usually 2-3 easy-to-medium questions, sometimes a live interview where you explain your approach and its complexity.',
    weeks: 5,
    concepts: [
      {
        id: 'two-pointers',
        name: 'Two pointers',
        learn: ['Pointers from both ends of a sorted array', 'Read/write pointers', 'Avoiding duplicate answers'],
        problems: ['two-sum-ii-input-array-is-sorted', '3sum', 'container-with-most-water', 'sort-colors'],
      },
      {
        id: 'sliding-window',
        name: 'Sliding window',
        learn: ['Fixed-size windows', 'Grow right, shrink left', 'What to track inside the window'],
        problems: ['maximum-average-subarray-i', 'longest-substring-without-repeating-characters', 'max-consecutive-ones-iii', 'minimum-size-subarray-sum', 'fruit-into-baskets'],
      },
      {
        id: 'prefix-sums',
        name: 'Prefix sums',
        learn: ['Range sums in O(1)', 'Prefix sum + hash map to count subarrays', 'Prefix and suffix products'],
        problems: ['range-sum-query-immutable', 'subarray-sum-equals-k', 'product-of-array-except-self'],
      },
      {
        id: 'hashing-advanced',
        name: 'Hashing, going further',
        learn: ['Choosing a good key', 'Grouping', 'Frequency buckets'],
        problems: ['group-anagrams', 'top-k-frequent-elements', 'longest-consecutive-sequence'],
      },
      {
        id: 'linked-lists',
        name: 'Linked lists',
        learn: ['Dummy head nodes', 'Cycle detection', 'Two lists at once'],
        problems: ['linked-list-cycle', 'remove-nth-node-from-end-of-list', 'palindrome-linked-list', 'remove-duplicates-from-sorted-list', 'intersection-of-two-linked-lists', 'add-two-numbers'],
      },
      {
        id: 'stacks',
        name: 'Stacks and monotonic stacks',
        learn: ['Stacks that carry extra info', 'Expression evaluation', 'Next greater element'],
        problems: ['min-stack', 'evaluate-reverse-polish-notation', 'next-greater-element-i', 'daily-temperatures'],
      },
      {
        id: 'binary-search-variants',
        name: 'Binary search variants',
        learn: ['First/last occurrence', 'Rotated arrays', 'Searching a 2D matrix'],
        problems: ['first-bad-version', 'find-first-and-last-position-of-element-in-sorted-array', 'search-in-rotated-sorted-array', 'find-minimum-in-rotated-sorted-array', 'find-peak-element', 'search-a-2d-matrix'],
      },
      {
        id: 'recursion',
        name: 'Recursion',
        learn: ['Base case and recursive case', 'Generating all subsets and orderings'],
        problems: ['subsets', 'permutations'],
      },
      {
        id: 'tree-basics',
        name: 'Binary tree basics',
        learn: ['Inorder / preorder traversal', 'Level-order with a queue', 'Recursing on left and right'],
        problems: ['binary-tree-inorder-traversal', 'binary-tree-preorder-traversal', 'binary-tree-level-order-traversal', 'maximum-depth-of-binary-tree', 'same-tree', 'symmetric-tree'],
      },
      {
        id: 'matrices',
        name: 'Matrices',
        learn: ['Walking boundaries', 'In-place transforms', 'Using the matrix itself as storage'],
        problems: ['spiral-matrix', 'rotate-image', 'set-matrix-zeroes'],
      },
    ],
  },
  {
    id: '12-lpa',
    label: '12 LPA',
    title: 'Crack product-company rounds',
    audience: 'Product companies and well-funded startups',
    rounds: 'Usually 2-4 rounds of medium problems. You are expected to reach an optimal solution, explain trade-offs and handle edge cases without hints.',
    weeks: 8,
    concepts: [
      {
        id: 'windows-advanced',
        name: 'Sliding window, advanced',
        learn: ['Windows with counts', '"At most k" tricks', 'Minimum windows'],
        problems: ['longest-repeating-character-replacement', 'permutation-in-string', 'subarray-product-less-than-k', 'count-number-of-nice-subarrays', 'minimum-window-substring'],
      },
      {
        id: 'prefix-advanced',
        name: 'Prefix sums with remainders',
        learn: ['Balancing 0s and 1s', 'Prefix sums modulo k'],
        problems: ['contiguous-array', 'continuous-subarray-sum'],
      },
      {
        id: 'kadane-variants',
        name: 'Kadane variants',
        learn: ['Tracking min and max together', 'Circular arrays', 'States like "one deletion used"'],
        problems: ['maximum-product-subarray', 'maximum-sum-circular-subarray', 'best-time-to-buy-and-sell-stock-ii'],
      },
      {
        id: 'intervals',
        name: 'Intervals',
        learn: ['Sort by start or by end', 'Merging', 'Sweep with a difference array'],
        problems: ['merge-intervals', 'insert-interval', 'non-overlapping-intervals', 'minimum-number-of-arrows-to-burst-balloons', 'interval-list-intersections', 'car-pooling'],
      },
      {
        id: 'heaps',
        name: 'Heaps',
        learn: ['Min-heap vs. max-heap', 'Top-k with a size-k heap', 'Greedy choices with a heap'],
        problems: ['kth-largest-element-in-an-array', 'last-stone-weight', 'kth-largest-element-in-a-stream', 'k-closest-points-to-origin', 'sort-characters-by-frequency', 'task-scheduler', 'reorganize-string'],
      },
      {
        id: 'binary-search-answer',
        name: 'Binary search on the answer',
        learn: ['Spotting a monotonic "is it feasible?" check', 'Choosing low and high bounds'],
        problems: ['koko-eating-bananas', 'capacity-to-ship-packages-within-d-days', 'split-array-largest-sum'],
      },
      {
        id: 'linked-lists-advanced',
        name: 'Linked lists, advanced',
        learn: ["Floyd's cycle start", 'Merge sort on a list', 'Arrays as implicit linked lists'],
        problems: ['linked-list-cycle-ii', 'find-the-duplicate-number', 'rotate-list', 'sort-list'],
      },
      {
        id: 'backtracking',
        name: 'Backtracking',
        learn: ['Choose, explore, un-choose', 'Pruning', 'Skipping duplicates'],
        problems: ['combination-sum', 'subsets-ii', 'letter-combinations-of-a-phone-number', 'palindrome-partitioning', 'word-search'],
      },
      {
        id: 'trees-bst',
        name: 'Trees and BSTs',
        learn: ['Returning values up the recursion', 'BST ordering', 'Lowest common ancestor', 'Rebuilding a tree from traversals'],
        problems: ['lowest-common-ancestor-of-a-binary-tree', 'lowest-common-ancestor-of-a-binary-search-tree', 'search-in-a-binary-search-tree', 'validate-binary-search-tree', 'kth-smallest-element-in-a-bst', 'path-sum', 'diameter-of-binary-tree', 'two-sum-iv-input-is-a-bst', 'binary-tree-right-side-view', 'construct-binary-tree-from-preorder-and-inorder-traversal'],
      },
      {
        id: 'graphs',
        name: 'Graphs: BFS, DFS and topological sort',
        learn: ['Grids as graphs', 'Multi-source BFS', 'Cycle detection and topological order', 'Union-find'],
        problems: ['flood-fill', 'number-of-islands', 'max-area-of-island', 'rotting-oranges', '01-matrix', 'find-if-path-exists-in-graph', 'number-of-provinces', 'course-schedule', 'course-schedule-ii', 'is-graph-bipartite', 'surrounded-regions', 'clone-graph'],
      },
      {
        id: 'dp',
        name: 'Dynamic programming, 1D and grids',
        learn: ['Defining the state', 'Recurrence from small cases', 'Memoisation vs. tabulation'],
        problems: ['min-cost-climbing-stairs', 'house-robber', 'house-robber-ii', 'coin-change', 'decode-ways', 'unique-paths', 'minimum-path-sum', 'word-break', 'longest-increasing-subsequence', 'longest-palindromic-substring'],
      },
      {
        id: 'greedy-bits',
        name: 'Greedy and bit tricks',
        learn: ['Proving a greedy choice is safe', 'XOR and bit counting'],
        problems: ['jump-game', 'jump-game-ii', 'gas-station', 'partition-labels', 'counting-bits', 'single-number-ii'],
      },
    ],
  },
  {
    id: '25-lpa',
    label: '25+ LPA',
    title: 'Stand out in top-tier interviews',
    audience: 'Top product companies and high-paying startups',
    rounds: 'Several rounds with medium-hard and hard problems, follow-ups that change the constraints, and design-style questions. Speed and clear communication both count.',
    weeks: 8,
    concepts: [
      {
        id: 'hard-arrays',
        name: 'Hard array problems',
        learn: ['Two pointers with running maxima', 'Monotonic deques and stacks', 'Partitioning two sorted arrays'],
        problems: ['trapping-rain-water', 'sliding-window-maximum', 'largest-rectangle-in-histogram', 'median-of-two-sorted-arrays', '4sum', 'k-concatenation-maximum-sum', 'maximum-subarray-sum-with-one-deletion'],
      },
      {
        id: 'dp-advanced',
        name: 'Dynamic programming, advanced',
        learn: ['Two-string DP', 'Knapsack and counting', 'State machines'],
        problems: ['longest-common-subsequence', 'edit-distance', 'partition-equal-subset-sum', 'target-sum', 'coin-change-ii', 'maximal-square', 'best-time-to-buy-and-sell-stock-iii'],
      },
      {
        id: 'graphs-advanced',
        name: 'Weighted graphs',
        learn: ['Dijkstra', 'Bellman-Ford with limited edges', 'Minimum spanning trees', 'BFS over word graphs'],
        problems: ['shortest-path-in-binary-matrix', 'network-delay-time', 'path-with-minimum-effort', 'cheapest-flights-within-k-stops', 'swim-in-rising-water', 'min-cost-to-connect-all-points', 'word-ladder'],
      },
      {
        id: 'backtracking-hard',
        name: 'Hard backtracking',
        learn: ['Constraint sets', 'Tries to search many words at once'],
        problems: ['n-queens', 'sudoku-solver', 'word-search-ii'],
      },
      {
        id: 'greedy-heaps-hard',
        name: 'Greedy with heaps',
        learn: ['Deciding in hindsight', 'Sweeping time with a heap'],
        problems: ['furthest-building-you-can-reach', 'maximum-number-of-events-that-can-be-attended', 'ipo'],
      },
      {
        id: 'lists-trees-hard',
        name: 'Hard lists and trees',
        learn: ['Reversing in groups', 'k-way merge', 'Path sums through any node'],
        problems: ['reverse-nodes-in-k-group', 'merge-k-sorted-lists', 'binary-tree-maximum-path-sum'],
      },
      {
        id: 'design',
        name: 'Design problems',
        learn: ['Combining a hash map with a linked list', 'O(1) operations as a requirement'],
        problems: ['lru-cache'],
      },
    ],
  },
];

function allSprintSlugs() {
  return SPRINTS.flatMap((s) => s.concepts.flatMap((c) => c.problems));
}

module.exports = { SPRINTS, allSprintSlugs };
