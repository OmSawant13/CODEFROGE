/*
 * Lesson: Merge intervals (3 LPA, plan Days 21-22).
 * Sort by start to merge, sort by end to choose greedily, two pointers over two interval lists,
 * and sweeping with a difference array.
 */
import { P, arr, vars, text, opts, markRange } from './_kit.js';

const fmt = (iv) => `${iv[0]},${iv[1]}`;
const ivs = (list, opts2 = {}) => arr(list.map(fmt), { showIndex: false, ...opts2 });

/** "1 3, 2 6, 8 10" -> [[1,3],[2,6],[8,10]] */
function parseIntervals(t, { maxLen = 6, max = 30 } = {}) {
  const parts = t.split(',').map((p) => p.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    const xs = p.split(/\s+/).map(Number);
    if (xs.length !== 2 || xs.some((x) => !Number.isInteger(x) || x < 0 || x > max) || xs[0] > xs[1]) {
      return { ok: false, error: `Intervals as "start end", separated by commas, like: 1 3, 2 6, 8 10 (numbers 0-${max}, start <= end).` };
    }
    out.push(xs);
  }
  if (out.length < 1 || out.length > maxLen) return { ok: false, error: `1 to ${maxLen} intervals.` };
  return { ok: true, value: out };
}
const fmtInput = (v) => v.map((iv) => iv.join(' ')).join(', ');

// ---------- Day 21 ----------

const MERGE_CODE = ['intervals.sort(key=lambda x: x[0])', 'out = [intervals[0]]', 'for start, end in intervals[1:]:', '    if start <= out[-1][1]:                 # overlaps the last one', '        out[-1][1] = max(out[-1][1], end)    # stretch it', '    else:', '        out.append([start, end])'];
function simulateMerge(input) {
  const list = input.map((x) => [...x]).sort((a, b) => a[0] - b[0]);
  const out = [[...list[0]]];
  const f = [{ line: 0, say: `Sort by start: ${list.map((x) => `[${x}]`).join(' ')}. Now any interval can only overlap the LAST merged one.`, views: [ivs(list, { label: 'sorted intervals' }), ivs(out, { label: 'merged', marks: { 0: 'new' } })] }];
  let asked = false;
  for (let i = 1; i < list.length; i += 1) {
    const [s, e] = list[i];
    const last = out[out.length - 1];
    const overlap = s <= last[1];
    const views = [ivs(list, { label: 'sorted intervals', marks: { ...markRange(0, i - 1, 'done'), [i]: 'current' } }), ivs(out, { label: 'merged', marks: { [out.length - 1]: 'current' } })];
    if (!asked) {
      asked = true;
      f.push({ line: 3, say: `Next: [${s},${e}]. The last merged interval is [${last}].`, views, ask: { q: `Does [${s},${e}] overlap [${last}]?`, options: opts(overlap ? 'yes, merge them' : 'no, start a new one', overlap ? 'no, start a new one' : 'yes, merge them'), answer: overlap ? 'yes, merge them' : 'no, start a new one', why: overlap ? `It starts at ${s}, before (or at) the end ${last[1]} of the last one.` : `It starts at ${s}, after the last one ends at ${last[1]}.` } });
    }
    if (overlap) {
      const before = last[1];
      last[1] = Math.max(last[1], e);
      f.push({ line: 4, say: `${s} <= ${before}: overlap. Stretch the end to max(${before}, ${e}) = ${last[1]}.`, views: [views[0], ivs(out, { label: 'merged', marks: { [out.length - 1]: 'new' } })] });
    } else {
      out.push([s, e]);
      f.push({ line: 6, say: `${s} > ${last[1]}: no overlap. Start a new merged interval.`, views: [views[0], ivs(out, { label: 'merged', marks: { [out.length - 1]: 'new' } })] });
    }
  }
  f.push({ line: 2, say: `Done. Sorting is O(n log n); the merge pass is O(n).`, views: [text(out.map((x) => `[${x}]`).join(' '))] });
  return f;
}

