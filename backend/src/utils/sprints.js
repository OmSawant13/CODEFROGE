/**
 * Sprints: the DSA concepts to master for a target package (LPA), each backed by problems.
 *
 * The levels follow the 60-day placement plan the problem set is based on (problems/path.js):
 *   3 LPA  = Days 1-24  (Foundation + Core Patterns)
 *   6 LPA  = Days 25-36 (Binary Search, Heaps, Recursion & Backtracking)
 *   12 LPA = Days 37-47 (Trees, Graphs)
 *   25+ LPA = Days 48-60 (Dynamic Programming, Bits & Greedy, Mock rounds)
 * Each concept is a range of plan days; its problems are that range's problems in plan order,
 * so the sprints can never drift from the plan. Levels are cumulative.
 *
 * This is a rough guide built from what coding rounds at each level typically test. Actual
 * offers also depend on projects, communication, college, company and the year's market.
 */
const PATH = require('../../problems/path');

/*
 * Checkpoints: one problem per concept that must be Accepted before the next concept unlocks.
 * Hand-picked for 3 LPA (a representative problem, never a stretch one); other concepts use their
 * first Medium problem in plan order (or the last problem if there is no Medium).
 */
const CHECKPOINTS = {
  'programming-basics': 'merge-sorted-array',
  'time-and-space-complexity': 'majority-element',
  'hashmaps-and-sets': 'group-anagrams',
  'two-pointers': '3sum',
  'sliding-window': 'longest-substring-without-repeating-characters',
  'prefix-sum': 'subarray-sum-equals-k',
  'kadane-s-algorithm': 'maximum-product-subarray',
  'linked-lists': 'remove-nth-node-from-end-of-list',
  'merge-intervals': 'merge-intervals',
  stacks: 'daily-temperatures',
};

const LEVELS = [
  {
    id: '3-lpa',
    label: '3 LPA',
    title: 'Clear the coding round',
    audience: 'Mass-hiring drives and service companies',
    rounds: 'Usually 1-2 questions in 45-90 minutes, often next to an aptitude test. Clean, correct code on arrays, strings and the core patterns matters more than clever tricks. Hard problems here are stretch goals.',
    concepts: [
      { name: 'Programming basics', days: [1, 3], learn: ['Loops and conditions without off-by-one errors', 'Traversing and updating arrays', 'A first look at linked lists'] },
      { name: 'Time and space complexity', days: [4, 4], learn: ['Big-O by counting loops', 'Brute force first, then optimise', 'Trading memory for speed'] },
      { name: 'Hashmaps and sets', days: [5, 5], learn: ['Counting and lookup in O(1)', 'Choosing a good key', 'Grouping and frequency'] },
      { name: 'Two pointers', days: [6, 8], learn: ['Pointers from both ends of a sorted array', 'Read/write pointers for in-place changes', 'Skipping duplicates'] },
      { name: 'Sliding window', days: [9, 12], learn: ['Fixed-size windows', 'Grow right, shrink left', 'What to track inside the window'] },
      { name: 'Prefix sum', days: [13, 14], learn: ['Range sums in O(1)', 'Prefix sum + hash map to count subarrays', 'Prefix and suffix products'] },
      { name: "Kadane's algorithm", days: [15, 16], learn: ['Best subarray ending here', 'Tracking min and max together', 'Circular and one-deletion variants'] },
      { name: 'Linked lists', days: [17, 20], learn: ['Slow and fast pointers', 'Cycle detection', 'Reversing links, also in groups'] },
      { name: 'Merge intervals', days: [21, 22], learn: ['Sort by start or by end', 'Merging overlaps', 'Sweeping with a difference array'] },
      { name: 'Stacks', days: [23, 24], learn: ['Stacks that carry extra info', 'Expression evaluation', 'Monotonic stacks for "next greater"'] },
    ],
  },
  {
    id: '6-lpa',
    label: '6 LPA',
    title: 'Know the core algorithms',
    audience: 'Better-paying service roles and smaller product companies',
    rounds: 'Usually 2-3 easy-to-medium questions, sometimes a live interview where you explain your approach and its complexity.',
    concepts: [
      { name: 'Binary search', days: [25, 28], learn: ['Classic and lower-bound search', 'Rotated arrays and peaks', 'Binary search on the answer'] },
      { name: 'Heaps', days: [29, 32], learn: ['Min-heap vs. max-heap', 'Top-k with a size-k heap', 'Greedy choices with a heap'] },
      { name: 'Recursion and backtracking', days: [33, 36], learn: ['Base case and recursive case', 'Choose, explore, un-choose', 'Pruning and skipping duplicates'] },
    ],
  },
  {
    id: '12-lpa',
    label: '12 LPA',
    title: 'Crack product-company rounds',
    audience: 'Product companies and well-funded startups',
    rounds: 'Usually 2-4 rounds of medium problems. You are expected to reach an optimal solution, explain trade-offs and handle edge cases without hints.',
    concepts: [
      { name: 'Binary trees and BSTs', days: [37, 41], learn: ['Traversals with recursion and queues', 'Returning values up the tree', 'BST ordering and lowest common ancestor'] },
      { name: 'Graphs', days: [42, 47], learn: ['Grids as graphs, BFS and DFS', 'Topological sort and bipartite checks', 'Dijkstra, Bellman-Ford and minimum spanning trees'] },
    ],
  },
  {
    id: '25-lpa',
    label: '25+ LPA',
    title: 'Stand out in top-tier interviews',
    audience: 'Top product companies and high-paying startups',
    rounds: 'Several rounds with medium-hard and hard problems, follow-ups that change the constraints, and design-style questions. Speed and clear communication both count.',
    concepts: [
      { name: 'Dynamic programming', days: [48, 53], learn: ['Defining the state', 'Knapsack, LIS and two-string DP', 'Grid and state-machine DP'] },
      { name: 'Bit manipulation and greedy', days: [54, 54], learn: ['XOR and bit counting', 'Proving a greedy choice is safe'] },
      { name: 'Mock interview rounds', days: [55, 60], learn: ['Mixed problems under time pressure', 'Design problems like LRU Cache', 'Explaining your approach out loud'] },
    ],
  },
];

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pathEntries = Object.entries(PATH)
  .map(([slug, step]) => ({ slug, ...step }))
  .sort((a, b) => a.order - b.order);

const SPRINTS = LEVELS.map((level) => {
  const concepts = level.concepts.map((c) => {
    const steps = pathEntries.filter((e) => e.day >= c.days[0] && e.day <= c.days[1]);
    const id = slugify(c.name);
    return {
      id,
      name: c.name,
      checkpoint: CHECKPOINTS[id] || null,
      days: c.days,
      learn: c.learn,
      problems: steps.map((e) => e.slug),
      problemDays: Object.fromEntries(steps.map((e) => [e.slug, e.day])),
      // The plan's days for this concept with the sheet's topic for each, e.g. Day 2 "If-Else, Loops, Conditionals".
      schedule: [...new Map(steps.map((e) => [e.day, e.topic])).entries()].map(([day, topic]) => ({ day, topic })),
    };
  });
  const first = level.concepts[0].days[0];
  const last = level.concepts[level.concepts.length - 1].days[1];
  return { ...level, days: [first, last], concepts };
});

function allSprintSlugs() {
  return SPRINTS.flatMap((s) => s.concepts.flatMap((c) => c.problems));
}

module.exports = { SPRINTS, CHECKPOINTS, allSprintSlugs };
