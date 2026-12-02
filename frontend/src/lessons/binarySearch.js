/*
 * Lesson: Binary search (6 LPA, plan Days 25-28).
 * Classic search, lower bound for duplicates and boundaries, rotated sorted arrays and peaks,
 * binary search on the answer space, and 2D / partitioned search.
 */
import { P, arr, grid, vars, text, opts, parseList, parseListAndNumber, listText, markRange } from './_kit.js';

const sortedCheck = (r) => {
  if (!r.ok) return r;
  const { nums } = r.value;
  if (nums.some((x, i) => i > 0 && x < nums[i - 1])) return { ok: false, error: 'The array must be sorted from small to big.' };
  return r;
};

// ---------- Day 25 ----------

const BS_CODE = [
  'l, r = 0, len(nums) - 1',
  'while l <= r:',
  '    mid = l + (r - l) // 2',
  '    if nums[mid] == target: return mid',
  '    if nums[mid] < target:  l = mid + 1',
  '    else:                   r = mid - 1',
  'return -1',
];
function simulateBinarySearch({ nums, k: target }) {
  let l = 0;
  let r = nums.length - 1;
  const view = (extra = {}) =>
    arr(nums, {
      label: `sorted nums (target = ${target})`,
      marks: { ...markRange(0, l - 1, 'dim'), ...markRange(r + 1, nums.length - 1, 'dim'), ...extra },
      pointers: l <= r ? { l, r } : {},
    });
  const f = [{ line: 0, say: `Search [${0}..${r}] for ${target}. Every step throws away half the remaining boxes.`, views: [view()] }];
  let asked = false;
  while (l <= r) {
    const mid = l + Math.floor((r - l) / 2);
    const midView = arr(nums, {
      label: `sorted nums (target = ${target})`,
      marks: { ...markRange(0, l - 1, 'dim'), ...markRange(r + 1, nums.length - 1, 'dim'), [mid]: 'current' },
      pointers: { l, mid, r },
    });
    if (nums[mid] === target) {
      f.push({
        line: 3,
        say: `mid = ${mid}: nums[${mid}] = ${nums[mid]} == ${target}. Found at index ${mid}.`,
        views: [arr(nums, { label: `sorted nums (target = ${target})`, marks: { [mid]: 'new' }, pointers: { mid } }), text(`Found: index ${mid}`)],
      });
      return f;
    }
    const goRight = nums[mid] < target;
    const frame = {
      line: goRight ? 4 : 5,
      say: `mid = ${mid}, nums[${mid}] = ${nums[mid]}. ${goRight ? `${nums[mid]} < ${target}: target cannot be on the left, so move l to ${mid + 1}.` : `${nums[mid]} > ${target}: target cannot be on the right, so move r to ${mid - 1}.`}`,
      views: [midView, vars({ l, mid, r, target })],
    };
    if (!asked) {
      asked = true;
      frame.say = `mid = ${mid}, nums[${mid}] = ${nums[mid]}.`;
      frame.ask = {
        q: `We want ${target}, and the middle value is ${nums[mid]}. Which half gets thrown away?`,
        options: opts(goRight ? 'left half (0..mid)' : 'right half (mid..r)', goRight ? 'right half (mid..r)' : 'left half (0..mid)'),
        answer: goRight ? 'left half (0..mid)' : 'right half (mid..r)',
        why: goRight
          ? `The array is sorted, so everything at or left of mid is <= ${nums[mid]} < ${target}. It is safe to set l = mid + 1.`
          : `Everything at or right of mid is >= ${nums[mid]} > ${target}. It is safe to set r = mid - 1.`,
      };
    }
    f.push(frame);
    if (goRight) l = mid + 1;
    else r = mid - 1;
  }
  f.push({ line: 6, say: `l (${l}) passed r (${r}): search space is empty, return -1.`, views: [arr(nums, { label: 'nums', marks: markRange(0, nums.length - 1, 'dim') }), text('Answer: -1')] });
  return f;
}

