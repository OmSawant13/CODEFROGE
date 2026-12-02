/*
 * Lesson: Linked lists (3 LPA, plan Days 17-20).
 * Slow/fast pointers, cycle detection and the cycle start, dummy nodes, the switch-tracks trick,
 * hidden linked lists, and reversing links (also in groups).
 */
import { P, arr, vars, text, list, opts, parseList, parseNumber, listText } from './_kit.js';

const L = (values, pointers = {}, extra = {}) => list(values, { label: extra.label || 'list', pointers, marks: extra.marks || {}, cycleTo: extra.cycleTo });

// ---------- Day 17 ----------

const CYCLE_CODE = ['slow = fast = head', 'while fast and fast.next:', '    slow = slow.next          # 1 step', '    fast = fast.next.next     # 2 steps', '    if slow is fast: return True', 'return False'];
function simulateCycle({ nums, k: pos }) {
  const n = nums.length;
  const next = (i) => (i === n - 1 ? (pos >= 0 ? pos : null) : i + 1);
  const cyc = pos >= 0 ? pos : undefined;
  let slow = 0;
  let fast = 0;
  const f = [{ line: 0, say: pos >= 0 ? `The last node points back to node ${pos}, so walking never ends. Two runners start at the head.` : 'No loop here: the last node points to null. Two runners start at the head.', views: [L(nums, { slow, fast }, { cycleTo: cyc })] }];
  let asked = false;
  for (let step = 1; step <= 3 * n + 2; step += 1) {
    if (fast === null || next(fast) === null) {
      f.push({ line: 5, say: 'fast reached the end (null): there is no cycle.', views: [L(nums, slow === null ? {} : { slow }, { cycleTo: cyc }), text('false')] });
      return f;
    }
    slow = next(slow);
    fast = next(next(fast));
    if (!asked && step === 2 && pos >= 0) {
      asked = true;
      f.push({ line: 4, say: `After ${step} moves: slow is on node ${slow}, fast on node ${fast === null ? 'null' : fast}.`, views: [L(nums, fast === null ? { slow } : { slow, fast }, { cycleTo: cyc })], ask: { q: 'In a loop, fast gains 1 node on slow every move. Will they meet?', options: opts('yes, always', 'only if the loop is even', 'no'), answer: 'yes, always', why: 'Inside the loop the gap shrinks by exactly 1 each move, so it must reach 0. Like a faster runner lapping a slower one on a track.' } });
    }
    const meet = fast !== null && slow === fast;
    f.push({ line: meet ? 4 : 3, say: `slow moves 1 to node ${slow}, fast moves 2 to node ${fast === null ? 'null' : fast}.${meet ? ' They meet: there is a cycle!' : ''}`, views: [L(nums, fast === null ? { slow } : { slow, fast }, { cycleTo: cyc, marks: meet ? { [slow]: 'new' } : {} })] });
    if (meet) {
      f.push({ line: 4, say: 'Return true. O(n) time, O(1) space (no set of visited nodes needed).', views: [text('true')] });
      return f;
    }
    if (fast === null) {
      f.push({ line: 5, say: 'fast fell off the end: no cycle.', views: [text('false')] });
      return f;
    }
  }
  return f;
}
function parseCycle(t) {
  const [a, b, extra] = t.split('|');
  if (b === undefined || extra !== undefined) return { ok: false, error: 'Values, then | and where the tail points (-1 for none), like: 3 2 0 -4 | 1' };
  const l = parseList(a, { min: -9, max: 99, minLen: 1, maxLen: 7 });
  if (!l.ok) return l;
  const p = parseNumber(b, { min: -1, max: l.value.length - 1 });
  if (!p.ok) return { ok: false, error: `The position must be -1 or between 0 and ${l.value.length - 1}.` };
  return { ok: true, value: { nums: l.value, k: p.value } };
}

