/*
 * Lesson: Heaps (6 LPA, plan Days 29-32).
 * Min-heap vs max-heap, the size-k heap trick for Top-K, custom keys, greedy pairing
 * (reorganize string, ladders vs bricks, meeting scheduling), IPO, k-way merge and cooldowns.
 */
import { P, arr, tree, vars, text, opts, parseList, parseListAndNumber, listText } from './_kit.js';

// Tiny binary min-heap / max-heap helpers for interactive dry runs.
const heapPush = (h, v, cmp) => {
  h.push(v);
  let i = h.length - 1;
  while (i > 0) {
    const p = Math.floor((i - 1) / 2);
    if (cmp(h[i], h[p]) >= 0) break;
    [h[i], h[p]] = [h[p], h[i]];
    i = p;
  }
};
const heapPop = (h, cmp) => {
  const top = h[0];
  const last = h.pop();
  if (h.length) {
    h[0] = last;
    let i = 0;
    while (true) {
      let best = i;
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l < h.length && cmp(h[l], h[best]) < 0) best = l;
      if (r < h.length && cmp(h[r], h[best]) < 0) best = r;
      if (best === i) break;
      [h[i], h[best]] = [h[best], h[i]];
      i = best;
    }
  }
  return top;
};

const minCmp = (a, b) => a - b;
const maxCmp = (a, b) => b - a;

// ---------- Day 29 ----------

const TOPK_CODE = [
  'heap = []                           # min-heap of the k biggest seen',
  'for x in nums:',
  '    heappush(heap, x)',
  '    if len(heap) > k:',
  '        heappop(heap)               # drop the smallest of the group',
  'return heap[0]                      # kth largest is on top',
];
function simulateTopK({ nums, k }) {
  const kk = Math.max(1, Math.min(k, nums.length));
  const h = [];
  const f = [{ line: 0, say: `Want the ${kk}${kk === 1 ? 'st' : kk === 2 ? 'nd' : kk === 3 ? 'rd' : 'th'} LARGEST. Keep a MIN-heap limited to size ${kk}: its top is the gatekeeper.`, views: [arr(nums, { label: 'nums' }), vars({ k: kk })] }];
  let asked = false;
  nums.forEach((x, i) => {
    heapPush(h, x, minCmp);
    f.push({ line: 2, say: `Push ${x}. Min-heap holds [${h.join(', ')}] (smallest ${h[0]} sits at the root).`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), tree(h, { label: `min-heap (max size ${kk})`, marks: { 0: 'current' } })] });
    if (h.length > kk) {
      if (!asked) {
        asked = true;
        f.push({
          line: 4,
          say: `Heap size is ${h.length} (> ${kk}). One element must leave.`,
          views: [tree(h, { label: `min-heap (too big!)`, marks: { 0: 'bad' } }), vars({ top: h[0], k: kk })],
          ask: {
            q: `We want the ${kk} largest numbers overall. Why pop the SMALLEST (${h[0]})?`,
            options: opts('it is already too small to be top-k', 'heaps can only pop the biggest', 'to sort the array in place'),
            answer: 'it is already too small to be top-k',
            why: `There are already ${kk} numbers larger than or equal to ${h[0]} inside the heap, so ${h[0]} can never be in the top ${kk}.`,
          },
        });
      }
      const out = heapPop(h, minCmp);
      f.push({ line: 4, say: `Pop ${out}. Survivors (${kk} biggest so far): root is ${h[0]}.`, views: [tree(h, { label: `min-heap (size ${h.length})`, marks: { 0: 'new' } })] });
    }
  });
  f.push({ line: 5, say: `Top of the min-heap is ${h[0]}: the ${kk}th largest number. O(n log k) time.`, views: [tree(h, { label: 'final min-heap', marks: { 0: 'new' } }), text(`Answer: ${h[0]}`)] });
  return f;
}