const LB_CODE = [
  'l, r = 0, len(nums)           # note: len(nums), in case target goes at the end',
  'while l < r:',
  '    mid = l + (r - l) // 2',
  '    if nums[mid] < target: l = mid + 1',
  '    else:                  r = mid     # mid might be the first answer',
  'return l',
];
function simulateLowerBound({ nums, k: target }) {
  let l = 0;
  let r = nums.length;
  const f = [{ line: 0, say: `Find the FIRST index whose value is >= ${target}. Notice r starts at ${r} (one past the end), in case ${target} is bigger than everything.`, views: [arr(nums, { label: `nums (target = ${target})`, pointers: { l } }), vars({ l, r })] }];
  let asked = false;
  while (l < r) {
    const mid = l + Math.floor((r - l) / 2);
    const small = nums[mid] < target;
    const views = [arr(nums, { label: `nums (target = ${target})`, marks: { ...markRange(0, l - 1, 'dim'), ...markRange(r, nums.length - 1, 'dim'), [mid]: 'current' }, pointers: { l, mid, ...(r < nums.length ? { r } : {}) } }), vars({ l, mid, r })];
    const frame = {
      line: small ? 3 : 4,
      say: `mid = ${mid}, nums[${mid}] = ${nums[mid]}. ${small ? `< ${target}: mid is too small, skip it (l = ${mid + 1}).` : `>= ${target}: mid works, keep it as a candidate (r = ${mid}).`}`,
      views,
    };
    if (!asked) {
      asked = true;
      frame.ask = {
        q: `nums[${mid}] = ${nums[mid]} (${small ? `< ${target}` : `>= ${target}`}). Why does the else branch set r = mid instead of r = mid - 1?`,
        options: opts('mid itself might be the first >= target', 'mid is always smaller than target', 'to make the loop run faster'),
        answer: 'mid itself might be the first >= target',
        why: 'If nums[mid] >= target, mid could be the exact first valid index! Dropping mid with mid - 1 could jump past the answer.',
      };
    }
    f.push(frame);
    if (small) l = mid + 1;
    else r = mid;
  }
  f.push({
    line: 5,
    say: `l == r == ${l}. ${l < nums.length ? `First index >= ${target} is ${l} (value ${nums[l]}).` : `${target} is bigger than every element, so it inserts at index ${l}.`}`,
    views: [arr(nums, { label: 'nums', marks: l < nums.length ? { [l]: 'new' } : {}, pointers: l < nums.length ? { ans: l } : {} }), text(`Insert / lower bound index: ${l}`)],
  });
  return f;
}

// ---------- Day 26 ----------