const INSERT_CODE = ['i = 0; out = []', 'while i < n and iv[i][1] < new[0]: out.append(iv[i]); i += 1   # before', 'while i < n and iv[i][0] <= new[1]:                               # overlapping', '    new = [min(new[0], iv[i][0]), max(new[1], iv[i][1])]; i += 1', 'out.append(new)', 'out += iv[i:]                                                     # after'];
function simulateInsert({ list, add }) {
  const nw = [...add];
  const out = [];
  let i = 0;
  const f = [{ line: 0, say: `The intervals are already sorted and do not overlap. Insert [${add}] in three phases: before it, overlapping it, after it.`, views: [ivs(list, { label: 'intervals' }), vars({ new: `[${nw}]` })] }];
  while (i < list.length && list[i][1] < nw[0]) {
    out.push(list[i]);
    f.push({ line: 1, say: `[${list[i]}] ends at ${list[i][1]}, before ${nw[0]}: copy it as is.`, views: [ivs(list, { label: 'intervals', marks: { [i]: 'done' } }), ivs(out, { label: 'out' })] });
    i += 1;
  }
  let asked = false;
  while (i < list.length && list[i][0] <= nw[1]) {
    const merged = [Math.min(nw[0], list[i][0]), Math.max(nw[1], list[i][1])];
    if (!asked) {
      asked = true;
      f.push({ line: 3, say: `[${list[i]}] starts at ${list[i][0]} <= ${nw[1]}: it overlaps.`, views: [ivs(list, { label: 'intervals', marks: { [i]: 'current' } }), vars({ new: `[${nw}]` })], ask: { q: `What does new become after absorbing [${list[i]}]?`, options: opts(`[${merged}]`, `[${list[i]}]`, `[${nw}]`, `[${nw[0]},${list[i][0]}]`), answer: `[${merged}]`, why: `Take the smaller start and the bigger end: [min(${nw[0]}, ${list[i][0]}), max(${nw[1]}, ${list[i][1]})] = [${merged}].` } });
    }
    nw[0] = merged[0];
    nw[1] = merged[1];
    f.push({ line: 3, say: `Absorb [${list[i]}]: new = [${nw}].`, views: [ivs(list, { label: 'intervals', marks: { [i]: 'bad' } }), vars({ new: `[${nw}]` })] });
    i += 1;
  }
  out.push([...nw]);
  f.push({ line: 4, say: `Add the merged new interval [${nw}].`, views: [ivs(out, { label: 'out', marks: { [out.length - 1]: 'new' } })] });
  while (i < list.length) {
    out.push(list[i]);
    i += 1;
  }
  f.push({ line: 5, say: 'Copy everything after it. O(n), no sorting needed.', views: [text(out.map((x) => `[${x}]`).join(' '))] });
  return f;
}
function parseInsert(t) {
  const [a, b, extra] = t.split('|');
  if (b === undefined || extra !== undefined) return { ok: false, error: 'Sorted intervals | the new one, like: 1 2, 3 5, 6 7, 8 10 | 4 8' };
  const l = parseIntervals(a);
  if (!l.ok) return l;
  if (l.value.some((x, i) => i > 0 && x[0] <= l.value[i - 1][1])) return { ok: false, error: 'The intervals must be sorted and must not overlap.' };
  const n = parseIntervals(b, { maxLen: 1 });
  if (!n.ok) return { ok: false, error: 'The new interval is "start end", like 4 8.' };
  return { ok: true, value: { list: l.value, add: n.value[0] } };
}

const KEEP_CODE = ['intervals.sort(key=lambda x: x[1])          # by END', 'end = -inf; removed = 0', 'for s, e in intervals:', '    if s >= end: end = e                     # fits: keep it', '    else: removed += 1                       # overlaps: drop it'];
function simulateKeep(input) {
  const list = input.map((x) => [...x]).sort((a, b) => a[1] - b[1]);
  let end = -Infinity;
  let removed = 0;
  const kept = [];
  const f = [{ line: 0, say: `Sort by END: ${list.map((x) => `[${x}]`).join(' ')}. Keeping the interval that ends earliest leaves the most room for the rest.`, views: [ivs(list, { label: 'sorted by end' }), vars({ end: '-∞', removed })] }];
  let asked = false;
  list.forEach(([s, e], i) => {
    const fits = s >= end;
    const prevEnd = end === -Infinity ? '-∞' : end;
    const views = [ivs(list, { label: 'sorted by end', marks: { ...Object.fromEntries(kept.map((k) => [k, 'done'])), [i]: 'current' } }), vars({ end: end === -Infinity ? '-∞' : end, removed })];
    if (!asked && !fits) {
      asked = true;
      f.push({ line: 3, say: `[${s},${e}] starts at ${s}, but the last kept interval ends at ${end}.`, views, ask: { q: 'Keep it or remove it?', options: opts('remove it', 'keep it'), answer: 'remove it', why: `It overlaps (${s} < ${end}). The one we kept ends earlier, so it is the better one to keep.` } });
    }
    if (fits) {
      end = e;
      kept.push(i);
      f.push({ line: 3, say: `[${s},${e}] starts at or after ${prevEnd}: keep it. end = ${e}.`, views: [ivs(list, { label: 'sorted by end', marks: { ...Object.fromEntries(kept.map((k) => [k, 'done'])), [i]: 'new' } }), vars({ end, removed })] });
    } else {
      removed += 1;
      f.push({ line: 4, say: `[${s},${e}] overlaps: remove it. removed = ${removed}.`, views: [ivs(list, { label: 'sorted by end', marks: { ...Object.fromEntries(kept.map((k) => [k, 'done'])), [i]: 'bad' } }), vars({ end, removed })] });
    }
  });
  f.push({ line: 2, say: `Minimum removals: ${removed}.`, views: [text(`Answer: ${removed}`)] });
  return f;
}