const NTH_CODE = ['dummy = ListNode(0, head)', 'fast = slow = dummy', 'for _ in range(n): fast = fast.next      # gap of n', 'while fast.next:', '    fast = fast.next; slow = slow.next', 'slow.next = slow.next.next               # skip the node', 'return dummy.next'];
function simulateNth({ nums, k: n }) {
  const vals = ['D', ...nums];
  let fast = 0;
  let slow = 0;
  const f = [{ line: 0, say: 'A dummy node D sits before the head. It lets us remove the head itself with the same code as any other node.', views: [L(vals, { slow, fast }, { label: 'dummy + list' })] }];
  for (let s = 0; s < n; s += 1) {
    fast += 1;
    f.push({ line: 2, say: `Move fast ahead: step ${s + 1} of ${n}.`, views: [L(vals, { slow, fast }, { label: 'dummy + list' })] });
  }
  f.push({ line: 3, say: `fast is ${n} nodes ahead of slow. Keep that gap while moving both. When fast is on the LAST node, slow will be just before the node to remove.`, views: [L(vals, { slow, fast }, { label: 'dummy + list' })] });
  let asked = false;
  while (fast < vals.length - 1) {
    fast += 1;
    slow += 1;
    f.push({ line: 4, say: 'Both move one step.', views: [L(vals, { slow, fast }, { label: 'dummy + list' })] });
  }
  const target = slow + 1;
  f.push({ line: 5, say: `fast is on the last node. slow is on ${vals[slow]}; the node after it, ${vals[target]}, is ${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} from the end.`, views: [L(vals, { slow, fast }, { label: 'dummy + list', marks: { [target]: 'bad' } })], ask: asked ? undefined : { q: `To remove node ${vals[target]}, what should slow.next become?`, options: opts('slow.next.next', 'None', 'head', 'fast'), answer: 'slow.next.next', why: `Point slow's arrow past ${vals[target]} to the node after it. Nothing points to ${vals[target]} any more, so it is gone.` } });
  asked = true;
  const after = vals.filter((_, i) => i !== target);
  f.push({ line: 6, say: `Removed. Return dummy.next (the real head${target === 1 ? ', which changed!' : ''}).`, views: [L(after.slice(1), {}, { label: 'result' }), text(`[${after.slice(1).join(', ')}]`)] });
  return f;
}

// ---------- Day 18 ----------

const PALL_CODE = ['slow = middle of the list', 'second = reverse(slow)', 'first = head', 'while second:', '    if first.val != second.val: return False', '    first = first.next; second = second.next', 'return True'];
function simulatePalList(nums) {
  const n = nums.length;
  const mid = Math.floor(n / 2);
  const firstHalf = nums.slice(0, mid);
  const second = nums.slice(mid).reverse();
  const f = [{ line: 0, say: `We cannot walk backwards in a singly linked list. Plan: find the middle (slow/fast), reverse the second half, then walk both halves together.`, views: [L(nums, { slow: mid }, { marks: Object.fromEntries(nums.map((_, i) => [i, i < mid ? 'done' : 'current'])) })] }];
  f.push({ line: 1, say: `Reverse the second half: [${nums.slice(mid).join(', ')}] becomes [${second.join(', ')}].`, views: [L(firstHalf, { first: 0 }, { label: 'first half' }), L(second, { second: 0 }, { label: 'second half, reversed' })] });
  let asked = false;
  for (let i = 0; i < firstHalf.length; i += 1) {
    const same = firstHalf[i] === second[i];
    const frame = { line: 4, say: `Compare ${firstHalf[i]} and ${second[i]}: ${same ? 'same' : 'different'}.`, views: [L(firstHalf, { first: i }, { label: 'first half', marks: { [i]: same ? 'done' : 'bad' } }), L(second, { second: i }, { label: 'second half, reversed', marks: { [i]: same ? 'done' : 'bad' } })] };
    if (!asked && i === 0) {
      asked = true;
      frame.say = `Compare the first value ${firstHalf[i]} with the LAST value ${second[i]} (now first in the reversed half).`;
      frame.ask = { q: 'For a palindrome, should these two be equal?', options: opts('yes', 'no'), answer: 'yes', why: 'A palindrome reads the same both ways, so the first and last values must match, then the second and second-to-last, and so on.' };
    }
    f.push(frame);
    if (!same) {
      f.push({ line: 4, say: 'A mismatch: not a palindrome.', views: [text('false')] });
      return f;
    }
  }
  f.push({ line: 6, say: `All pairs matched${n % 2 ? ' (the middle value is compared with nothing)' : ''}: it is a palindrome. O(n) time, O(1) space.`, views: [text('true')] });
  return f;
}