const ROT_CODE = [
  'l, r = 0, len(nums) - 1',
  'while l <= r:',
  '    mid = (l + r) // 2',
  '    if nums[mid] == target: return mid',
  '    if nums[l] <= nums[mid]:            # left half is sorted',
  '        if nums[l] <= target < nums[mid]: r = mid - 1',
  '        else:                             l = mid + 1',
  '    else:                               # right half is sorted',
  '        if nums[mid] < target <= nums[r]: l = mid + 1',
  '        else:                             r = mid - 1',
  'return -1',
];
function simulateRotated({ nums, k: target }) {
  let l = 0;
  let r = nums.length - 1;
  const f = [{ line: 0, say: `Rotated array: cut at one pivot, so AT LEAST ONE half around mid is always normally sorted.`, views: [arr(nums, { label: `rotated nums (target = ${target})`, pointers: { l, r } })] }];
  let asked = false;
  while (l <= r) {
    const mid = Math.floor((l + r) / 2);
    if (nums[mid] === target) {
      f.push({ line: 3, say: `nums[${mid}] == ${target}: found at index ${mid}.`, views: [arr(nums, { label: 'nums', marks: { [mid]: 'new' }, pointers: { mid } }), text(`Found: ${mid}`)] });
      return f;
    }
    const leftSorted = nums[l] <= nums[mid];
    const sortedMarks = leftSorted ? markRange(l, mid, 'done') : markRange(mid, r, 'done');
    const inSorted = leftSorted ? nums[l] <= target && target < nums[mid] : nums[mid] < target && target <= nums[r];
    const views = [arr(nums, { label: `nums (${leftSorted ? 'left half sorted' : 'right half sorted'})`, marks: { ...sortedMarks, [mid]: 'current' }, pointers: { l, mid, r } }), vars({ l, mid, r, target })];
    const frame = {
      line: leftSorted ? (inSorted ? 5 : 6) : inSorted ? 8 : 9,
      say: `${leftSorted ? `Left half [${l}..${mid}] (${nums[l]}..${nums[mid]}) is sorted.` : `Right half [${mid}..${r}] (${nums[mid]}..${nums[r]}) is sorted.`} Is ${target} in that range? ${inSorted ? 'Yes, keep that half.' : 'No, jump to the other half.'}`,
      views,
    };
    if (!asked) {
      asked = true;
      frame.ask = {
        q: `${leftSorted ? `Left [${nums[l]}..${nums[mid]}]` : `Right [${nums[mid]}..${nums[r]}]`} is the sorted half. Does ${target} lie inside it?`,
        options: opts(inSorted ? 'yes, search the sorted half' : 'no, search the other half', inSorted ? 'no, search the other half' : 'yes, search the sorted half'),
        answer: inSorted ? 'yes, search the sorted half' : 'no, search the other half',
        why: 'We can trust comparisons only inside the sorted half. If target sits between its endpoints, stay there; otherwise eliminate it.',
      };
    }
    f.push(frame);
    if (leftSorted) {
      if (inSorted) r = mid - 1;
      else l = mid + 1;
    } else {
      if (inSorted) l = mid + 1;
      else r = mid - 1;
    }
  }
  f.push({ line: 10, say: `${target} is not in the array: return -1.`, views: [text('Answer: -1')] });
  return f;
}

const PEAK_CODE = [
  'l, r = 0, len(nums) - 1',
  'while l < r:',
  '    mid = (l + r) // 2',
  '    if nums[mid] < nums[mid + 1]:',
  '        l = mid + 1          # slope goes up: peak is to the right',
  '    else:',
  '        r = mid              # slope goes down: mid could be the peak',
  'return l',
];
function simulatePeak(nums) {
  let l = 0;
  let r = nums.length - 1;
  const f = [{ line: 0, say: 'Edges act like -∞. Compare mid with mid + 1: always step uphill.', views: [arr(nums, { label: 'heights', pointers: { l, r } })] }];
  let asked = false;
  while (l < r) {
    const mid = Math.floor((l + r) / 2);
    const up = nums[mid] < nums[mid + 1];
    const frame = {
      line: up ? 4 : 6,
      say: `nums[${mid}] = ${nums[mid]} vs nums[${mid + 1}] = ${nums[mid + 1]}. ${up ? 'Rising slope: move l to mid + 1.' : 'Falling slope: keep mid, move r = mid.'}`,
      views: [arr(nums, { label: 'heights', marks: { ...markRange(0, l - 1, 'dim'), ...markRange(r + 1, nums.length - 1, 'dim'), [mid]: 'current', [mid + 1]: up ? 'new' : 'dim' }, pointers: { l, mid, r } })],
    };
    if (!asked) {
      asked = true;
      frame.ask = {
        q: `nums[${mid}] = ${nums[mid]} and nums[${mid + 1}] = ${nums[mid + 1]}. Which side is guaranteed to have a peak?`,
        options: opts(up ? 'right side (starts at mid + 1)' : 'left side (ends at mid)', up ? 'left side (ends at mid)' : 'right side (starts at mid + 1)'),
        answer: up ? 'right side (starts at mid + 1)' : 'left side (ends at mid)',
        why: up
          ? 'Since mid+1 is taller, climbing right either finds a drop (a peak) or reaches the end (which sits above -∞, also a peak).'
          : 'Since mid is taller than mid+1, walking left either finds a drop or hits index 0 (which sits above -∞, also a peak).',
      };
    }
    f.push(frame);
    if (up) l = mid + 1;
    else r = mid;
  }
  f.push({ line: 7, say: `l == r == ${l}: value ${nums[l]} is a peak.`, views: [arr(nums, { label: 'heights', marks: { [l]: 'new' }, pointers: { peak: l } }), text(`Peak index: ${l}`)] });
  return f;
}