const STONES_CODE = [
  'h = [-s for s in stones]; heapify(h)   # max-heap via negatives',
  'while len(h) > 1:',
  '    y = -heappop(h)                    # heaviest',
  '    x = -heappop(h)                    # second heaviest',
  '    if y != x: heappush(h, -(y - x))',
  'return -h[0] if h else 0',
];
function simulateStones(stones) {
  const h = [];
  stones.forEach((s) => heapPush(h, s, maxCmp));
  const f = [{ line: 0, say: 'Build a max-heap so the heaviest stone is always at the root.', views: [tree(h, { label: 'max-heap of stones', marks: { 0: 'current' } })] }];
  let asked = false;
  while (h.length > 1) {
    const y = heapPop(h, maxCmp);
    const x = heapPop(h, maxCmp);
    const diff = y - x;
    if (!asked) {
      asked = true;
      f.push({
        line: 4,
        say: `Smash the two heaviest stones: ${y} and ${x}.`,
        views: [tree(h, { label: 'remaining in heap' }), vars({ y, x, 'y - x': diff })],
        ask: {
          q: diff > 0 ? `Both are popped. What gets pushed back?` : 'They have equal weight. What gets pushed back?',
          options: opts(diff > 0 ? String(diff) : 'nothing', diff > 0 ? 'nothing' : String(y), String(y + x)),
          answer: diff > 0 ? String(diff) : 'nothing',
          why: diff > 0 ? `Stone ${x} is destroyed and ${y} shrinks to ${y} - ${x} = ${diff}, which goes back into the heap.` : 'Equal stones destroy each other completely.',
        },
      });
    }
    if (diff > 0) heapPush(h, diff, maxCmp);
    f.push({ line: 4, say: diff > 0 ? `Smash ${y} vs ${x}: ${diff} survives and goes back in.` : `Smash ${y} vs ${x}: both shatter.`, views: [tree(h, { label: h.length ? 'max-heap' : 'empty' })] });
  }
  const ans = h.length ? h[0] : 0;
  f.push({ line: 5, say: h.length ? `One stone remains: ${ans}.` : 'No stones remain: return 0.', views: [text(`Answer: ${ans}`)] });
  return f;
}

// ---------- Day 31 ----------

const LADDER_CODE = [
  'climbs = []                               # max-heap of brick climbs',
  'for i in range(len(h) - 1):',
  '    d = h[i + 1] - h[i]',
  '    if d <= 0: continue                   # drop or flat: free',
  '    bricks -= d; heappush(climbs, -d)',
  '    if bricks < 0:',
  '        if ladders == 0: return i         # stuck here',
  '        ladders -= 1',
  '        bricks += -heappop(climbs)        # swap largest past climb for a ladder',
  'return len(h) - 1',
];
function simulateFurthest({ nums: h, k: bricks0 }) {
  let bricks = bricks0;
  let ladders = 1;
  const climbs = [];
  const f = [{ line: 0, say: `Spend bricks greedily first (${bricks} bricks, ${ladders} ladder). Whenever you run dry, swap the BIGGEST past climb for a ladder!`, views: [arr(h, { label: 'building heights', pointers: { i: 0 } }), vars({ bricks, ladders })] }];
  let asked = false;
  for (let i = 0; i < h.length - 1; i += 1) {
    const d = h[i + 1] - h[i];
    if (d <= 0) {
      f.push({ line: 3, say: `Step ${i} -> ${i + 1}: ${h[i]} -> ${h[i + 1]} (no climb). Free.`, views: [arr(h, { label: 'heights', marks: { [i]: 'done', [i + 1]: 'current' }, pointers: { i: i + 1 } }), vars({ bricks, ladders })] });
      continue;
    }
    bricks -= d;
    heapPush(climbs, d, maxCmp);
    f.push({ line: 4, say: `Climb of ${d} (${h[i]} -> ${h[i + 1]}). Use bricks -> bricks = ${bricks}.`, views: [arr(h, { label: 'heights', marks: { [i]: 'done', [i + 1]: bricks < 0 ? 'bad' : 'current' } }), tree(climbs, { label: 'past climbs (max-heap)' }), vars({ bricks, ladders })] });
    if (bricks < 0) {
      if (ladders === 0) {
        f.push({ line: 6, say: `Out of bricks (${bricks}) AND out of ladders! Stop at building ${i}.`, views: [text(`Furthest building: ${i}`)] });
        return f;
      }
      const biggest = climbs[0];
      if (!asked) {
        asked = true;
        f.push({
          line: 8,
          say: `Bricks dropped below 0 (${bricks}). We have 1 ladder.`,
          views: [tree(climbs, { label: 'past climbs (max-heap)', marks: { 0: 'new' } }), vars({ bricks, ladders })],
          ask: {
            q: `Which climb should our ladder replace to recover the most bricks?`,
            options: opts(`biggest (${biggest})`, `this one (${d})`, 'smallest climb'),
            answer: `biggest (${biggest})`,
            why: `A ladder covers ANY height for free. Putting it on the biggest climb (${biggest}) returns the maximum number of bricks back into our bag!`,
          },
        });
      }
      heapPop(climbs, maxCmp);
      ladders -= 1;
      bricks += biggest;
      f.push({ line: 8, say: `Use ladder on climb ${biggest}: recover ${biggest} bricks -> bricks = ${bricks}, ladders = ${ladders}.`, views: [tree(climbs, { label: 'past climbs' }), vars({ bricks, ladders })] });
    }
  }
  f.push({ line: 9, say: `Reached the very last building (${h.length - 1})!`, views: [text(`Furthest building: ${h.length - 1}`)] });
  return f;
}