const SWITCH_CODE = ['a, b = headA, headB', 'while a is not b:', '    a = a.next if a else headB      # end of A? jump to B', '    b = b.next if b else headA      # end of B? jump to A', 'return a'];
function simulateSwitch({ a: aOnly, b: bOnly, tail }) {
  const A = [...aOnly, ...tail];
  const B = [...bOnly, ...tail];
  const ia = aOnly.length;
  const ib = bOnly.length;
  // positions as [list, index]; list 'A' or 'B'; null = past the end
  let pa = ['A', 0];
  let pb = ['B', 0];
  const id = (p) => {
    if (!p) return 'null';
    const [w, i] = p;
    if (w === 'A' && i >= ia) return `T${i - ia}`;
    if (w === 'B' && i >= ib) return `T${i - ib}`;
    return `${w}${i}`;
  };
  const step = (p, own, other) => {
    if (!p) return [other, 0];
    const [w, i] = p;
    const len = w === 'A' ? A.length : B.length;
    if (i + 1 >= len) return null;
    return [w, i + 1];
  };
  const ptrs = () => {
    const out = { A: {}, B: {} };
    if (pa) out[pa[0]].a = pa[1];
    if (pb) out[pb[0]].b = pb[1];
    return out;
  };
  const views = () => {
    const p = ptrs();
    return [L(A, p.A, { label: 'list A', marks: Object.fromEntries(tail.map((_, k) => [ia + k, 'done'])) }), L(B, p.B, { label: 'list B', marks: Object.fromEntries(tail.map((_, k) => [ib + k, 'done'])) })];
  };
  const f = [{ line: 0, say: `The green nodes are SHARED: both lists end in the same nodes. A has ${ia} node${ia === 1 ? '' : 's'} before them, B has ${ib}. Trick: when a pointer reaches the end, it jumps to the OTHER list's head. Then both walk ${ia} + ${ib} + ${tail.length} nodes and arrive together.`, views: views() }];
  let asked = false;
  for (let s = 0; s < A.length + B.length + 2 && id(pa) !== id(pb); s += 1) {
    const jumpA = pa === null;
    const jumpB = pb === null;
    pa = step(pa, 'A', 'B');
    pb = step(pb, 'B', 'A');
    if (!asked && (jumpA || jumpB)) {
      asked = true;
      f.push({ line: 2, say: `${jumpA ? 'a' : 'b'} fell off the end of its list, so it jumped to the head of the other list.`, views: views(), ask: { q: 'Why does switching lists make them meet?', options: opts('both walk the same total distance', 'the lists are sorted', 'luck'), answer: 'both walk the same total distance', why: `a walks A then B's unique part; b walks B then A's unique part: ${ia} + ${ib} + ${tail.length} nodes each, so they reach the first shared node at the same moment.` } });
    } else {
      f.push({ line: 2, say: `Both move one step. a on ${pa ? `${pa[0]}[${pa[1]}]` : 'null'}, b on ${pb ? `${pb[0]}[${pb[1]}]` : 'null'}.`, views: views() });
    }
  }
  f.push({ line: 4, say: tail.length ? `a and b are on the same node: the intersection, value ${tail[0]}.` : 'Both reached null together: the lists do not intersect.', views: [...views(), text(tail.length ? `Intersect at ${tail[0]}` : 'null')] });
  return f;
}
function parseSwitch(t) {
  const parts = t.split('|').map((x) => x.trim());
  if (parts.length !== 3) return { ok: false, error: 'A-only | B-only | shared, like: 4 1 | 5 6 1 | 8 4 5' };
  const one = (s) => (s === '' ? { ok: true, value: [] } : parseList(s, { min: 0, max: 99, minLen: 0, maxLen: 4 }));
  const [a, b, c] = parts.map(one);
  if (!a.ok || !b.ok || !c.ok) return { ok: false, error: 'Up to 4 numbers (0-99) in each part.' };
  if (!a.value.length && !b.value.length && !c.value.length) return { ok: false, error: 'Give at least one node.' };
  if (!a.value.length && !c.value.length) return { ok: false, error: 'List A needs at least one node.' };
  if (!b.value.length && !c.value.length) return { ok: false, error: 'List B needs at least one node.' };
  return { ok: true, value: { a: a.value, b: b.value, tail: c.value } };
}