// ---------- Day 27 ----------

const KOKO_CODE = [
  'l, r = 1, max(piles)',
  'while l < r:',
  '    k = l + (r - l) // 2',
  '    hours = sum((p + k - 1) // k for p in piles)',
  '    if hours <= h: r = k        # fast enough: try slower',
  '    else:          l = k + 1    # too slow: must eat faster',
  'return l',
];
function simulateKoko({ nums: piles, k: h }) {
  const effectiveH = Math.max(h, piles.length);
  let l = 1;
  let r = Math.max(1, ...piles);
  const f = [{ line: 0, say: `Search speed k in [${l}..${r}] with guard limit h = ${effectiveH} hours. Ceiling division (p + k - 1) // k counts hours per pile.`, views: [arr(piles, { label: 'piles' }), vars({ l, r, h: effectiveH })] }];
  let asked = false;
  while (l < r) {
    const k = l + Math.floor((r - l) / 2);
    const hrsPerPile = piles.map((p) => Math.ceil(p / k));
    const hours = hrsPerPile.reduce((a, b) => a + b, 0);
    const ok = hours <= effectiveH;
    const frame = {
      line: ok ? 4 : 5,
      say: `Try speed k = ${k}: hours = ${hrsPerPile.join(' + ')} = ${hours} (${ok ? `<= ${effectiveH}, works! Try slower: r = ${k}` : `> ${effectiveH}, too slow! Try faster: l = ${k + 1}`}).`,
      views: [arr(hrsPerPile, { label: `hours per pile at speed k = ${k}`, marks: markRange(0, piles.length - 1, ok ? 'done' : 'bad') }), vars({ k, hours, limit: effectiveH, l, r })],
    };
    if (!asked) {
      asked = true;
      frame.ask = {
        q: `At speed k = ${k}, Koko needs ${hours} hours (limit ${effectiveH}). Next move?`,
        options: opts(ok ? 'set r = k (keep k, try slower)' : 'set l = k + 1 (drop k, go faster)', ok ? 'set l = k + 1 (drop k, go faster)' : 'set r = k (keep k, try slower)'),
        answer: ok ? 'set r = k (keep k, try slower)' : 'set l = k + 1 (drop k, go faster)',
        why: ok
          ? `Speed ${k} finishes in time, so anything faster also works. We want the MINIMUM valid speed, so keep k as upper bound.`
          : `Speed ${k} takes too long, so ${k} and anything slower are impossible. Discard them with l = k + 1.`,
      };
    }
    f.push(frame);
    if (ok) r = k;
    else l = k + 1;
  }
  f.push({ line: 6, say: `Minimum eating speed is ${l} bananas/hour.`, views: [text(`Answer: k = ${l}`)] });
  return f;
}
function parseKoko(t) {
  const r = parseListAndNumber(t, { min: 1, max: 30, minLen: 1, maxLen: 6 }, { min: 1, max: 50 });
  if (!r.ok) return r;
  if (r.value.k < r.value.nums.length) return { ok: false, error: `Hours (${r.value.k}) must be at least the number of piles (${r.value.nums.length}), since Koko finishes at most 1 pile per hour.` };
  return r;
}

// ---------- Day 28 ----------

