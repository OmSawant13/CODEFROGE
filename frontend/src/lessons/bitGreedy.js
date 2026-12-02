/*
 * Lesson: Bit manipulation and greedy (25+ LPA, plan Day 54).
 * XOR self-cancellation, bit-DP via i >> 1 and i & 1, greedy reachability (Jump Game)
 * and circular deficit recovery (Gas Station).
 */
import { P, arr, vars, text, opts, parseList, listText, markRange } from './_kit.js';

const XOR_CODE = [
  'ans = 0',
  'for x in nums:',
  '    ans ^= x       # identical pairs cancel: a ^ a == 0',
  'return ans',
];
function simulateXor(nums) {
  let ans = 0;
  const f = [{ line: 0, say: 'XOR rules: a ^ a = 0, a ^ 0 = a, and order does NOT matter. Pairs wipe each other out.', views: [arr(nums, { label: 'nums' }), vars({ ans, binary: '0' })] }];
  let asked = false;
  nums.forEach((x, i) => {
    const before = ans;
    ans ^= x;
    const frame = {
      line: 2,
      say: `${before} ^ ${x} = ${ans} (binary ${ans.toString(2)}).`,
      views: [arr(nums, { label: 'nums', marks: { ...markRange(0, i - 1, 'done'), [i]: 'current' }, pointers: { i } }), vars({ ans, binary: ans.toString(2) })],
    };
    if (!asked && i === nums.length - 1 && nums.length >= 3) {
      asked = true;
      frame.ask = {
        q: 'Why does XOR still work even when duplicate pairs are NOT next to each other?',
        options: opts('XOR is commutative and associative so pairs cancel in any order', 'sorting happens inside XOR', 'XOR ignores even numbers'),
        answer: 'XOR is commutative and associative so pairs cancel in any order',
        why: '(4 ^ 1 ^ 2 ^ 1 ^ 2) rearranges to 4 ^ (1 ^ 1) ^ (2 ^ 2) = 4 ^ 0 ^ 0 = 4. O(n) time, O(1) space!',
      };
    }
    f.push(frame);
  });
  f.push({ line: 3, say: `Survivor with odd count: ${ans}.`, views: [text(`Single number: ${ans}`)] });
  return f;
}