const DUPLIST_CODE = ['cur = head', 'while cur and cur.next:', '    if cur.next.val == cur.val:', '        cur.next = cur.next.next      # skip the copy', '    else:', '        cur = cur.next'];
function simulateDupList(input) {
  const vals = [...input];
  let cur = 0;
  const f = [{ line: 0, say: 'Sorted, so copies are neighbours. Stand on a node; while the next node is a copy, skip it by changing the arrow.', views: [L(vals, { cur })] }];
  let asked = false;
  while (cur < vals.length - 1) {
    if (vals[cur + 1] === vals[cur]) {
      const frame = { line: 3, say: `The next node is another ${vals[cur]}: skip it (cur stays, in case there are more copies).`, views: [L(vals, { cur }, { marks: { [cur + 1]: 'bad' } })] };
      if (!asked) {
        asked = true;
        frame.ask = { q: 'After skipping, does cur move forward?', options: opts('no, check the new next node', 'yes'), answer: 'no, check the new next node', why: 'There may be a third copy. cur moves only when its next node is different.' };
      }
      f.push(frame);
      vals.splice(cur + 1, 1);
    } else {
      cur += 1;
      f.push({ line: 5, say: 'The next node is different: move on.', views: [L(vals, { cur })] });
    }
  }
  f.push({ line: 1, say: 'Done: every value appears once.', views: [L(vals), text(`[${vals.join(', ')}]`)] });
  return f;
}

// ---------- Day 19 ----------

const START_CODE = ['slow = fast = head', 'move until slow meets fast       # Floyd, as before', 'slow = head', 'while slow is not fast:', '    slow = slow.next; fast = fast.next    # both 1 step', 'return slow                     # the cycle start'];
function simulateStart({ nums, k: pos }) {
  const n = nums.length;
  const next = (i) => (i === n - 1 ? pos : i + 1);
  let slow = 0;
  let fast = 0;
  do {
    slow = next(slow);
    fast = next(next(fast));
  } while (slow !== fast);
  const f = [{ line: 1, say: `First, find the meeting point with slow and fast, exactly like Day 17. They meet at node ${slow} (value ${nums[slow]}).`, views: [L(nums, { slow, fast }, { cycleTo: pos, marks: { [slow]: 'new' } })] }];
  slow = 0;
  f.push({ line: 2, say: 'Now put slow back at the head and leave fast at the meeting point. Move BOTH one step at a time.', views: [L(nums, { slow, fast }, { cycleTo: pos })], ask: { q: 'Where will they meet this time?', options: opts('at the start of the cycle', 'at the head', 'at the old meeting point'), answer: 'at the start of the cycle', why: 'The distance from the head to the cycle start equals the distance from the meeting point to the cycle start (going round the loop). This comes from fast having walked exactly twice as far as slow.' } });
  while (slow !== fast) {
    slow = next(slow);
    fast = next(fast);
    f.push({ line: 4, say: `Both move one step: slow on node ${slow}, fast on node ${fast}.${slow === fast ? ' They meet!' : ''}`, views: [L(nums, { slow, fast }, { cycleTo: pos, marks: slow === fast ? { [slow]: 'new' } : {} })] });
  }
  f.push({ line: 5, say: `The cycle starts at node ${slow} (value ${nums[slow]}).`, views: [text(`Cycle starts at node ${slow}`)] });
  return f;
}
function parseStart(t) {
  const r = parseCycle(t);
  if (!r.ok) return r;
  return r.value.k < 0 ? { ok: false, error: 'This one needs a cycle: give a position from 0 to the last index.' } : r;
}

const HAPPY_CODE = ['def nxt(n): return sum(int(d) ** 2 for d in str(n))', 'slow, fast = n, nxt(n)', 'while fast != 1 and slow != fast:', '    slow = nxt(slow)', '    fast = nxt(nxt(fast))', 'return fast == 1'];
const sq = (n) => String(n).split('').reduce((a, d) => a + Number(d) ** 2, 0);
function simulateHappy(n) {
  let slow = n;
  let fast = sq(n);
  const trail = [n];
  const f = [{ line: 1, say: `Each number points to the next one (the sum of its digits squared). That is a linked list in disguise! It either reaches 1 or falls into a loop, so use slow and fast.`, views: [vars({ n, 'next(n)': sq(n) })] }];
  f.push({ line: 1, say: `${n} -> ${String(n).split('').map((d) => `${d}²`).join(' + ')} = ${sq(n)}.`, views: [vars({ slow, fast })], ask: { q: `What comes after ${sq(n)}?`, options: opts(sq(sq(n)), sq(n) + 1, sq(n) * 2), answer: String(sq(sq(n))), why: `${String(sq(n)).split('').map((d) => `${d}²`).join(' + ')} = ${sq(sq(n))}.` } });
  let guard = 0;
  while (fast !== 1 && slow !== fast && guard < 40) {
    guard += 1;
    slow = sq(slow);
    fast = sq(sq(fast));
    trail.push(slow);
    f.push({ line: 4, say: `slow -> ${slow}, fast -> ${fast}.`, views: [vars({ slow, fast }), arr(trail.slice(-8), { label: 'slow has visited (last few)', showIndex: false })] });
  }
  f.push({ line: 5, say: fast === 1 ? `fast reached 1: ${n} is a happy number.` : `slow met fast at ${slow} without reaching 1: a loop, so ${n} is not happy.`, views: [text(fast === 1 ? 'true' : 'false')] });
  return f;
}