const RANGE_CODE = [
  'first = lower_bound(nums, target)',
  'if first == len(nums) or nums[first] != target:',
  '    return [-1, -1]',
  'last = lower_bound(nums, target + 1) - 1',
  'return [first, last]',
];
function simulateFirstLast({ nums, k: target }) {
  const lb = (x) => {
    let l = 0;
    let r = nums.length;
    while (l < r) {
      const m = Math.floor((l + r) / 2);
      if (nums[m] < x) l = m + 1;
      else r = m;
    }
    return l;
  };
  const first = lb(target);
  const f = [{ line: 0, say: `Reuse one helper: lower_bound(x) finds the first index >= x. Run it for ${target}: gives index ${first}.`, views: [arr(nums, { label: `nums (target = ${target})`, marks: first < nums.length ? { [first]: 'current' } : {}, pointers: first < nums.length ? { first } : {} })] }];
  if (first === nums.length || nums[first] !== target) {
    f.push({ line: 2, say: `${target} does not appear at index ${first}. Return [-1, -1].`, views: [text('[-1, -1]')] });
    return f;
  }
  const nextPos = lb(target + 1);
  const last = nextPos - 1;
  f.push({
    line: 3,
    say: `Now ask where ${target + 1} would start: lower_bound(${target + 1}) = ${nextPos}. One step before that is ${last}.`,
    views: [arr(nums, { label: `nums`, marks: markRange(first, last, 'done'), pointers: { first, last } })],
    ask: { q: `Why does lower_bound(target + 1) - 1 find the last copy of ${target}?`, options: opts('everything after last copy is >= target + 1', 'it assumes elements rise by 1', 'it skips the first copy'), answer: 'everything after last copy is >= target + 1', why: `With integers, the first element strictly greater than ${target} is >= ${target + 1}. Stepping back 1 lands on the last ${target}.` },
  });
  f.push({ line: 4, say: `Range is [${first}, ${last}]. Two O(log n) calls, zero tricky edge branches.`, views: [arr(nums, { label: 'nums', marks: markRange(first, last, 'new'), pointers: { first, last } }), text(`[${first}, ${last}]`)] });
  return f;
}

// ---------- syntax ----------

const SYN_BS = {
  type: 'syntax',
  title: 'Overflow-safe binary search in your language',
  code: {
    py: ['l, r = 0, len(nums) - 1', 'while l <= r:', '    mid = l + (r - l) // 2', '    if nums[mid] == target: return mid', '    if nums[mid] < target:  l = mid + 1', '    else:                   r = mid - 1', 'return -1'],
    java: ['int l = 0, r = nums.length - 1;', 'while (l <= r) {', '    int mid = l + (r - l) / 2;', '    if (nums[mid] == target) return mid;', '    if (nums[mid] < target) l = mid + 1;', '    else r = mid - 1;', '}', 'return -1;'],
    cpp: ['int l = 0, r = (int)nums.size() - 1;', 'while (l <= r) {', '    int mid = l + (r - l) / 2;', '    if (nums[mid] == target) return mid;', '    if (nums[mid] < target) l = mid + 1;', '    else r = mid - 1;', '}', 'return -1;'],
    js: ['let l = 0, r = nums.length - 1;', 'while (l <= r) {', '  const mid = l + Math.floor((r - l) / 2);', '  if (nums[mid] === target) return mid;', '  if (nums[mid] < target) l = mid + 1;', '  else r = mid - 1;', '}', 'return -1;'],
  },
  notes: {
    py: { 2: '`l + (r - l) // 2` equals `(l + r) // 2` without overflowing fixed-width ints.' },
    java: { 2: 'Always `l + (r - l) / 2`: `(l + r)` can overflow 32-bit `int` when arrays are huge.' },
    cpp: { 0: 'Cast `nums.size()` to `int` so empty arrays (`0 - 1`) do not wrap to a huge unsigned number.', 2: 'Avoids signed `int` overflow.' },
    js: { 2: '`Math.floor` is mandatory: `/` returns floats like `2.5` in JavaScript.' },
  },
};

// ---------- the lesson ----------