// ---------- Day 22 ----------

const ARROW_CODE = ['points.sort(key=lambda p: p[1])', 'arrows = 0; pos = -inf', 'for s, e in points:', '    if s > pos:                  # not hit by the last arrow', '        arrows += 1; pos = e     # shoot at its END'];
function simulateArrows(input) {
  const list = input.map((x) => [...x]).sort((a, b) => a[1] - b[1]);
  let pos = -Infinity;
  let arrows = 0;
  const f = [{ line: 0, say: 'Sort balloons by where they end. Shoot each new arrow at the END of the first balloon it must burst: that position hits as many later balloons as possible.', views: [ivs(list, { label: 'balloons, sorted by end' }), vars({ arrows, pos: '-∞' })] }];
  let asked = false;
  list.forEach(([s, e], i) => {
    const hit = s <= pos;
    if (!asked && hit) {
      asked = true;
      f.push({ line: 3, say: `Balloon [${s},${e}]. The last arrow is at ${pos}.`, views: [ivs(list, { label: 'balloons', marks: { [i]: 'current' } }), vars({ arrows, pos })], ask: { q: `Does the arrow at ${pos} already burst it?`, options: opts('yes', 'no'), answer: 'yes', why: `${s} <= ${pos} <= ${e}: the arrow passes through this balloon too.` } });
    }
    if (!hit) {
      arrows += 1;
      pos = e;
    }
    f.push({ line: hit ? 3 : 4, say: hit ? `[${s},${e}] is already burst by the arrow at ${pos}.` : `[${s},${e}] is not burst yet. Shoot arrow ${arrows} at ${e}.`, views: [ivs(list, { label: 'balloons', marks: { [i]: hit ? 'done' : 'new' } }), vars({ arrows, pos })] });
  });
  f.push({ line: 2, say: `Arrows needed: ${arrows}.`, views: [text(`Answer: ${arrows}`)] });
  return f;
}