// ---------- Day 32 ----------

const SCHED_CODE = [
  'cnt = Counter(tasks)',
  'max_f = max(cnt.values())',
  'num_max = sum(1 for v in cnt.values() if v == max_f)',
  '# (max_f - 1) full frames of size (n + 1), plus the trailing max-freq tasks',
  'return max(len(tasks), (max_f - 1) * (n + 1) + num_max)',
];
function simulateScheduler({ word, n }) {
  const counts = {};
  for (const ch of word) counts[ch] = (counts[ch] || 0) + 1;
  const maxF = Math.max(...Object.values(counts));
  const numMax = Object.values(counts).filter((v) => v === maxF).length;
  const formula = (maxF - 1) * (n + 1) + numMax;
  const ans = Math.max(word.length, formula);
  const f = [
    {
      line: 1,
      say: `Counts: ${Object.entries(counts).map(([k, v]) => `${k}:${v}`).join(', ')}. Most frequent task repeats max_f = ${maxF} times (${numMax} task(s) tie for max).`,
      views: [arr([...word], { label: 'tasks' }), vars({ max_f: maxF, num_max: numMax, cooldown: n })],
    },
    {
      line: 3,
      say: `Build ${maxF - 1} frame(s) of length ${n + 1}, ending with ${numMax} task(s) on the last row: total slots = (${maxF} - 1) * (${n} + 1) + ${numMax} = ${formula}.`,
      views: [vars({ frame_len: n + 1, frames: maxF - 1, formula, len_tasks: word.length })],
      ask: {
        q: `If there are MORE tasks than ${formula} slots (so zero idles needed), what is the answer?`,
        options: opts('len(tasks)', String(formula), 'len(tasks) + n'),
        answer: 'len(tasks)',
        why: 'When extra non-max tasks fill every idle slot and spill past the frame, no CPU cycle is ever wasted, so the total time is simply len(tasks).',
      },
    },
    {
      line: 4,
      say: `Minimum intervals = max(${word.length}, ${formula}) = ${ans}.`,
      views: [text(`Answer: ${ans}`)],
    },
  ];
  return f;
}
function parseSched(t) {
  const [a, b, extra] = t.split('|');
  if (b === undefined || extra !== undefined) return { ok: false, error: 'Tasks | cooldown, like: aaabbb | 2' };
  const w = a.trim().toLowerCase().replace(/[^a-z]/g, '');
  const n = Number(b.trim());
  if (!w || w.length > 10) return { ok: false, error: 'Write 1 to 10 task letters (a-z).' };
  if (!Number.isInteger(n) || n < 0 || n > 5) return { ok: false, error: 'Cooldown n must be 0 to 5.' };
  return { ok: true, value: { word: w, n } };
}

// ---------- syntax ----------

const SYN_HEAP = {
  type: 'syntax',
  title: 'Heaps (Priority Queues) in your language',
  code: {
    py: ['import heapq', 'h = []', 'heapq.heappush(h, x)       # min-heap by default', 'top = heapq.heappop(h)', 'heapq.heappush(h, -x)      # negate numbers for a max-heap'],
    java: ['PriorityQueue<Integer> minH = new PriorityQueue<>();', 'PriorityQueue<Integer> maxH = new PriorityQueue<>((a, b) -> Integer.compare(b, a));', 'minH.offer(x);', 'int top = minH.poll();', 'int peek = minH.peek();'],
    cpp: ['priority_queue<int> maxH;                                 // max-heap by default!', 'priority_queue<int, vector<int>, greater<int>> minH;      // min-heap', 'minH.push(x);', 'int top = minH.top(); minH.pop();'],
    js: ['// JS has no built-in heap: either sort when n <= 10^4 or write a 25-line MinHeap class.', 'class MinHeap { /* heapify up on push, sink down on pop: O(log n) */ }'],
  },
  notes: {
    py: { 2: 'Python `heapq` is ONLY a min-heap.', 4: 'For a max-heap, push `-x` and negate again when popping.' },
    java: { 0: 'Min-heap by default.', 1: 'Use `Integer.compare(b, a)` instead of `b - a` to prevent overflow on negative extremes.' },
    cpp: { 0: 'Watch out: C++ `priority_queue` is MAX-heap by default (opposite of Python/Java!).', 3: '`pop()` returns `void` in C++: always read `.top()` first.' },
    js: { 0: 'Check constraints in interviews; LeetCode JS environment injects `@datastructures-js/priority-queue`.' },
  },
};