// ---------- Day 20 ----------

const REV_CODE = ['prev, cur = None, head', 'while cur:', '    nxt = cur.next      # 1. remember the rest', '    cur.next = prev     # 2. turn the arrow around', '    prev = cur          # 3. step forward', '    cur = nxt', 'return prev'];
function simulateReverse(nums) {
  const n = nums.length;
  const f = [{ line: 0, say: 'prev starts at None (the new tail will point to nothing). cur starts at the head.', views: [L(nums, { cur: 0 }, { label: 'still to reverse' }), L([], {}, { label: 'reversed so far (prev)' })] }];
  let asked = false;
  for (let i = 0; i < n; i += 1) {
    const rest = nums.slice(i);
    const done = nums.slice(0, i).reverse();
    if (!asked && i === 1) {
      asked = true;
      f.push({ line: 2, say: `cur is on ${nums[i]}.`, views: [L(rest, { cur: 0 }, { label: 'still to reverse' }), L(done, { prev: 0 }, { label: 'reversed so far (prev)' })], ask: { q: 'Why save cur.next in nxt BEFORE changing cur.next?', options: opts('otherwise we lose the rest of the list', 'to make it faster', 'it is not needed'), answer: 'otherwise we lose the rest of the list', why: `Once cur.next points back to ${nums[i - 1]}, nothing points to ${nums[i + 1] ?? 'the rest'} any more. nxt keeps a hand on it.` } });
    }
    f.push({ line: 3, say: `Turn ${nums[i]}'s arrow to point at ${i === 0 ? 'None' : nums[i - 1]}.`, views: [L(rest.slice(1), rest.length > 1 ? { nxt: 0 } : {}, { label: 'still to reverse' }), L([nums[i], ...done], { cur: 0 }, { label: 'reversed so far', marks: { 0: 'new' } })] });
    f.push({ line: 5, say: `prev = ${nums[i]}, cur = ${i + 1 < n ? nums[i + 1] : 'None'}.`, views: [L(rest.slice(1), rest.length > 1 ? { cur: 0 } : {}, { label: 'still to reverse' }), L([nums[i], ...done], { prev: 0 }, { label: 'reversed so far (prev)' })] });
  }
  f.push({ line: 6, say: 'cur is None. prev is the new head.', views: [L([...nums].reverse(), { head: 0 }, { label: 'reversed' }), text(`[${[...nums].reverse().join(', ')}]`)] });
  return f;
}

const KGROUP_CODE = ['dummy = ListNode(0, head); before = dummy', 'while k nodes remain after before:', '    reverse those k nodes', '    connect before -> new group head', '    before = the group\'s new tail', 'return dummy.next'];
function simulateKGroup({ nums, k }) {
  const out = [...nums];
  const f = [{ line: 0, say: `Reverse every full group of ${k}. A leftover group shorter than ${k} stays as it is.`, views: [L(out, {}, { marks: Object.fromEntries(out.map((_, i) => [i, Math.floor(i / k) % 2 ? 'done' : 'current'])) })] }];
  let asked = false;
  for (let s = 0; s + k <= out.length; s += k) {
    const g = out.slice(s, s + k).reverse();
    out.splice(s, k, ...g);
    f.push({ line: 2, say: `Group ${s / k + 1} (positions ${s}..${s + k - 1}) reversed with the Day 20 loop, then connected after the previous group.`, views: [L(out, {}, { marks: Object.fromEntries(g.map((_, i) => [s + i, 'new'])) })] });
  }
  const left = out.length % k;
  if (left) {
    const q = { q: `${left} node${left === 1 ? ' is' : 's are'} left over, fewer than k = ${k}. Do we reverse them?`, options: opts('no, leave them', 'yes'), answer: 'no, leave them', why: 'The problem says a final group with fewer than k nodes keeps its order. Count first, reverse only full groups.' };
    if (!asked) {
      asked = true;
      f.push({ line: 1, say: 'Check if a full group remains.', views: [L(out, {}, { marks: Object.fromEntries([...Array(left).keys()].map((i) => [out.length - left + i, 'dim'])) })], ask: q });
    }
  }
  f.push({ line: 5, say: 'Done.', views: [text(`[${out.join(', ')}]`)] });
  return f;
}