const CROSS_CODE = ['i = j = 0', 'while i < len(A) and j < len(B):', '    lo = max(A[i][0], B[j][0]); hi = min(A[i][1], B[j][1])', '    if lo <= hi: out.append([lo, hi])', '    if A[i][1] < B[j][1]: i += 1        # the one ending first is done', '    else: j += 1'];
function simulateCross({ A, B }) {
  let i = 0;
  let j = 0;
  const out = [];
  const f = [{ line: 0, say: 'Two sorted lists, one pointer in each. The overlap of two intervals is [max of starts, min of ends], if that is not empty.', views: [ivs(A, { label: 'A' }), ivs(B, { label: 'B' })] }];
  let asked = false;
  while (i < A.length && j < B.length) {
    const lo = Math.max(A[i][0], B[j][0]);
    const hi = Math.min(A[i][1], B[j][1]);
    const views = [ivs(A, { label: 'A', marks: { [i]: 'current' } }), ivs(B, { label: 'B', marks: { [j]: 'current' } }), vars({ lo, hi })];
    if (!asked && lo <= hi) {
      asked = true;
      f.push({ line: 2, say: `Compare [${A[i]}] and [${B[j]}].`, views, ask: { q: 'What is their overlap?', options: opts(`[${lo},${hi}]`, `[${Math.min(A[i][0], B[j][0])},${Math.max(A[i][1], B[j][1])}]`, 'none'), answer: `[${lo},${hi}]`, why: `Start at the later start (${lo}), end at the earlier end (${hi}).` } });
    }
    if (lo <= hi) out.push([lo, hi]);
    const moveA = A[i][1] < B[j][1];
    f.push({ line: moveA ? 4 : 5, say: `[${A[i]}] and [${B[j]}]: ${lo <= hi ? `overlap [${lo},${hi}]` : 'no overlap'}. ${moveA ? 'A\'s interval ends first, so it cannot overlap anything else: i moves.' : 'B\'s interval ends first (or same): j moves.'}`, views: [...views.slice(0, 2), ivs(out, { label: 'found' })] });
    if (moveA) i += 1;
    else j += 1;
  }
  f.push({ line: 1, say: 'One list is used up: done.', views: [text(out.length ? out.map((x) => `[${x}]`).join(' ') : '[]')] });
  return f;
}
function parseCross(t) {
  const [a, b, extra] = t.split('|');
  if (b === undefined || extra !== undefined) return { ok: false, error: 'List A | list B, like: 0 2, 5 10 | 1 5, 8 12' };
  const A = parseIntervals(a, { maxLen: 4 });
  const B = parseIntervals(b, { maxLen: 4 });
  if (!A.ok || !B.ok) return A.ok ? B : A;
  const sortedDisjoint = (L) => L.every((x, i) => i === 0 || x[0] > L[i - 1][1]);
  if (!sortedDisjoint(A.value) || !sortedDisjoint(B.value)) return { ok: false, error: 'Each list must be sorted with no overlaps inside it.' };
  return { ok: true, value: { A: A.value, B: B.value } };
}

const DIFF_CODE = ['diff = [0] * 1001', 'for n, start, end in trips:', '    diff[start] += n            # n people get on', '    diff[end] -= n              # n people get off', 'load = 0', 'for x in range(1001):', '    load += diff[x]', '    if load > capacity: return False', 'return True'];
function simulateDiff({ trips, cap }) {
  const last = Math.max(...trips.map((t) => t[2]));
  const diff = new Array(last + 1).fill(0);
  const f = [{ line: 0, say: `Instead of adding passengers at every stop of every trip, write only the CHANGES: +n where people get on, -n where they get off. capacity = ${cap}.`, views: [arr(diff, { label: 'diff (change at each stop)' })] }];
  trips.forEach(([n, s, e]) => {
    diff[s] += n;
    diff[e] -= n;
    f.push({ line: 3, say: `Trip: ${n} people from stop ${s} to stop ${e}. diff[${s}] += ${n}, diff[${e}] -= ${n}.`, views: [arr(diff, { label: 'diff (change at each stop)', marks: { [s]: 'new', [e]: 'bad' } })] });
  });
  let load = 0;
  const loads = [];
  let asked = false;
  for (let x = 0; x <= last; x += 1) {
    load += diff[x];
    loads.push(load);
    const frame = { line: 7, say: `Stop ${x}: load = ${load - diff[x]} + ${diff[x]} = ${load}.${load > cap ? ` Over capacity ${cap}!` : ''}`, views: [arr(diff, { label: 'diff', marks: { [x]: 'current' } }), arr(loads, { label: 'people in the car', marks: { [x]: load > cap ? 'bad' : 'new' } })] };
    if (!asked && x > 0 && diff[x] !== 0) {
      asked = true;
      frame.say = `Stop ${x}.`;
      frame.ask = { q: `load was ${load - diff[x]} and diff[${x}] = ${diff[x]}. How many people are in the car now?`, options: opts(load, load - diff[x], diff[x], load + 1), answer: String(load), why: `A running sum of the changes: ${load - diff[x]} + ${diff[x]} = ${load}.` };
    }
    f.push(frame);
    if (load > cap) {
      f.push({ line: 7, say: 'The car would be over capacity: return false.', views: [text('false')] });
      return f;
    }
  }
  f.push({ line: 8, say: 'Never over capacity: return true. O(n + number of stops).', views: [text('true')] });
  return f;
}
function parseTrips(t) {
  const [a, b, extra] = t.split('|');
  if (b === undefined || extra !== undefined) return { ok: false, error: 'Trips as "people from to", separated by commas | capacity. Like: 2 1 5, 3 3 7 | 4' };
  const trips = [];
  for (const p of a.split(',').map((x) => x.trim()).filter(Boolean)) {
    const xs = p.split(/\s+/).map(Number);
    if (xs.length !== 3 || xs.some((x) => !Number.isInteger(x) || x < 0 || x > 12) || xs[1] >= xs[2] || xs[0] < 1) return { ok: false, error: 'Each trip is "people from to" with from < to, numbers 0-12.' };
    trips.push(xs);
  }
  const cap = Number(b.trim());
  if (!trips.length || trips.length > 4 || !Number.isInteger(cap) || cap < 1 || cap > 20) return { ok: false, error: '1 to 4 trips, capacity 1-20.' };
  return { ok: true, value: { trips, cap } };
}