// ---------- the lesson ----------

const INTRO = P('Always having the min (or max) on top', [
  {
    type: 'story',
    title: 'An emergency room desk',
    body: [
      'A hospital does not treat patients strictly first-come, first-served, and it does not re-sort the whole waiting room every time someone walks in. It just keeps the **highest priority** person ready at the front.',
      'A **binary heap** stores elements in a complete tree represented inside a plain array: node `i` has children `2i + 1` and `2i + 2`. Every parent is smaller than (min-heap) or bigger than (max-heap) its children.',
      '**Costs:** read top `O(1)`, push `O(log n)`, pop top `O(log n)`, build from array (`heapify`) `O(n)`.',
    ],
    views: [tree([2, 5, 4, 9, 8, 7, 10], { label: 'min-heap: every parent <= children', marks: { 0: 'new' } })],
    note: 'root = instant min or max',
  },
  SYN_HEAP,
  {
    type: 'dryrun',
    title: 'Dry run: Kth largest element (size-k min-heap)',
    intro: 'Input is `numbers | k`. Why does a **min**-heap find the `k`th **largest**?',
    code: TOPK_CODE,
    simulate: simulateTopK,
    input: { nums: [3, 2, 1, 5, 6, 4], k: 2 },
    inputLabel: 'numbers | k',
    parseInput: (t) => parseListAndNumber(t, { min: -99, max: 99, minLen: 1, maxLen: 8 }, { min: 1, max: 8 }),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: last stone weight (max-heap simulation)',
    intro: 'Each turn pops the two heaviest stones, smashes them, and pushes the leftover back.',
    code: STONES_CODE,
    simulate: simulateStones,
    input: [2, 7, 4, 1, 8, 1],
    inputLabel: 'stone weights',
    parseInput: (t) => parseList(t, { min: 1, max: 50, minLen: 1, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'Picking the wrong heap type for Top-K',
    body: [
      'Want the `k` largest? If you put everything in a max-heap, pushing takes `O(n log n)` and space `O(n)`.',
      'Keeping a **min-heap of size `k`** evicts the smallest survivor every time size passes `k` -> `O(n log k)` time and `O(k)` space.',
    ],
    wrong: ['Keep a max-heap of size k for Kth largest  # top is the BIGGEST, so popping drops the best!'],
    right: ['Keep a min-heap of size k for Kth largest  # top is the WEAKEST of the top k, safe to drop!'],
  },
]);

const TOPK = P('Top-K pattern: closest points & frequencies', [
  {
    type: 'explain',
    title: 'K closest points & sorting characters by frequency',
    body: [
      'In **K Closest Points to Origin**, Euclidean distance is `sqrt(x² + y²)`, and since `sqrt` grows monotonically, comparing **`x² + y²`** gives the exact same order without floating-point inaccuracy.',
      'Push `(-(x² + y²), x, y)` into a size-`k` heap (Python min-heap on negative = max-heap on distance) and pop whenever `len(heap) > k`.',
      'For **Sort Characters by Frequency**, count frequencies (`Counter(s)`), push `(-count, ch)` into a heap (or drop each character into a bucket at index `count` for `O(n)` time).',
    ],
    views: [arr(['(1,3) d²=10', '(-2,2) d²=8'], { label: 'size-k heap drops farthest point (d²=10) if k=1', showIndex: false, marks: { 0: 'bad', 1: 'new' } })],
  },
  {
    type: 'quiz',
    title: 'Quick check: K closest points',
    ask: {
      q: 'Points `(1, 3)` (d² = 10), `(-2, 2)` (d² = 8), `(0, 1)` (d² = 1), `k = 2`. To evict the farthest when heap reaches size 3, which heap do you want?',
      options: opts('max-heap on d² (pop largest d²)', 'min-heap on d² (pop smallest d²)', 'FIFO queue'),
      answer: 'max-heap on d² (pop largest d²)',
      why: 'You want to KEEP the 2 smallest distances, so the gatekeeper at the top must be the LARGEST distance of the group (`10` leaves).',
    },
  },
]);

const GREEDY_HEAP = P('Greedy + heap: cooldowns, ladders & events', [
  {
    type: 'explain',
    title: 'Reorganize string & attending events',
    body: [
      '**Reorganize String:** always pick the most frequent character so it does not get stranded at the end. Hold that character aside for ONE turn while you pick the next most frequent, then push it back if `count > 0`. Impossible whenever `max_count > (n + 1) // 2`.',
      '**Maximum Number of Events That Can Be Attended:** sort events by `startDay`. Day `d` by day `d`: push `endDay` of every event starting on `d` into a min-heap, pop expired events (`endDay < d`), then greedily attend the ONE ending soonest (`heappop`).',
    ],
    code: [
      '# Reorganize String core loop:',
      'prev = (0, "")',
      'while max_heap:',
      '    cnt, ch = heappop(max_heap)    # negative count',
      '    out.append(ch)',
      '    if prev[0] < 0: heappush(max_heap, prev)',
      '    prev = (cnt + 1, ch)           # cooldown 1 turn',
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: furthest building (regret greedy)',
    intro: 'Assume **1 ladder**. Spend bricks first, remember every climb in a max-heap, and retroactively swap the largest climb to a ladder only when bricks run out (`heights | bricks`).',
    code: LADDER_CODE,
    simulate: simulateFurthest,
    input: { nums: [4, 12, 2, 7, 3, 18, 20, 3], k: 10 },
    inputLabel: 'heights | bricks (1 ladder)',
    parseInput: (t) => parseListAndNumber(t, { min: 0, max: 30, minLen: 2, maxLen: 9 }, { min: 0, max: 30 }),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
]);

const HARD_HEAP = P('Two heaps, K-way merge & Task Scheduler', [
  {
    type: 'explain',
    title: 'Merge K sorted lists & IPO (two-phase heap)',
    body: [
      '**Merge K Sorted Lists:** keep a min-heap holding only the current front node of each of the `k` lists (never more than `k` items in the heap). Pop the smallest node, attach it to output, and push its `.next`. Total time: `O(N log k)`. (In Python, put `(node.val, idx, node)` so ties never compare `ListNode` objects!)',
      '**IPO (k projects, starting capital w):** sort projects by `capital`. Maintain a loop index `p` unlocking every project with `capital <= w`, pushing its `profit` into a **max-heap**. Then take `heappop(maxProfit)` to grow `w`. Repeat `k` times.',
    ],
    code: [
      '# Python tuple tie-breaker for Merge K Lists:',
      'heap = [(head.val, idx, head) for idx, head in enumerate(lists) if head]',
      'heapq.heapify(heap)',
      'while heap:',
      '    val, idx, node = heapq.heappop(heap)',
      '    tail.next = node; tail = tail.next',
      '    if node.next: heapq.heappush(heap, (node.next.val, idx, node.next))',
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: task scheduler',
    intro: 'Simulate the frame math for `tasks | cooldown` (try `aaabbb | 2` or `abcabc | 2`).',
    code: SCHED_CODE,
    simulate: simulateScheduler,
    input: { word: 'aaabbb', n: 2 },
    inputLabel: 'task letters | cooldown n',
    parseInput: parseSched,
    formatInput: (v) => `${v.word} | ${v.n}`,
  },
  {
    type: 'quiz',
    title: 'Quick check: Merge K sorted lists',
    ask: {
      q: 'Why does the min-heap in Merge K Sorted Lists hold at most `k` nodes instead of all `N` nodes?',
      options: opts('each sorted list only exposes its current minimum head', 'heaps reject more than k nodes', 'it drops duplicates automatically'),
      answer: 'each sorted list only exposes its current minimum head',
      why: 'Because each list is already sorted, the global next smallest element MUST be one of the `k` current heads — pushing the rest early only inflates the heap from log(k) to log(N).',
    },
  },
]);

export default {
  id: 'heaps',
  days: {
    29: [INTRO],
    30: [TOPK],
    31: [GREEDY_HEAP],
    32: [HARD_HEAP],
  },
  uses: {
    'kth-largest-element-in-an-array': 'size-k min-heap keeping the k biggest',
    'last-stone-weight': 'max-heap simulation until <= 1 stone left',
    'kth-largest-element-in-a-stream': 'maintain a size-k min-heap across add() calls',
    'k-closest-points-to-origin': 'size-k max-heap keyed on x² + y²',
    'sort-characters-by-frequency': 'frequency map + max-heap (or bucket array)',
    'reorganize-string': 'max-heap with 1-turn cooldown hold',
    'furthest-building-you-can-reach': 'spend bricks, max-heap past climbs to swap for ladders',
    'maximum-number-of-events-that-can-be-attended': 'sweep days + min-heap of active end days',
    ipo: 'unlock affordable projects by capital, pick top profit from max-heap',
    'merge-k-sorted-lists': 'min-heap over the k current list heads -> O(N log k)',
    'task-scheduler': 'max-heap + cooldown queue or (max_f - 1)(n + 1) + count_max',
  },
};