const BASICS = P('Halving the search space', [
  {
    type: 'story',
    title: 'Opening a dictionary in the middle',
    body: [
      'Nobody finds "Sharma" in a 1000-page phonebook by reading page 1, page 2, page 3... You open right at the **middle**. If you land on "Nair", every page before it is useless, so you tear the problem in half in one move.',
      'Cutting 1,000,000,000 items in half takes at most **30 steps** (`2^30 > 10^9`). That is **O(log n)**.',
      'There are two core templates to master: **exact match** (`while l <= r`, return inside) and **boundary / lower bound** (`while l < r`, `l` and `r` meet on the answer).',
    ],
    views: [arr([2, 5, 8, 12, 16, 23, 38, 56], { label: 'sorted array', marks: { 0: 'dim', 1: 'dim', 2: 'dim', 3: 'current' }, pointers: { mid: 3 } })],
    note: '1 comparison kills half the array',
  },
  {
    type: 'dryrun',
    title: 'Dry run: classic binary search',
    intro: 'Watch `l`, `mid`, and `r` shrink the window. Type `sorted numbers | target` (try missing target `1 3 5 7 9 | 4`).',
    code: BS_CODE,
    simulate: simulateBinarySearch,
    input: { nums: [-1, 0, 3, 5, 9, 12], k: 9 },
    inputLabel: 'sorted numbers | target',
    parseInput: (t) => sortedCheck(parseListAndNumber(t, { min: -99, max: 99, maxLen: 10 }, { min: -99, max: 99 })),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
  SYN_BS,
  {
    type: 'mistake',
    title: 'Stuck in an infinite loop with l < r',
    body: [
      'When `l` and `r` are next to each other (say `l = 2, r = 3`), `(l + r) // 2` rounds **down** to `2` (`l`). If a branch runs `l = mid`, nothing changes and the loop runs forever.',
      'Rule: if you write `l = mid`, you must round `mid` UP (`(l + r + 1) // 2`). Even better: avoid `l = mid` by using standard lower-bound (`l = mid + 1`, `r = mid`).',
    ],
    wrong: ['while l < r:', '    mid = (l + r) // 2', '    if ok(mid): l = mid       # loops forever when r == l + 1'],
    right: ['while l < r:', '    mid = (l + r) // 2', '    if ok(mid): r = mid', '    else:       l = mid + 1'],
  },
]);

const BOUNDARY = P('Lower bound & first bad version', [
  {
    type: 'explain',
    title: 'One pattern for boundaries',
    body: [
      'In **Search Insert Position** and **First Bad Version**, you are not just checking if an element exists — you want the **first spot where a condition becomes true** (`nums[i] >= target`, or `isBadVersion(v) == true`).',
      'Set `r = n` (one past the last valid index when inserting at the end is allowed). Whenever `mid` satisfies the condition, keep it as a candidate (`r = mid`). Otherwise discard `mid` (`l = mid + 1`). When `l == r`, both point at the exact boundary.',
    ],
    views: [arr(['F', 'F', 'F', 'T', 'T', 'T'], { label: 'condition becomes true and stays true', marks: { 0: 'dim', 1: 'dim', 2: 'dim', 3: 'new', 4: 'done', 5: 'done' }, pointers: { first: 3 } })],
  },
  {
    type: 'dryrun',
    title: 'Dry run: lower bound (search insert position)',
    intro: 'Works even when there are duplicates or the target is missing.',
    code: LB_CODE,
    simulate: simulateLowerBound,
    input: { nums: [1, 3, 5, 5, 6], k: 5 },
    inputLabel: 'sorted numbers | target',
    parseInput: (t) => sortedCheck(parseListAndNumber(t, { min: -99, max: 99, maxLen: 10 }, { min: -99, max: 99 })),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
]);

const ROTATED = P('Rotated arrays & peaks', [
  {
    type: 'explain',
    title: 'Why rotation breaks naive binary search — and how to fix it',
    body: [
      'Rotate `[0,1,2,4,5,6,7]` to `[4,5,6,7,0,1,2]`. The whole array is no longer sorted, **but cut anywhere at `mid` and at least one half is still cleanly sorted**.',
      'Check `nums[l] <= nums[mid]`: if true, `[l..mid]` is sorted, so one comparison tells you if `target` sits inside `[nums[l], nums[mid])`. If not, jump to the other half.',
      'For **Find Minimum in Rotated Sorted Array**, compare `nums[mid]` with `nums[r]` (NOT `nums[l]`): if `nums[mid] > nums[r]`, the drop-off cliff must be to the right (`l = mid + 1`); otherwise `r = mid`.',
    ],
    views: [arr([4, 5, 6, 7, 0, 1, 2], { label: 'rotated: two sorted climbs', marks: { 0: 'done', 1: 'done', 2: 'done', 3: 'current' }, pointers: { l: 0, mid: 3, r: 6 } })],
    note: 'one half is always sorted',
  },
  {
    type: 'dryrun',
    title: 'Dry run: search in rotated sorted array',
    code: ROT_CODE,
    simulate: simulateRotated,
    input: { nums: [4, 5, 6, 7, 0, 1, 2], k: 0 },
    inputLabel: 'rotated numbers | target',
    parseInput: (t) => parseListAndNumber(t, { min: -99, max: 99, minLen: 2, maxLen: 10 }, { min: -99, max: 99 }),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: find peak element',
    intro: 'Unsorted! Yet binary search still finds a peak in `O(log n)` by always walking uphill.',
    code: PEAK_CODE,
    simulate: simulatePeak,
    input: [1, 2, 1, 3, 5, 6, 4],
    inputLabel: 'heights',
    parseInput: (t) => parseList(t, { min: -99, max: 99, minLen: 1, maxLen: 10 }),
    formatInput: listText,
  },
]);

const ON_ANSWER = P('Binary search on the answer', [
  {
    type: 'story',
    title: 'Guessing the speed limit with a stopwatch',
    body: [
      'When asked for the **minimum capacity / speed / maximum chunk size** that still finishes a job within `D` days or `H` hours, you do NOT have a sorted array in the input.',
      'Instead, the **answers themselves** form a sorted ruler `[F, F, F, T, T, T]`: if Koko finishes on time at `k = 4` bananas/hour, she will definitely finish on time at `5, 6, 7...`. Write a linear helper `canFinish(guess)` and binary search the answer space `[lo..hi]`.',
      'Exact same template solves **Koko Eating Bananas** (`[1..max(piles)]`), **Capacity To Ship Packages** (`[max(w)..sum(w)]`), and **Split Array Largest Sum** (`[max(nums)..sum(nums)]`).',
    ],
    views: [arr(['4? no', '5? no', '6? yes', '7? yes'], { label: 'monotonic yes/no answers', showIndex: false, marks: { 0: 'bad', 1: 'bad', 2: 'new', 3: 'done' } })],
    note: 'search the answer, test greedily',
  },
  {
    type: 'dryrun',
    title: 'Dry run: Koko eating bananas',
    intro: 'Input is `piles | hours`. Watch `k` binary search `[1..max(pile)]`.',
    code: KOKO_CODE,
    simulate: simulateKoko,
    input: { nums: [3, 6, 7, 11], k: 8 },
    inputLabel: 'piles | h hours',
    parseInput: parseKoko,
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
  {
    type: 'quiz',
    title: 'Quick check: setting the bounds',
    intro: 'For **Capacity To Ship Packages Within D Days** with `weights = [3, 2, 2, 4, 1, 4]`, packages cannot be split across ships.',
    ask: {
      q: 'What is the tightest valid search range `[lo, hi]` for ship capacity?',
      options: opts('[4, 16]', '[1, 16]', '[0, 4]', '[1, 6]'),
      answer: '[4, 16]',
      why: 'The ship must at least fit the single heaviest package (`max = 4`), and never needs more than carrying everything in 1 day (`sum = 16`).',
    },
  },
]);

const MATRIX_AND_HARD = P('2D search, duplicate ranges & two arrays', [
  {
    type: 'explain',
    title: 'Treating a sorted 2D matrix as a 1D array',
    body: [
      'In **Search a 2D Matrix**, every row is sorted and each row starts bigger than the previous row ends. Read left-to-right, top-to-bottom, the whole `m × n` grid is **one sorted list of length `m * n`**.',
      'At index `mid` (`0 .. m*n - 1`), look up `row = mid // n` and `col = mid % n`. No extra array needed, `O(log(m * n))` time.',
    ],
    views: [
      grid(
        [
          [1, 3, 5, 7],
          [10, 11, 16, 20],
          [23, 30, 34, 60],
        ],
        { label: 'm=3, n=4 -> mid = 5 -> row 5//4 = 1, col 5%4 = 1 (val 11)', marks: { '1,1': 'current' }, rowNotes: ['idx 0..3', 'idx 4..7', 'idx 8..11'] },
      ),
    ],
  },
  {
    type: 'dryrun',
    title: 'Dry run: first and last position',
    intro: 'Call `lower_bound(target)` and `lower_bound(target + 1) - 1`. Clean and bug-free.',
    code: RANGE_CODE,
    simulate: simulateFirstLast,
    input: { nums: [5, 7, 7, 8, 8, 10], k: 8 },
    inputLabel: 'sorted numbers | target',
    parseInput: (t) => sortedCheck(parseListAndNumber(t, { min: -99, max: 99, maxLen: 10 }, { min: -99, max: 99 })),
    formatInput: (v) => `${listText(v.nums)} | ${v.k}`,
  },
  {
    type: 'explain',
    title: 'Median of two sorted arrays in O(log min(m, n))',
    body: [
      'Merging two sorted arrays takes `O(m + n)`. To hit `O(log min(m, n))`, **binary search how many elements `i` to take from the shorter array `A`** for the left half of the combined array.',
      'Once `i` is chosen, `j = (m + n + 1) // 2 - i` is fixed for `B`! Every element in the left half must be `<=` every element in the right half, which collapses to checking only the border values: `Aleft <= Bright` and `Bleft <= Aright`.',
      'If `Aleft > Bright`, cut `i` smaller (`r = i - 1`); otherwise `l = i + 1`. Handle borders out of range with `-∞` and `+∞`.',
    ],
    code: [
      'if len(A) > len(B): A, B = B, A',
      'half = (len(A) + len(B) + 1) // 2',
      'l, r = 0, len(A)',
      'while l <= r:',
      '    i = (l + r) // 2; j = half - i',
      '    Aleft  = A[i - 1] if i > 0 else -inf; Aright = A[i] if i < len(A) else inf',
      '    Bleft  = B[j - 1] if j > 0 else -inf; Bright = B[j] if j < len(B) else inf',
      '    if Aleft <= Bright and Bleft <= Aright: return median from borders',
      '    elif Aleft > Bright: r = i - 1',
      '    else: l = i + 1',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: 2D grid coordinate',
    ask: {
      q: 'In a 3 × 5 matrix (`3` rows, `5` columns), which `(row, col)` does flat index `mid = 11` map to?',
      options: opts('(2, 1)', '(1, 2)', '(2, 2)', '(3, 1)'),
      answer: '(2, 1)',
      why: 'Divide by the number of COLUMNS (5), never rows! 11 // 5 = row 2, 11 % 5 = col 1.',
    },
  },
]);

export default {
  id: 'binary-search',
  days: {
    25: [BASICS, BOUNDARY],
    26: [ROTATED],
    27: [ON_ANSWER],
    28: [MATRIX_AND_HARD],
  },
  uses: {
    'binary-search': 'classic l <= r exact search',
    'search-insert-position': 'lower bound: first index >= target',
    'first-bad-version': 'lower bound on a true/false predicate',
    'find-peak-element': 'compare mid vs mid + 1 and step uphill',
    'search-in-rotated-sorted-array': 'spot which half is sorted, check if target sits in it',
    'find-minimum-in-rotated-sorted-array': 'compare nums[mid] against nums[r]',
    'koko-eating-bananas': 'binary search the speed k in [1..max(piles)]',
    'capacity-to-ship-packages-within-d-days': 'binary search capacity in [max(w)..sum(w)]',
    'split-array-largest-sum': 'binary search max subarray sum limit',
    'search-a-2d-matrix': 'flatten 2D grid via row = mid // cols, col = mid % cols',
    'find-first-and-last-position-of-element-in-sorted-array': 'lower_bound(t) and lower_bound(t + 1) - 1',
    'median-of-two-sorted-arrays': 'binary search partition cut i on the shorter array',
  },
};