// ---------- syntax ----------

const SYN_SORT = {
  type: 'syntax',
  title: 'Sorting intervals in your language',
  code: {
    py: ['intervals.sort(key=lambda x: x[0])      # by start', 'intervals.sort(key=lambda x: x[1])      # by end', 'last = out[-1]                          # the last merged one'],
    java: ['Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));   // by start', 'Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));   // by end', 'List<int[]> out = new ArrayList<>();', 'int[] last = out.get(out.size() - 1);', 'return out.toArray(new int[0][]);'],
    cpp: ['sort(intervals.begin(), intervals.end());                    // by start (then end)', 'sort(intervals.begin(), intervals.end(),', '     [](auto& a, auto& b) { return a[1] < b[1]; });          // by end', 'vector<int>& last = out.back();'],
    js: ['intervals.sort((a, b) => a[0] - b[0]);   // by start', 'intervals.sort((a, b) => a[1] - b[1]);   // by end', 'const last = out[out.length - 1];'],
  },
  notes: {
    py: { 0: '`lambda x: x[0]` is a tiny function: "sort by the first number of each interval".' },
    java: { 0: 'A comparator: return negative if a goes first. `Integer.compare` avoids overflow bugs of `a[0] - b[0]`.', 4: 'Turn the list back into an `int[][]` for the answer.' },
    cpp: { 0: 'Vectors compare element by element, so the default sort is by start.', 2: 'A lambda comparator: true if a should come before b.', 3: '`&` so that changing `last` changes the interval inside `out`.' },
    js: { 0: 'Always pass a comparator: the default sort compares as TEXT ("10" before "9").' },
  },
};

// ---------- the lesson ----------

const MERGING = P('Sorting and merging intervals', [
  {
    type: 'story',
    title: 'Booking a meeting room',
    body: [
      'A day\'s bookings: 9-11, 10-12, 14-15. Bookings that overlap can be combined into one busy block: 9-12 and 14-15.',
      'Checking every pair would be O(n²). But if you **sort by start time**, overlaps line up: each booking can only overlap the block you are currently building. One pass after sorting.',
      'Two intervals [a, b] and [c, d] with a <= c overlap when **c <= b** (the second starts before the first ends).',
    ],
    views: [ivs([[1, 3], [2, 6], [8, 10], [15, 18]], { label: 'intervals' }), ivs([[1, 6], [8, 10], [15, 18]], { label: 'merged', marks: { 0: 'new' } })],
    note: 'sort by start first',
  },
  {
    type: 'dryrun',
    title: 'Dry run: merge intervals',
    intro: 'Type intervals as "start end", separated by commas. Try touching ones: `1 4, 4 5`.',
    code: MERGE_CODE,
    simulate: simulateMerge,
    input: [[8, 10], [1, 3], [15, 18], [2, 6]],
    inputLabel: 'Intervals',
    parseInput: (t) => parseIntervals(t),
    formatInput: fmtInput,
  },
  SYN_SORT,
  {
    type: 'mistake',
    title: 'Stretching to the new end instead of the max',
    body: [
      'When [1, 10] absorbs [2, 3], the merged interval is still [1, 10]. Setting the end to 3 shrinks it and breaks the answer.',
      'Always take `max(last_end, end)`.',
    ],
    wrong: ['out[-1][1] = end'],
    right: ['out[-1][1] = max(out[-1][1], end)'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: insert an interval',
    intro: 'The list is already sorted, so no sorting is needed: copy what ends before, absorb what overlaps, copy what comes after.',
    code: INSERT_CODE,
    simulate: simulateInsert,
    input: { list: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], add: [4, 8] },
    inputLabel: 'sorted intervals | new interval',
    parseInput: parseInsert,
    formatInput: (v) => `${fmtInput(v.list)} | ${v.add.join(' ')}`,
  },
]);