const JUMP_CODE = [
  'reach = 0',
  'for i, step in enumerate(nums):',
  '    if i > reach: return False         # stranded before index i',
  '    reach = max(reach, i + step)',
  '    if reach >= len(nums) - 1: return True',
  'return True',
];
function simulateJump(nums) {
  let reach = 0;
  const f = [{ line: 0, say: 'Track ONLY the farthest index `reach` reachable so far. Never branch over every step size!', views: [arr(nums, { label: 'max jump from each index' }), vars({ reach })] }];
  let asked = false;
  for (let i = 0; i < nums.length; i += 1) {
    if (i > reach) {
      f.push({ line: 2, say: `At index ${i}, but farthest reach is only ${reach}! Trapped.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'bad' }, pointers: { i } }), vars({ reach }), text('false')] });
      return f;
    }
    const prev = reach;
    reach = Math.max(reach, i + nums[i]);
    const frame = {
      line: 3,
      say: `Index ${i} can jump up to ${i} + ${nums[i]} = ${i + nums[i]}. reach = max(${prev}, ${i + nums[i]}) = ${reach}.`,
      views: [arr(nums, { label: 'nums', marks: { ...markRange(0, Math.min(reach, nums.length - 1), 'done'), [i]: 'current' }, pointers: { i } }), vars({ reach })],
    };
    if (!asked && i === 1 && nums.length > 2) {
      asked = true;
      frame.ask = {
        q: `Suppose index 1 has value 0 (` + '`nums[1] = 0`' + `) while ` + '`reach`' + ` is already 3. Does the 0 block us?`,
        options: opts('no, an earlier jump can fly right past index 1', 'yes, any 0 means return False'),
        answer: 'no, an earlier jump can fly right past index 1',
        why: 'A 0 only blocks you if `reach` gets stuck BEFORE index 1 + 1 (meaning `i > reach` on the next step). Earlier jumps can soar straight over it!',
      };
    }
    f.push(frame);
    if (reach >= nums.length - 1) {
      f.push({ line: 4, say: `reach (${reach}) >= last index (${nums.length - 1}): guaranteed to finish!`, views: [text('true')] });
      return f;
    }
  }
  f.push({ line: 5, say: 'Made it to the end.', views: [text('true')] });
  return f;
}

const SYN_BITS = {
  type: 'syntax',
  title: 'Bitwise operations toolkit in your language',
  code: {
    py: ['x ^ x                  # 0 (cancels pairs)', 'x & 1                  # 1 if odd, 0 if even', 'x >> 1                 # floor divide by 2', 'x & (x - 1)            # clears the lowest set 1-bit'],
    java: ['ans ^= x;', 'int lastBit = x & 1;', 'int half = x >>> 1;    // unsigned shift avoids negative sign-extension', 'x &= (x - 1);          // Brian Kernighan trick'],
    cpp: ['ans ^= x;', 'int lastBit = x & 1;', 'int half = x >> 1;', 'x &= (x - 1);'],
    js: ['ans ^= x;', 'const lastBit = x & 1;', 'const half = x >>> 1;', 'x &= x - 1;'],
  },
  notes: {
    py: { 3: 'Every iteration of `while x: x &= x - 1; count += 1` counts one `1`-bit directly!' },
    java: { 2: 'In Java/JS, bitwise ops use 32-bit signed ints; `>>>` shifts zeros into the sign bit.' },
    cpp: { 0: 'Parenthesize `(x & 1)` when mixing with `==` since `==` binds tighter than `&`!' },
    js: { 0: 'JS bitwise operators truncate numbers to 32-bit signed integers.' },
  },
};

const BITS_AND_GREEDY = P('XOR cancellation, bit DP & greedy invariants', [
  {
    type: 'story',
    title: 'Flipping light switches twice',
    body: [
      'Pressing the same light switch twice puts the room right back where it started. Bitwise **XOR (`^`)** works the exact same way on every binary bit independently: **`a ^ a = 0`** and **`a ^ 0 = a`**.',
      'And for **Counting Bits (`0..n`)**: binary number `i` is literally `(i >> 1)` with one extra lowest bit `(i & 1)` glued to its right end! So **`dp[i] = dp[i >> 1] + (i & 1)`** fills all `n + 1` counts in `O(n)`.',
    ],
    views: [arr(['5 = 101', '5 >> 1 = 10 (2)', '5 & 1 = 1', 'bits(5) = bits(2) + 1 = 2'], { label: 'Counting Bits relation', showIndex: false, marks: { 3: 'new' } })],
    note: 'every step chops 1 bit',
  },
  {
    type: 'dryrun',
    title: 'Dry run: Single Number (XOR)',
    code: XOR_CODE,
    simulate: simulateXor,
    input: [4, 1, 2, 1, 2],
    inputLabel: 'numbers (pairs + one single)',
    parseInput: (t) => parseList(t, { min: 0, max: 30, minLen: 1, maxLen: 9 }),
    formatInput: listText,
  },
  SYN_BITS,
  {
    type: 'dryrun',
    title: 'Dry run: Jump Game (greedy farthest reach)',
    intro: 'Try `[2, 3, 1, 1, 4]` (true) vs `[3, 2, 1, 0, 4]` (stuck at `0`!).',
    code: JUMP_CODE,
    simulate: simulateJump,
    input: [3, 2, 1, 0, 4],
    inputLabel: 'max jump array',
    parseInput: (t) => parseList(t, { min: 0, max: 10, minLen: 1, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'explain',
    title: 'Gas Station: why one greedy pass proves the unique start',
    body: [
      'Fact 1: if `sum(gas) < sum(cost)`, no circuit is possible (`return -1`). If `sum(gas) >= sum(cost)`, **a solution is mathematically guaranteed to exist**.',
      'Fact 2: walk from `start = 0`, adding `tank += gas[i] - cost[i]`. If `tank < 0` at station `i`, **neither `start` NOR any station between `start` and `i` can succeed** (reaching them only gave you extra `>= 0` leftover fuel and you STILL failed at `i`!).',
      'So reset `start = i + 1` and `tank = 0`. Wait for the end of one single loop — the surviving `start` is the answer.',
    ],
    code: [
      'if sum(gas) < sum(cost): return -1',
      'start = tank = 0',
      'for i in range(len(gas)):',
      '    tank += gas[i] - cost[i]',
      '    if tank < 0: start = i + 1; tank = 0',
      'return start',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: gas station reset',
    ask: {
      q: 'Starting from station `0`, you run out of gas trying to leave station `3`. Why can we jump straight to `start = 4` instead of testing `1`, `2`, and `3`?',
      options: opts('we arrived at 1, 2, 3 with >= 0 extra gas and still ran dry at 3', 'station 4 always has the most gas', 'stations are sorted'),
      answer: 'we arrived at 1, 2, 3 with >= 0 extra gas and still ran dry at 3',
      why: 'Starting fresh at 1, 2, or 3 gives `0` tank there — strictly worse than or equal to arriving from `0` with `>= 0` fuel — so all of them must also fail at or before `3`.',
    },
  },
]);

export default {
  id: 'bit-manipulation-and-greedy',
  days: {
    54: [BITS_AND_GREEDY],
  },
  uses: {
    'single-number': 'XOR cancels every duplicate pair in O(1) space',
    'counting-bits': 'DP: bits(i) = bits(i >> 1) + (i & 1)',
    'jump-game': 'track max reachable index; fail only if i > reach',
    'gas-station': 'total surplus >= 0 guarantees greedy reset start = i + 1 works',
  },
};