// ---------- syntax ----------

const SYN_DUMMY = {
  type: 'syntax',
  title: 'Dummy nodes and skipping in your language',
  code: {
    py: ['dummy = ListNode(0, head)       # a fake node before head', 'prev = dummy', '...', 'prev.next = prev.next.next      # remove the node after prev', 'return dummy.next               # the real head'],
    java: ['ListNode dummy = new ListNode(0, head);', 'ListNode prev = dummy;', '...', 'prev.next = prev.next.next;      // remove the node after prev', 'return dummy.next;'],
    cpp: ['ListNode dummy(0, head);          // on the stack, no new needed', 'ListNode* prev = &dummy;', '...', 'prev->next = prev->next->next;    // remove the node after prev', 'return dummy.next;'],
    js: ['const dummy = new ListNode(0, head);', 'let prev = dummy;', '...', 'prev.next = prev.next.next;       // remove the node after prev', 'return dummy.next;'],
  },
  notes: {
    py: { 0: 'Any value works for the dummy; it is never part of the answer.', 4: 'Do not return `head`: the head itself may have been removed.' },
    java: { 0: 'Runlane\'s ListNode has a (val, next) constructor, like LeetCode.' },
    cpp: { 1: '`&dummy` is the address of dummy: a pointer to it.', 3: 'Use `->` through pointers.' },
    js: { 4: 'Do not return `head`: the head itself may have been removed.' },
  },
};

const SYN_REVERSE = {
  type: 'syntax',
  title: 'Reversing a list in your language',
  code: {
    py: ['prev, cur = None, head', 'while cur:', '    nxt = cur.next', '    cur.next = prev', '    prev = cur', '    cur = nxt', 'return prev'],
    java: ['ListNode prev = null, cur = head;', 'while (cur != null) {', '    ListNode nxt = cur.next;', '    cur.next = prev;', '    prev = cur;', '    cur = nxt;', '}', 'return prev;'],
    cpp: ['ListNode* prev = nullptr;', 'ListNode* cur = head;', 'while (cur) {', '    ListNode* nxt = cur->next;', '    cur->next = prev;', '    prev = cur;', '    cur = nxt;', '}', 'return prev;'],
    js: ['let prev = null, cur = head;', 'while (cur !== null) {', '    const nxt = cur.next;', '    cur.next = prev;', '    prev = cur;', '    cur = nxt;', '}', 'return prev;'],
  },
  notes: {
    py: { 0: 'Python can also swap in one line: `cur.next, prev, cur = prev, cur, cur.next`, but the 4-line version is clearer.' },
    java: { 2: 'Save the rest of the list first.' },
    cpp: { 0: 'Write `ListNode*` on each pointer: `ListNode* a, b;` makes only `a` a pointer.', 2: '`while (cur)` means "while cur is not nullptr".' },
    js: { 2: 'Save the rest of the list first.' },
  },
};

// ---------- the lesson ----------