const GREEDY_END = P('Choosing intervals: sort by end', [
  {
    type: 'story',
    title: 'Attending the most talks',
    body: [
      'At a conference you want to attend as many talks as possible, with no overlaps. Which talk should you pick first?',
      'The one that **ends earliest**. It frees you up soonest, leaving the most time for everything else. That greedy choice is provably optimal.',
      'So for "keep the most non-overlapping" (or "remove the fewest"), **sort by end**, not by start.',
    ],
    note: 'ends first = best choice',
  },
  {
    type: 'dryrun',
    title: 'Dry run: fewest removals to stop overlaps',
    code: KEEP_CODE,
    simulate: simulateKeep,
    input: [[1, 2], [2, 3], [3, 4], [1, 3]],
    inputLabel: 'Intervals',
    parseInput: (t) => parseIntervals(t),
    formatInput: fmtInput,
  },
  {
    type: 'quiz',
    title: 'Quick check',
    ask: { q: 'Intervals [1,10], [2,3], [4,5]. Sorting by start and keeping greedily would keep [1,10] first. How many removals does sorting by END give?', options: opts(1, 2, 0, 3), answer: '1', why: 'By end: [2,3], [4,5], [1,10]. Keep [2,3] and [4,5]; [1,10] overlaps, remove it. Only 1 removal; sorting by start would keep [1,10] and remove 2.' },
  },
]);

const SWEEP = P('Arrows, intersections and sweeps', [
  {
    type: 'dryrun',
    title: 'Dry run: minimum arrows to burst balloons',
    intro: 'The same "sort by end" greedy: one arrow at a balloon\'s end bursts every balloon that has started by then.',
    code: ARROW_CODE,
    simulate: simulateArrows,
    input: [[10, 16], [2, 8], [1, 6], [7, 12]],
    inputLabel: 'Balloons',
    parseInput: (t) => parseIntervals(t),
    formatInput: fmtInput,
  },
  {
    type: 'dryrun',
    title: 'Dry run: intersections of two interval lists',
    intro: 'Two pointers again: the interval that ends first can never meet anything later, so move past it.',
    code: CROSS_CODE,
    simulate: simulateCross,
    input: { A: [[0, 2], [5, 10], [13, 23]], B: [[1, 5], [8, 12], [15, 24]] },
    inputLabel: 'list A | list B',
    parseInput: parseCross,
    formatInput: (v) => `${fmtInput(v.A)} | ${fmtInput(v.B)}`,
  },
  {
    type: 'story',
    title: 'A bus conductor\'s notebook',
    body: [
      'A conductor does not count everyone at every stop. They note "+3 got on" and "-2 got off". The number on board at any stop is the running total of those notes.',
      'That is a **difference array**: for an interval [s, e) with value n, do `diff[s] += n` and `diff[e] -= n`. A prefix sum over diff then gives the value at every point. Each interval costs O(1) instead of O(length).',
    ],
    views: [arr([0, 2, 0, 3, 0, -2, 0, -3], { label: 'diff' }), arr([0, 2, 2, 5, 5, 3, 3, 0], { label: 'running total = people on board' })],
  },
  {
    type: 'dryrun',
    title: 'Dry run: car pooling',
    intro: 'Trips as "people from to", then | and the car\'s capacity. Try `2 1 5, 3 3 7 | 5` (fits) and `| 4` (does not).',
    code: DIFF_CODE,
    simulate: simulateDiff,
    input: { trips: [[2, 1, 5], [3, 3, 7]], cap: 4 },
    inputLabel: 'trips | capacity',
    parseInput: parseTrips,
    formatInput: (v) => `${v.trips.map((x) => x.join(' ')).join(', ')} | ${v.cap}`,
  },
]);

export default {
  id: 'merge-intervals',
  days: {
    21: [MERGING, GREEDY_END],
    22: [SWEEP],
  },
  uses: {
    'merge-intervals': 'sort by start, stretch the last one',
    'insert-interval': 'before / overlapping / after',
    'non-overlapping-intervals': 'sort by end, keep greedily',
    'minimum-number-of-arrows-to-burst-balloons': 'sort by end, shoot at the end',
    'interval-list-intersections': 'two pointers, max start / min end',
    'car-pooling': 'a difference array',
  },
};