const CYCLE = P('Slow and fast pointers: is there a loop?', [
  {
    type: 'story',
    title: 'Runners on a circular track',
    body: [
      'Two runners start together; one runs twice as fast. On a straight road, the fast one simply reaches the end first. On a circular track, the fast one eventually **laps** the slow one: they meet.',
      'That is **Floyd\'s cycle detection** (tortoise and hare): move slow 1 node and fast 2 nodes. If fast hits null, no cycle. If they meet, there is a cycle. O(1) extra memory, unlike storing every visited node in a set.',
    ],
    views: [list([3, 2, 0, -4], { label: 'list with a cycle', pointers: { slow: 0, fast: 0 }, cycleTo: 1 })],
    note: 'fast laps slow',
  },
  {
    type: 'dryrun',
    title: 'Dry run: linked list cycle',
    intro: 'Type the values and where the last node points (-1 for no cycle), like `1 2 3 4 5 | 2` or `1 2 | -1`.',
    code: CYCLE_CODE,
    simulate: simulateCycle,
    input: { nums: [3, 2, 0, -4], k: 1 },
    inputLabel: 'values | tail points to (-1 = none)',
    parseInput: parseCycle,
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  SYN_DUMMY,
  {
    type: 'dryrun',
    title: 'Dry run: remove the nth node from the end',
    intro: 'Send fast n steps ahead, then move both together. When fast is on the last node, slow is right before the target. Try removing the head: `1 2 | 2`.',
    code: NTH_CODE,
    simulate: simulateNth,
    input: { nums: [1, 2, 3, 4, 5], k: 2 },
    inputLabel: 'values | n',
    parseInput: (t) => {
      const [a, b] = t.split('|');
      const l = parseList(a || '', { min: 0, max: 99, maxLen: 7 });
      if (!l.ok || b === undefined) return { ok: false, error: 'Values, then | and n, like: 1 2 3 4 5 | 2' };
      const n = parseNumber(b, { min: 1, max: l.value.length });
      return n.ok ? { ok: true, value: { nums: l.value, k: n.value } } : { ok: false, error: `n must be from 1 to ${l.value.length}.` };
    },
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'mistake',
    title: 'Special-casing the head',
    body: [
      'Without a dummy node, removing the first node needs its own `if` (there is no node before it). Forget that case and `[1], n = 1` crashes or returns the wrong list.',
      'A dummy node before the head means every real node has a "previous" node, so one piece of code handles all cases.',
    ],
    wrong: ['slow = fast = head        # no node before head', '...', 'slow.next = slow.next.next   # cannot remove head itself'],
    right: ['dummy = ListNode(0, head)', 'slow = fast = dummy', '...', 'return dummy.next'],
  },
]);

const IMPORTANT = P('Palindromes, intersections and duplicates', [
  {
    type: 'dryrun',
    title: 'Dry run: is the list a palindrome?',
    intro: 'Three tools from this concept in one problem: find the middle, reverse half, walk two pointers.',
    code: PALL_CODE,
    simulate: simulatePalList,
    input: [1, 2, 3, 2, 1],
    inputLabel: 'Values',
    parseInput: (t) => parseList(t, { min: 0, max: 9, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'dryrun',
    title: 'Dry run: where do two lists meet?',
    intro: 'Type the part only in A, the part only in B, and the shared tail: `4 1 | 5 6 1 | 8 4 5`. Leave the shared part empty to see two lists that never meet.',
    code: SWITCH_CODE,
    simulate: simulateSwitch,
    input: { a: [4, 1], b: [5, 6, 1], tail: [8, 4, 5] },
    inputLabel: 'A only | B only | shared',
    parseInput: parseSwitch,
    formatInput: (v) => `${v.a.join(' ')} | ${v.b.join(' ')} | ${v.tail.join(' ')}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: remove duplicates from a sorted list',
    code: DUPLIST_CODE,
    simulate: simulateDupList,
    input: [1, 1, 2, 3, 3, 3],
    inputLabel: 'Sorted values',
    parseInput: (t) => {
      const r = parseList(t, { min: 0, max: 9, maxLen: 8 });
      return r.ok && r.value.some((x, i) => i > 0 && x < r.value[i - 1]) ? { ok: false, error: 'The values must be sorted.' } : r;
    },
    formatInput: listText,
  },
]);

const CYCLE_START = P('Where does the cycle start?', [
  {
    type: 'explain',
    title: 'The second phase of Floyd',
    body: [
      'Say the cycle starts **a** nodes after the head, and slow and fast meet **b** nodes into the cycle. Slow walked a + b; fast walked twice that. The extra distance fast walked is whole laps of the cycle.',
      'Working it out gives: **a = (whole laps) - b**. In words: walking a steps from the head lands on the cycle start, and walking a steps from the meeting point ALSO lands on the cycle start.',
      'So: after they meet, put one pointer back at the head and move both **one** step at a time. Where they meet again is the start.',
    ],
    code: ['slow walked:  a + b', 'fast walked:  2(a + b) = a + b + (laps × cycle length)', 'so:          a = laps × cycle length - b'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: find the start of the cycle',
    code: START_CODE,
    simulate: simulateStart,
    input: { nums: [3, 2, 0, -4, 7, 9], k: 2 },
    inputLabel: 'values | tail points to',
    parseInput: parseStart,
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'explain',
    title: 'Hidden linked lists',
    body: [
      '**Find the Duplicate Number:** n + 1 numbers, each between 1 and n. Treat index i as a node whose next is nums[i]. A repeated value means two arrows point to the same node: a cycle, whose start is the duplicate. Phase 1 + phase 2 of Floyd, O(1) space, without changing the array.',
      '**Happy Number:** each number points to "the sum of the squares of its digits". The chain either reaches 1 or loops forever.',
    ],
    code: ['slow = fast = nums[0]', 'while True:', '    slow = nums[slow]; fast = nums[nums[fast]]', '    if slow == fast: break', 'slow = nums[0]', 'while slow != fast:', '    slow = nums[slow]; fast = nums[fast]', 'return slow'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: happy number',
    intro: 'Try 19 (happy) and 2 (not happy).',
    code: HAPPY_CODE,
    simulate: simulateHappy,
    input: 19,
    inputLabel: 'A number (1 to 999)',
    parseInput: (t) => parseNumber(t, { min: 1, max: 999 }),
    formatInput: String,
  },
]);

const REVERSAL = P('Reversing links', [
  {
    type: 'story',
    title: 'Turning a queue around',
    body: [
      'People stand in a line, each holding the shoulder of the person in front. To reverse the line, each person in turn lets go and holds the person who was behind them instead.',
      'In code, each node\'s `next` arrow is turned to point backwards. Three pointers do it: **prev** (already reversed), **cur** (being turned), **nxt** (the rest, saved so it is not lost).',
      'Reversal appears everywhere: palindrome lists, reversing in groups, reordering, adding numbers stored backwards.',
    ],
    note: 'save next, turn, step',
  },
  {
    type: 'dryrun',
    title: 'Dry run: reverse a linked list',
    code: REV_CODE,
    simulate: simulateReverse,
    input: [1, 2, 3, 4, 5],
    inputLabel: 'Values',
    parseInput: (t) => parseList(t, { min: 0, max: 99, maxLen: 6 }),
    formatInput: listText,
  },
  SYN_REVERSE,
  {
    type: 'mistake',
    title: 'Turning the arrow before saving the rest',
    body: [
      'If you write `cur.next = prev` first, the only arrow to the rest of the list is gone. The loop then stops after one node.',
    ],
    wrong: ['cur.next = prev', 'nxt = cur.next      # this is prev now!'],
    right: ['nxt = cur.next', 'cur.next = prev'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: reverse in groups of k',
    intro: 'Each full group is reversed with the loop above, then reconnected to the previous group. Try `1 2 3 4 5 6 7 8 | 3`.',
    code: KGROUP_CODE,
    simulate: simulateKGroup,
    input: { nums: [1, 2, 3, 4, 5], k: 2 },
    inputLabel: 'values | k',
    parseInput: (t) => {
      const [a, b] = t.split('|');
      const l = parseList(a || '', { min: 0, max: 99, maxLen: 9 });
      if (!l.ok || b === undefined) return { ok: false, error: 'Values, then | and k, like: 1 2 3 4 5 | 2' };
      const k = parseNumber(b, { min: 1, max: l.value.length });
      return k.ok ? { ok: true, value: { nums: l.value, k: k.value } } : { ok: false, error: `k must be from 1 to ${l.value.length}.` };
    },
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'explain',
    title: 'Rotate list',
    body: [
      'Rotating right by k moves the last k nodes to the front. k can be huge, so first find the length n and use **k % n**.',
      'Then: connect the tail to the head (a ring), walk n - k%n steps from the head to find the new tail, and cut the ring there.',
    ],
    code: ['n, tail = length and last node', 'k %= n', 'if k == 0: return head', 'tail.next = head                 # make a ring', 'new_tail = node at position n - k - 1', 'new_head = new_tail.next', 'new_tail.next = None             # cut', 'return new_head'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    views: [list([1, 2, 3, 4, 5], { label: 'list' })],
    ask: { q: 'Rotate right by k = 7. What is the new head?', options: opts(4, 3, 5, 2), answer: '4', why: '7 % 5 = 2, so the last 2 nodes (4, 5) move to the front: [4, 5, 1, 2, 3].' },
  },
]);

export default {
  id: 'linked-lists',
  days: {
    17: [CYCLE],
    18: [IMPORTANT],
    19: [CYCLE_START],
    20: [REVERSAL],
  },
  uses: {
    'linked-list-cycle': 'slow and fast pointers',
    'remove-nth-node-from-end-of-list': 'a dummy node and a gap of n',
    'palindrome-linked-list': 'middle + reverse half + compare',
    'intersection-of-two-linked-lists': 'switch to the other head at the end',
    'remove-duplicates-from-sorted-list': 'skip the next node while it is a copy',
    'linked-list-cycle-ii': 'Floyd phase 2: reset one pointer to head',
    'find-the-duplicate-number': 'the array as a linked list + Floyd',
    'happy-number': 'a hidden linked list + slow/fast',
    'reverse-linked-list': 'prev / cur / nxt',
    'reverse-nodes-in-k-group': 'reverse full groups and reconnect',
    'rotate-list': 'k % n, make a ring, cut it',
  },
};
