/*
 * Lesson: Programming basics (3 LPA sprint, plan Days 1-3).
 * Concept-first and written for someone who has never programmed: every idea is taught fully
 * (real-life picture, detailed explanation, dry run, common mistakes, quick check), and the
 * sheet's problems come afterwards as practice.
 *
 * Every dry run is produced by a small simulate(input) function that runs the algorithm and records
 * a frame per step, so learners can type their own input and watch it.
 */

const arr = (values, { marks = {}, pointers = {}, label } = {}) => ({ type: 'array', label, values: [...values], marks, pointers });
const vars = (v) => ({ type: 'vars', vars: v });

/** Answer options in a stable but not always-first order. */
function opts(correct, ...others) {
  const all = [...new Set([correct, ...others].map(String))];
  const h = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
  return all.sort((a, b) => h(a) - h(b));
}

function parseList(text, { min = -99, max = 99, minLen = 1, maxLen = 8 } = {}) {
  const parts = text.split(/[\s,]+/).filter(Boolean);
  if (parts.length < minLen || parts.length > maxLen) return { ok: false, error: `Use ${minLen} to ${maxLen} numbers.` };
  const nums = parts.map(Number);
  if (nums.some((x) => !Number.isInteger(x) || x < min || x > max)) return { ok: false, error: `Whole numbers from ${min} to ${max} only.` };
  return { ok: true, value: nums };
}
const listText = (a) => a.join(', ');

// ---------- dry runs ----------

const SUM_CODE = ['total = 0', 'for i in range(len(nums)):', '    total = total + nums[i]', 'return total'];
function simulateSum(nums) {
  const f = [];
  const view = (i, total, done) =>
    [arr(nums, { label: 'nums', marks: Object.fromEntries(nums.map((_, k) => [k, k < done ? 'done' : k === i ? 'current' : undefined])), pointers: i >= 0 ? { i } : {} }), vars({ total })];
  f.push({ line: 0, say: 'We start with total = 0. Nothing has been added yet.', views: view(-1, 0, 0) });
  let total = 0;
  nums.forEach((x, i) => {
    f.push({ line: 1, say: `i = ${i}: we walk to locker ${i}. It holds ${x}.`, views: view(i, total, i) });
    if (i === Math.min(2, nums.length - 1) && nums.length > 1) {
      f.push({
        line: 2,
        say: 'Now we add this number to total.',
        views: view(i, total, i),
        ask: { q: `total is ${total} and nums[${i}] is ${x}. What will total become?`, options: opts(total + x, x, total, total * x), answer: String(total + x), why: `${total} + ${x} = ${total + x}. We keep everything we added before and put the new number on top.` },
      });
    }
    const before = total;
    total += x;
    f.push({ line: 2, say: `total = ${before} + ${x} = ${total}.`, views: view(i, total, i + 1) });
  });
  f.push({ line: 3, say: `We walked past every locker. The answer is total = ${total}.`, views: view(-1, total, nums.length) });
  return f;
}

const CONCAT_CODE = ['n = len(nums)', 'ans = [0] * (2 * n)', 'for i in range(n):', '    ans[i] = nums[i]', '    ans[i + n] = nums[i]', 'return ans'];
function simulateConcat(nums) {
  const n = nums.length;
  const ans = Array(2 * n).fill(null);
  const f = [];
  const view = (i, fresh) => [
    arr(nums, { label: 'nums', marks: i >= 0 ? { [i]: 'current' } : {}, pointers: i >= 0 ? { i } : {} }),
    arr(ans, { label: 'ans (twice as long)', marks: Object.fromEntries(ans.map((v, k) => [k, fresh.includes(k) ? 'new' : v === null ? 'dim' : 'done'])) }),
  ];
  f.push({ line: 1, say: `nums has n = ${n} boxes, so ans gets ${2 * n} empty boxes.`, views: view(-1, []) });
  nums.forEach((x, i) => {
    if (i === 1 && n > 1) {
      f.push({
        line: 2,
        say: `i = 1. The value ${x} has to appear twice in ans.`,
        views: view(i, []),
        ask: { q: `n is ${n}. When i = 1, which two boxes of ans get nums[1]?`, options: opts(`1 and ${1 + n}`, '1 and 2', '0 and 1', `${n} and ${n + 1}`), answer: `1 and ${1 + n}`, why: `The first copy goes to box i = 1, the second copy n boxes later, at 1 + ${n} = ${1 + n}.` },
      });
    }
    ans[i] = x;
    ans[i + n] = x;
    f.push({ line: 4, say: `i = ${i}: copy ${x} into ans[${i}] and ans[${i + n}].`, views: view(i, [i, i + n]) });
  });
  f.push({ line: 5, say: 'Every box is filled: nums followed by nums again.', views: view(-1, []) });
  return f;
}

const RUNNING_CODE = ['out = []', 'total = 0', 'for x in nums:', '    total += x', '    out.append(total)', 'return out'];
function simulateRunning(nums) {
  const out = [];
  const f = [];
  const view = (i, total) => [
    arr(nums, { label: 'coins dropped each day (nums)', marks: Object.fromEntries(nums.map((_, k) => [k, k < i ? 'done' : k === i ? 'current' : undefined])), pointers: i >= 0 && i < nums.length ? { day: i } : {} }),
    vars({ total }),
    arr(out, { label: 'piggy bank total each evening (out)', marks: out.length ? { [out.length - 1]: 'new' } : {} }),
  ];
  f.push({ line: 1, say: 'The piggy bank starts empty: total = 0, and our list out is empty.', views: view(-1, 0) });
  let total = 0;
  const askAt = Math.min(3, nums.length - 1);
  nums.forEach((x, i) => {
    if (i === askAt && nums.length > 1) {
      f.push({
        line: 3,
        say: `Day ${i}: ${x} more coins go in.`,
        views: view(i, total),
        ask: { q: `The piggy bank has ${total}. Today ${x} coins go in. What do we write in out?`, options: opts(total + x, x, total, out.length + 1), answer: String(total + x), why: `The running sum is everything so far: ${total} + ${x} = ${total + x}.` },
      });
    }
    total += x;
    out.push(total);
    f.push({ line: 4, say: `Day ${i}: add ${x}, total is ${total}. Write ${total} in out.`, views: view(i, total) });
  });
  f.push({ line: 5, say: `out = [${out.join(', ')}]. Each box is the total up to that day.`, views: view(nums.length, total) });
  return f;
}

const STEPS_CODE = ['steps = 0', 'while num > 0:', '    if num % 2 == 0:', '        num = num // 2', '    else:', '        num = num - 1', '    steps += 1', 'return steps'];
function simulateSteps(start) {
  const f = [];
  const seen = [start];
  const view = (num, steps) => [vars({ num, steps }), arr(seen, { label: 'numbers so far', marks: { [seen.length - 1]: 'current' }, showIndex: false })];
  let num = start;
  let steps = 0;
  let asked = false;
  f.push({ line: 0, say: `Start with num = ${num} and steps = 0.`, views: view(num, steps) });
  while (num > 0) {
    const even = num % 2 === 0;
    if (!even && num > 1 && !asked) {
      asked = true;
      f.push({
        line: 2,
        say: `num = ${num}. Is it even?`,
        views: view(num, steps),
        ask: { q: `num is ${num}, which is odd. What will num become?`, options: opts(num - 1, Math.floor(num / 2), num + 1, `${num / 2}`), answer: String(num - 1), why: `Odd numbers can't be halved evenly, so we subtract 1: ${num} - 1 = ${num - 1}.` },
      });
    } else {
      f.push({ line: 2, say: `num = ${num} is ${even ? 'even, so we halve it' : 'odd, so we subtract 1'}.`, views: view(num, steps) });
    }
    num = even ? num / 2 : num - 1;
    steps += 1;
    seen.push(num);
    f.push({ line: 6, say: `num is now ${num}. That was step ${steps}.`, views: view(num, steps) });
  }
  f.push({ line: 7, say: `num reached 0 after ${steps} steps.`, views: view(num, steps) });
  return f;
}

const REMOVE_CODE = ['k = 0', 'for i in range(len(nums)):', '    if nums[i] != val:', '        nums[k] = nums[i]', '        k += 1', 'return k'];
function simulateRemove({ nums: initial, val }) {
  const a = [...initial];
  const f = [];
  const view = (i, k, extra = {}) => [
    arr(a, { label: `nums (remove every ${val})`, marks: { ...Object.fromEntries(a.map((_, t) => [t, t < k ? 'done' : undefined])), ...extra }, pointers: i >= 0 && i < a.length ? { i, k } : { k } }),
    vars({ val, k }),
  ];
  let k = 0;
  let skipped = false;
  let askedSkip = false;
  let askedCopy = false;
  f.push({ line: 0, say: 'i reads every box. k points at where the next good number should go. Both start at 0.', views: view(0, 0) });
  a.forEach((_, i) => {
    const x = a[i];
    if (x === val) {
      skipped = true;
      const step = { line: 2, say: `nums[${i}] is ${x}, the number we remove. Skip it. k stays at ${k}.`, views: view(i, k, { [i]: 'bad' }) };
      if (!askedSkip) {
        askedSkip = true;
        step.say = `nums[${i}] is ${x}, the number we want to remove.`;
        step.ask = { q: `nums[${i}] equals val. What happens to k?`, options: opts('k stays the same', 'k goes up by 1', 'k goes back to 0'), answer: 'k stays the same', why: 'k only moves when we keep a number. Skipped numbers leave no trace.' };
      }
      f.push(step);
      return;
    }
    if (skipped && !askedCopy && i !== k) {
      askedCopy = true;
      f.push({
        line: 2,
        say: `nums[${i}] is ${x}. That's a good number, keep it.`,
        views: view(i, k, { [i]: 'current' }),
        ask: { q: `Which box does ${x} get copied into?`, options: opts(`box ${k}`, `box ${i}`, `box ${i + 1}`, 'box 0'), answer: `box ${k}`, why: `k = ${k} is the first free spot for good numbers, so ${x} goes there.` },
      });
    }
    a[k] = x;
    f.push({ line: 3, say: `Keep ${x}: copy it into box ${k}, then move k forward.`, views: view(i, k, { [k]: 'new' }) });
    k += 1;
  });
  const endMarks = Object.fromEntries(a.map((_, t) => [t, t < k ? 'done' : 'dim']));
  f.push({ line: 5, say: `Done. k = ${k}: the first ${k} boxes hold every number except ${val}. Whatever is after them doesn't matter.`, views: [arr(a, { label: 'nums', marks: endMarks, pointers: { k } }), vars({ k })] });
  return f;
}
function parseRemove(text) {
  const [left, right] = text.split('|');
  const list = parseList(left || '', { min: 0, max: 9, minLen: 1, maxLen: 8 });
  if (!list.ok) return list;
  const val = Number((right || '').trim());
  if (!Number.isInteger(val) || val < 0 || val > 9) return { ok: false, error: 'Write it like: 3 2 2 3 | 3  (numbers, then | and the value to remove)' };
  return { ok: true, value: { nums: list.value, val } };
}

const MERGE_CODE = ['i, j, k = m - 1, n - 1, m + n - 1', 'while j >= 0:', '    if i >= 0 and nums1[i] > nums2[j]:', '        nums1[k] = nums1[i]; i -= 1', '    else:', '        nums1[k] = nums2[j]; j -= 1', '    k -= 1'];
function simulateMerge() {
  const nums1 = [1, 2, 3, 0, 0, 0];
  const nums2 = [2, 5, 6];
  let i = 2;
  let j = 2;
  let k = 5;
  const f = [];
  const view = (fresh) => [
    arr(nums1, { label: 'nums1 (3 real numbers + 3 empty slots)', marks: Object.fromEntries(nums1.map((_, t) => [t, t === fresh ? 'new' : t > k ? 'done' : undefined])), pointers: { ...(i >= 0 ? { i } : {}), ...(k >= 0 ? { k } : {}) } }),
    arr(nums2, { label: 'nums2', marks: Object.fromEntries(nums2.map((_, t) => [t, t > j ? 'dim' : undefined])), pointers: j >= 0 ? { j } : {} }),
  ];
  f.push({ line: 0, say: 'Fill nums1 from the BACK. i = last real number of nums1, j = last of nums2, k = last empty slot.', views: view(-1) });
  let first = true;
  while (j >= 0) {
    const takeA = i >= 0 && nums1[i] > nums2[j];
    const big = takeA ? nums1[i] : nums2[j];
    const step = { line: 2, say: `Compare ${i >= 0 ? nums1[i] : 'nothing'} (nums1) with ${nums2[j]} (nums2). The bigger one goes into box ${k}.`, views: view(-1) };
    if (first) {
      first = false;
      step.ask = { q: `Which number goes into the last box (box ${k})?`, options: opts(big, takeA ? nums2[j] : nums1[i], 0, 1), answer: String(big), why: `The biggest number of all belongs at the very end, and ${big} is the bigger of the two.` };
    }
    f.push(step);
    nums1[k] = big;
    const at = k;
    if (takeA) i -= 1;
    else j -= 1;
    k -= 1;
    f.push({ line: takeA ? 3 : 5, say: `Put ${big} in box ${at}.`, views: view(at) });
  }
  f.push({ line: 1, say: 'nums2 is used up. The numbers left in nums1 are already in place: [1, 2, 2, 3, 5, 6].', views: view(-1) });
  return f;
}

const MIDDLE_CODE = ['slow = fast = head', 'while fast and fast.next:', '    slow = slow.next', '    fast = fast.next.next', 'return slow'];
function simulateMiddle(values) {
  const f = [];
  let slow = 0;
  let fast = 0;
  const view = () => [{ type: 'list', label: 'linked list', values, pointers: { slow, ...(fast < values.length ? { fast } : {}) }, marks: { [slow]: 'current' } }];
  f.push({ line: 0, say: 'slow and fast both start at the first clue (the head).', views: view() });
  let first = true;
  while (fast < values.length && fast + 1 < values.length) {
    const target = fast + 2 < values.length ? `the node with ${values[fast + 2]}` : 'past the end (null)';
    const step = { line: 1, say: 'fast can still jump two clues ahead, so we keep going.', views: view() };
    if (first) {
      first = false;
      step.ask = { q: 'slow moves 1 clue, fast moves 2 clues. Where will fast land?', options: opts(target, `the node with ${values[fast + 1]}`, 'back at the head'), answer: target, why: 'fast skips over one clue and lands on the one after it.' };
    }
    f.push(step);
    slow += 1;
    fast += 2;
    f.push({ line: 3, say: `slow is on ${values[slow]}, fast is ${fast < values.length ? `on ${values[fast]}` : 'past the end'}.`, views: view() });
  }
  f.push({ line: 4, say: `fast can't jump any further, so slow is in the middle: ${values[slow]}. fast walked twice as far, so slow walked half way.`, views: view() });
  return f;
}

// ---------- new dry runs for the concept-first lesson ----------

const VARS_CODE = ['coins = 5', 'coins = coins + 3', 'price = 4', 'coins = coins - price', 'is_rich = coins == 4'];
function simulateVariables() {
  const f = [];
  f.push({ line: 0, say: 'Make a box called coins and put 5 in it.', views: [vars({ coins: 5 })] });
  f.push({
    line: 1,
    say: 'Read the right side first: coins + 3. coins is 5 right now.',
    views: [vars({ coins: 5 })],
    ask: { q: 'coins is 5. After `coins = coins + 3`, what is inside coins?', options: opts(8, 5, 3, 'coins + 3'), answer: '8', why: 'The right side is worked out first (5 + 3 = 8), then 8 is put back into the box. The old 5 is gone.', hint: 'Work out the right side using the current value, then store the result.' },
  });
  f.push({ line: 1, say: 'coins + 3 = 8, so coins now holds 8. The old 5 is thrown away.', views: [vars({ coins: 8 })] });
  f.push({ line: 2, say: 'A second box, price, holds 4.', views: [vars({ coins: 8, price: 4 })] });
  f.push({ line: 3, say: 'coins - price = 8 - 4 = 4, stored back into coins.', views: [vars({ coins: 4, price: 4 })] });
  f.push({ line: 4, say: '`==` does not store anything. It ASKS "are these equal?" and gives True or False. coins is 4, so is_rich = True.', views: [vars({ coins: 4, price: 4, is_rich: 'True' })] });
  return f;
}

const INDEX_CODE = ['nums = [7, 3, 9, 4]', 'print(nums[i])'];
function simulateIndex(i) {
  const nums = [7, 3, 9, 4];
  const f = [{ line: 0, say: 'nums has 4 boxes, so the indexes are 0, 1, 2 and 3. The last index is 4 - 1 = 3.', views: [arr(nums, { label: 'nums' }), vars({ 'len(nums)': 4 })] }];
  if (i >= 0 && i < nums.length) {
    f.push({ line: 1, say: `Box ${i} exists. It holds ${nums[i]}, so the program prints ${nums[i]}.`, views: [arr(nums, { label: 'nums', marks: { [i]: 'current' }, pointers: { i } }), { type: 'text', text: `Output: ${nums[i]}` }] });
  } else {
    f.push({ line: 1, say: `There is no box ${i}. The program crashes with an error. In Java and C++ this is the same mistake (ArrayIndexOutOfBounds / undefined behaviour).`, views: [arr(nums, { label: 'nums' }), { type: 'text', text: 'IndexError: list index out of range' }] });
  }
  return f;
}

const RANGE_CODE = ['for i in range(start, end):', '    print(i)'];
function simulateRange({ start, end }) {
  const seen = [];
  const f = [{ line: 0, say: `range(${start}, ${end}) starts at ${start} and stops BEFORE ${end}. ${end} itself is never produced.`, views: [vars({ start, end }), arr(seen, { label: 'values of i so far', showIndex: false })] }];
  let asked = false;
  for (let i = start; i < end; i += 1) {
    seen.push(i);
    const step = { line: 1, say: `i = ${i}. Print it.`, views: [vars({ i }), arr(seen, { label: 'values of i so far', marks: { [seen.length - 1]: 'new' }, showIndex: false })] };
    if (i === end - 1 && !asked && end - start > 1) {
      asked = true;
      f.push({
        line: 0,
        say: `i was ${i - 1}. The loop asks for the next value.`,
        views: [vars({ i: i - 1 }), arr(seen.slice(0, -1), { label: 'values of i so far', showIndex: false })],
        ask: { q: `range(${start}, ${end}): after i = ${i - 1}, does the loop run again?`, options: opts(`yes, with i = ${i}`, `yes, with i = ${end}`, 'no, it stops'), answer: `yes, with i = ${i}`, why: `${i} is still smaller than ${end}, so it runs. After that, ${end} would be next, and range never produces ${end}.` },
      });
    }
    f.push(step);
  }
  f.push({ line: 0, say: `Next would be ${end}, but range stops before ${end}. The loop ran ${Math.max(0, end - start)} times.`, views: [vars({ times: Math.max(0, end - start) }), arr(seen, { label: 'all values of i', showIndex: false })] });
  return f;
}
function parseRange(text) {
  const parts = text.split(/[\s,]+/).filter(Boolean).map(Number);
  if (parts.length !== 2 || parts.some((x) => !Number.isInteger(x) || x < 0 || x > 12)) return { ok: false, error: 'Two whole numbers from 0 to 12, like: 2 6' };
  return { ok: true, value: { start: parts[0], end: parts[1] } };
}

const EVENS_CODE = ['evens = 0', 'for x in nums:', '    if x % 2 == 0:', '        evens = evens + 1', 'return evens'];
function simulateEvens(nums) {
  const f = [{ line: 0, say: 'evens counts how many even numbers we have seen. It starts at 0.', views: [arr(nums, { label: 'nums' }), vars({ evens: 0 })] }];
  let evens = 0;
  let askedOdd = false;
  nums.forEach((x, i) => {
    const even = x % 2 === 0;
    const marks = Object.fromEntries(nums.map((_, k) => [k, k < i ? 'done' : k === i ? 'current' : undefined]));
    const step = { line: 2, say: `x = ${x}. ${x} % 2 is ${((x % 2) + 2) % 2}, so ${x} is ${even ? 'even' : 'odd'}.`, views: [arr(nums, { label: 'nums', marks, pointers: { x: i } }), vars({ x, [`${x} % 2`]: ((x % 2) + 2) % 2, evens })] };
    if (!even && !askedOdd) {
      askedOdd = true;
      step.say = `x = ${x}. Is it even?`;
      step.ask = { q: `${x} % 2 leaves a remainder of 1. Does the if block run?`, options: opts('no, skip it', 'yes, add 1 to evens'), answer: 'no, skip it', why: `x % 2 == 0 is False for ${x}, so the indented line is skipped and evens stays ${evens}.` };
    }
    f.push(step);
    if (even) {
      evens += 1;
      f.push({ line: 3, say: `Even, so evens goes up to ${evens}.`, views: [arr(nums, { label: 'nums', marks: { ...marks, [i]: 'new' }, pointers: { x: i } }), vars({ evens })] });
    }
  });
  f.push({ line: 4, say: `Done: ${evens} even number${evens === 1 ? '' : 's'}.`, views: [arr(nums, { label: 'nums', marks: Object.fromEntries(nums.map((_, k) => [k, 'done'])) }), vars({ evens })] });
  return f;
}

const ROWS_CODE = ['for r in range(len(grid)):', '    row_total = 0', '    for c in range(len(grid[r])):', '        row_total += grid[r][c]', '    print(row_total)'];
function simulateRows() {
  const grid = [[1, 5], [7, 3], [3, 5]];
  const notes = [null, null, null];
  const f = [{ line: 0, say: 'The OUTER loop picks a row (r). For each row, the INNER loop walks its columns (c).', views: [{ type: 'grid', label: 'grid', rows: grid, rowNotes: notes.slice() }] }];
  grid.forEach((row, r) => {
    let total = 0;
    f.push({ line: 1, say: `Row ${r}: start a fresh row_total = 0.`, views: [{ type: 'grid', label: 'grid', rows: grid, rowNotes: notes.slice(), marks: Object.fromEntries(row.map((_, c) => [`${r},${c}`, 'current'])) }, vars({ r, row_total: 0 })] });
    row.forEach((v, c) => {
      if (r === 1 && c === 1) {
        f.push({
          line: 3,
          say: `r = 1, c = 1. Which cell is grid[1][1]?`,
          views: [{ type: 'grid', label: 'grid', rows: grid, rowNotes: notes.slice(), marks: { [`${r},${c}`]: 'current' } }, vars({ r, c, row_total: total })],
          ask: { q: 'grid[1][1] means row 1, column 1. What number is there?', options: opts(3, 7, 5, 1), answer: '3', why: 'Row 1 is [7, 3] (rows count from 0). Column 1 of that row is 3.', hint: 'First pick the row (counting from 0), then the column inside it.' },
        });
      }
      total += v;
      f.push({ line: 3, say: `grid[${r}][${c}] is ${v}. row_total = ${total}.`, views: [{ type: 'grid', label: 'grid', rows: grid, rowNotes: notes.slice(), marks: { [`${r},${c}`]: 'new' } }, vars({ r, c, row_total: total })] });
    });
    notes[r] = `= ${total}`;
    f.push({ line: 4, say: `Row ${r} is finished: its total is ${total}. Back to the outer loop for the next row.`, views: [{ type: 'grid', label: 'grid', rows: grid, rowNotes: notes.slice() }, vars({ r, row_total: total })] });
  });
  f.push({ line: 0, say: 'All rows done. The inner loop ran 2 times for EACH of the 3 rows: 6 cells in total.', views: [{ type: 'grid', label: 'grid', rows: grid, rowNotes: notes.slice() }] });
  return f;
}

const WALK_CODE = ['cur = head', 'while cur is not None:', '    print(cur.val)', '    cur = cur.next'];
function simulateWalk(values) {
  const f = [{ line: 0, say: 'cur is our finger. It starts on the head (the first node).', views: [{ type: 'list', label: 'linked list', values, pointers: { cur: 0 } }] }];
  const printed = [];
  values.forEach((v, i) => {
    printed.push(v);
    f.push({ line: 2, say: `cur is on ${v}. Print it.`, views: [{ type: 'list', label: 'linked list', values, pointers: { cur: i }, marks: { [i]: 'current' } }, { type: 'text', text: `Printed: ${printed.join(' ')}` }] });
    if (i === values.length - 1) {
      f.push({
        line: 3,
        say: `cur is on the last node (${v}). Its next arrow points to nothing.`,
        views: [{ type: 'list', label: 'linked list', values, pointers: { cur: i }, marks: { [i]: 'current' } }],
        ask: { q: 'After cur = cur.next on the last node, what is cur?', options: opts('None (nothing)', 'the head again', 'the last node again'), answer: 'None (nothing)', why: 'The last node\'s next is None, so cur becomes None and `while cur is not None` stops the loop.' },
      });
    }
  });
  f.push({ line: 1, say: 'cur is None, so the loop stops. We visited every node exactly once, in order.', views: [{ type: 'list', label: 'linked list', values, pointers: {} }, { type: 'text', text: `Printed: ${printed.join(' ')}` }] });
  return f;
}

const FUNC_CODE = ['def add_tax(price):', '    tax = price // 10', '    return price + tax', '', 'bill = add_tax(p)', 'print(bill)'];
function simulateFunction(p) {
  const tax = Math.floor(p / 10);
  return [
    { line: 4, say: `The program reaches add_tax(${p}). It pauses here and jumps INTO the function, carrying ${p} with it.`, views: [vars({ bill: '(waiting)' })] },
    { line: 0, say: `Inside the function, the parameter price receives ${p}. It is a new box that only exists while the function runs.`, views: [vars({ price: p }), { type: 'text', text: 'inside add_tax' }] },
    { line: 1, say: `tax = ${p} // 10 = ${tax} (whole-number division).`, views: [vars({ price: p, tax }), { type: 'text', text: 'inside add_tax' }] },
    {
      line: 2,
      say: `price + tax = ${p} + ${tax}.`,
      views: [vars({ price: p, tax }), { type: 'text', text: 'inside add_tax' }],
      ask: { q: `return sends a value back to the line that called the function. What value goes back?`, options: opts(p + tax, p, tax, 'nothing'), answer: String(p + tax), why: `return price + tax works out ${p} + ${tax} = ${p + tax} and hands it back. The function is finished at that moment.` },
    },
    { line: 4, say: `Back where we left off: add_tax(${p}) is replaced by the returned ${p + tax}, so bill = ${p + tax}. The boxes price and tax are gone.`, views: [vars({ bill: p + tax })] },
    { line: 5, say: `Print it.`, views: [vars({ bill: p + tax }), { type: 'text', text: `Output: ${p + tax}` }] },
  ];
}

// ---------- syntax boxes: the same idea in each language ----------

const SYN_VARIABLES = {
  type: 'syntax',
  title: 'Variables in your language',
  body: 'Python works out the type of a box by itself. Java and C++ make you say the **type** when you create the box, and the box can then only hold that kind of value.',
  code: {
    py: ['coins = 5           # whole number', 'price = 2.5         # decimal number', 'name = "Riya"       # text (a string)', 'is_open = True      # True or False', 'coins = coins + 3', 'print(coins)        # shows 8'],
    java: ['int coins = 5;', 'double price = 2.5;', 'String name = "Riya";', 'boolean isOpen = true;', 'coins = coins + 3;', 'System.out.println(coins);   // shows 8'],
    cpp: ['int coins = 5;', 'double price = 2.5;', 'string name = "Riya";', 'bool isOpen = true;', 'coins = coins + 3;', 'cout << coins << endl;       // shows 8'],
    js: ['let coins = 5;', 'let price = 2.5;', 'let name = "Riya";', 'let isOpen = true;', 'coins = coins + 3;', 'console.log(coins);          // shows 8'],
  },
  notes: {
    py: { 0: 'No type and no `;`. The box is created the first time you assign to it.', 3: '`True` and `False` start with a capital letter in Python.', 5: '`#` starts a comment: notes for humans, ignored by the computer.' },
    java: { 0: '`int` = whole numbers, up to about 2.1 billion. Bigger answers need `long`.', 1: '`double` = numbers with a decimal point.', 2: '`String` with a capital S. Text goes in double quotes.', 4: 'Every statement ends with `;`. Forgetting it is a compile error.', 5: '`//` starts a comment.' },
    cpp: { 0: '`int` = whole numbers, up to about 2.1 billion. Bigger answers need `long long`.', 2: '`string` (small s) needs `#include <string>`; the judge already includes everything.', 4: 'Every statement ends with `;`.', 5: '`cout << x` prints x; `endl` moves to a new line.' },
    js: { 0: '`let` creates a box you can change later. `const` creates one you cannot reassign.', 3: '`true` and `false` are lowercase.', 4: 'The `;` at the end is optional in JavaScript, but writing it is a good habit.' },
  },
};

const SYN_ARRAYS = {
  type: 'syntax',
  title: 'Arrays in your language',
  code: {
    py: ['nums = [7, 3, 9, 4]', 'zeros = [0] * 5          # [0, 0, 0, 0, 0]', 'first = nums[0]', 'nums[1] = 8', 'n = len(nums)', 'nums.append(6)           # add a box at the end'],
    java: ['int[] nums = {7, 3, 9, 4};', 'int[] zeros = new int[5];       // five boxes, all 0', 'int first = nums[0];', 'nums[1] = 8;', 'int n = nums.length;', 'List<Integer> list = new ArrayList<>();', 'list.add(6);                    // a list that can grow'],
    cpp: ['vector<int> nums = {7, 3, 9, 4};', 'vector<int> zeros(5, 0);        // five boxes, all 0', 'int first = nums[0];', 'nums[1] = 8;', 'int n = nums.size();', 'nums.push_back(6);              // add a box at the end'],
    js: ['let nums = [7, 3, 9, 4];', 'let zeros = new Array(5).fill(0);  // five boxes, all 0', 'let first = nums[0];', 'nums[1] = 8;', 'let n = nums.length;', 'nums.push(6);                      // add a box at the end'],
  },
  notes: {
    py: { 0: 'A Python list can grow and shrink, and can even mix types (avoid that).', 1: '`[0] * 5` repeats the list five times.', 5: '`append` adds one box at the end.' },
    java: { 0: '`int[]` means "an array of ints". Its size is fixed once it is made.', 1: '`new int[5]` makes 5 boxes, all starting at 0.', 4: '`.length` with no brackets for arrays (but `.length()` for a String and `.size()` for a List).', 5: 'Need an array that grows? Use an `ArrayList`. It holds `Integer` (the object version of int).' },
    cpp: { 0: '`vector<int>` is C++\'s growable array. Problems give you `vector<int>& nums`.', 1: '`zeros(5, 0)`: 5 boxes, each set to 0.', 4: '`.size()` gives the length.', 5: '`push_back` adds one box at the end.' },
    js: { 0: 'JavaScript arrays can grow and shrink freely.', 1: '`new Array(5)` makes 5 empty slots; `.fill(0)` puts 0 in each.', 4: '`.length` with no brackets.', 5: '`push` adds one box at the end.' },
  },
};

const SYN_FOR = {
  type: 'syntax',
  title: 'For loops in your language',
  body: 'In Java, C++ and JavaScript the loop is written `for (start; condition; step)`. The condition uses **`<`**, not `<=`: that is the same "stop before the end" rule as `range`.',
  code: {
    py: ['for i in range(len(nums)):      # i = 0, 1, ..., n-1', '    print(nums[i])', '', 'for x in nums:                  # each value, no index', '    print(x)'],
    java: ['for (int i = 0; i < nums.length; i++) {', '    System.out.println(nums[i]);', '}', '', 'for (int x : nums) {             // each value, no index', '    System.out.println(x);', '}'],
    cpp: ['for (int i = 0; i < nums.size(); i++) {', '    cout << nums[i] << endl;', '}', '', 'for (int x : nums) {             // each value, no index', '    cout << x << endl;', '}'],
    js: ['for (let i = 0; i < nums.length; i++) {', '    console.log(nums[i]);', '}', '', 'for (const x of nums) {          // each value, no index', '    console.log(x);', '}'],
  },
  notes: {
    py: { 0: 'The `:` and the indentation (4 spaces) decide what is inside the loop.', 3: 'Use this form when you need the values but not their positions.' },
    java: { 0: 'Three parts: `int i = 0` runs once at the start; `i < nums.length` is checked before every round; `i++` (add 1) runs after every round.', 2: 'The `{ }` braces mark what is inside the loop. Indentation is only for humans.', 4: 'The "for-each" loop: x takes each value in turn.' },
    cpp: { 0: 'Three parts: start, condition checked before every round, and `i++` after every round.', 2: 'The `{ }` braces mark the loop body.', 4: 'The range-based loop: x takes each value in turn.' },
    js: { 0: 'Use `let` for the counter (not `const`, because it changes).', 4: 'Use `of` for values. `for (const i in nums)` gives the indexes as text: a common trap.' },
  },
};

const SYN_CONDITIONS = {
  type: 'syntax',
  title: 'Conditions in your language',
  code: {
    py: ['if marks >= 90:', '    grade = "A"', 'elif marks >= 60:', '    grade = "B"', 'else:', '    grade = "C"', '', 'if x % 2 == 0 and x > 10:   # both must be true', '    print("big even")', 'if x < 0 or x > 100:        # at least one true', '    print("out of range")', '', 'q = 14 // 3    # 4  whole-number division', 'r = 14 % 3     # 2  remainder'],
    java: ['if (marks >= 90) {', '    grade = "A";', '} else if (marks >= 60) {', '    grade = "B";', '} else {', '    grade = "C";', '}', '', 'if (x % 2 == 0 && x > 10) {    // both must be true', '    System.out.println("big even");', '}', 'if (x < 0 || x > 100) { ... }  // at least one true', '', 'int q = 14 / 3;   // 4  (int / int drops the decimals)', 'int r = 14 % 3;   // 2'],
    cpp: ['if (marks >= 90) {', '    grade = "A";', '} else if (marks >= 60) {', '    grade = "B";', '} else {', '    grade = "C";', '}', '', 'if (x % 2 == 0 && x > 10) {    // both must be true', '    cout << "big even" << endl;', '}', 'if (x < 0 || x > 100) { ... }  // at least one true', '', 'int q = 14 / 3;   // 4  (int / int drops the decimals)', 'int r = 14 % 3;   // 2'],
    js: ['if (marks >= 90) {', '    grade = "A";', '} else if (marks >= 60) {', '    grade = "B";', '} else {', '    grade = "C";', '}', '', 'if (x % 2 === 0 && x > 10) {   // both must be true', '    console.log("big even");', '}', 'if (x < 0 || x > 100) { ... }  // at least one true', '', 'let q = Math.floor(14 / 3);    // 4  (14 / 3 alone is 4.666...)', 'let r = 14 % 3;                // 2'],
  },
  notes: {
    py: { 2: '`elif` is Python\'s short way of writing "else if".', 7: 'Python uses the words `and`, `or`, `not`.', 12: '`//` divides and drops the decimals. A single `/` would give 4.666...' },
    java: { 0: 'The condition goes inside `( )`, the code inside `{ }`.', 8: '`&&` means and, `||` means or, `!` means not.', 13: 'Dividing two ints gives an int: the decimals are cut off.' },
    cpp: { 0: 'The condition goes inside `( )`, the code inside `{ }`.', 8: '`&&` means and, `||` means or, `!` means not.', 13: 'Dividing two ints gives an int: the decimals are cut off.' },
    js: { 8: 'Use `===` to compare in JavaScript. `==` does surprising conversions (`"5" == 5` is true).', 13: 'JavaScript has only one number type, so `/` keeps the decimals. Use `Math.floor` for whole-number division.' },
  },
};

const SYN_WHILE = {
  type: 'syntax',
  title: 'While loops in your language',
  code: {
    py: ['steps = 0', 'while num > 0:', '    if num % 2 == 0:', '        num //= 2       # halve', '    else:', '        num -= 1        # subtract 1', '    steps += 1'],
    java: ['int steps = 0;', 'while (num > 0) {', '    if (num % 2 == 0) {', '        num /= 2;        // halve (int division)', '    } else {', '        num--;           // subtract 1', '    }', '    steps++;', '}'],
    cpp: ['int steps = 0;', 'while (num > 0) {', '    if (num % 2 == 0) {', '        num /= 2;        // halve (int division)', '    } else {', '        num--;           // subtract 1', '    }', '    steps++;', '}'],
    js: ['let steps = 0;', 'while (num > 0) {', '    if (num % 2 === 0) {', '        num = num / 2;   // exact, because num is even', '    } else {', '        num--;           // subtract 1', '    }', '    steps++;', '}'],
  },
  notes: {
    py: { 3: '`num //= 2` is short for `num = num // 2`. Python has no `++`; write `+= 1`.' },
    java: { 3: '`num /= 2` is short for `num = num / 2`.', 5: '`num--` subtracts 1; `steps++` adds 1.' },
    cpp: { 3: '`num /= 2` is short for `num = num / 2`.', 5: '`num--` subtracts 1; `steps++` adds 1.' },
    js: { 3: 'Careful: for an odd number, `/ 2` would give a decimal in JavaScript.', 5: '`num--` subtracts 1; `steps++` adds 1.' },
  },
};

const SYN_GRIDS = {
  type: 'syntax',
  title: '2D arrays in your language',
  code: {
    py: ['grid = [[1, 5], [7, 3], [3, 5]]', 'rows = len(grid)', 'cols = len(grid[0])', 'for r in range(rows):', '    for c in range(cols):', '        print(grid[r][c])', '', 'blank = [[0] * cols for _ in range(rows)]'],
    java: ['int[][] grid = {{1, 5}, {7, 3}, {3, 5}};', 'int rows = grid.length;', 'int cols = grid[0].length;', 'for (int r = 0; r < rows; r++) {', '    for (int c = 0; c < cols; c++) {', '        System.out.println(grid[r][c]);', '    }', '}', 'int[][] blank = new int[rows][cols];'],
    cpp: ['vector<vector<int>> grid = {{1, 5}, {7, 3}, {3, 5}};', 'int rows = grid.size();', 'int cols = grid[0].size();', 'for (int r = 0; r < rows; r++) {', '    for (int c = 0; c < cols; c++) {', '        cout << grid[r][c] << endl;', '    }', '}', 'vector<vector<int>> blank(rows, vector<int>(cols, 0));'],
    js: ['const grid = [[1, 5], [7, 3], [3, 5]];', 'const rows = grid.length;', 'const cols = grid[0].length;', 'for (let r = 0; r < rows; r++) {', '    for (let c = 0; c < cols; c++) {', '        console.log(grid[r][c]);', '    }', '}', 'const blank = Array.from({ length: rows }, () => new Array(cols).fill(0));'],
  },
  notes: {
    py: { 2: 'Columns = the length of any one row, here row 0.', 7: 'Do NOT write `[[0] * cols] * rows`: that makes every row the SAME list, so changing one row changes all of them.' },
    java: { 0: '`int[][]` = an array of int arrays.', 2: 'Columns = the length of row 0.', 8: 'A rows × cols table, all 0.' },
    cpp: { 0: 'A vector of vectors. Problems give you `vector<vector<int>>& grid`.', 8: '`rows` copies of a row of `cols` zeros.' },
    js: { 8: 'Do NOT use `new Array(rows).fill(new Array(cols).fill(0))`: every row would be the SAME array.' },
  },
};

const SYN_FUNCTION = {
  type: 'syntax',
  title: 'Writing a function in your language',
  body: 'Java and C++ write the **return type** before the function name and a type before every parameter. `void` means "returns nothing".',
  code: {
    py: ['def add_tax(price):', '    tax = price // 10', '    return price + tax', '', 'bill = add_tax(200)    # 220'],
    java: ['static int addTax(int price) {', '    int tax = price / 10;', '    return price + tax;', '}', '', 'int bill = addTax(200);    // 220'],
    cpp: ['int addTax(int price) {', '    int tax = price / 10;', '    return price + tax;', '}', '', 'int bill = addTax(200);    // 220'],
    js: ['function addTax(price) {', '    const tax = Math.floor(price / 10);', '    return price + tax;', '}', '', 'const bill = addTax(200);  // 220'],
  },
  notes: {
    py: { 0: '`def` starts a function; the parameters go in `( )`, then `:`.', 2: '`return` hands the value back and ends the function.' },
    java: { 0: '`int` before the name = it returns an int. `int price` = the parameter is an int. (`static` lets you call it without an object; in problems you will not need it.)', 2: '`return` hands the value back and ends the function.' },
    cpp: { 0: '`int` before the name = it returns an int; `int price` = the parameter is an int.', 2: '`return` hands the value back and ends the function.' },
    js: { 0: '`function` starts a function. No types are written.', 1: 'Math.floor keeps it a whole number, like `//` in Python.' },
  },
};

const SYN_SOLUTION = {
  type: 'syntax',
  title: 'The shape of every answer',
  body: 'This is exactly what you see in the editor for Running Sum. The judge creates the class and calls the function; you write the body and **return** the answer.',
  code: {
    py: ['class Solution:', '    def runningSum(self, nums: List[int]) -> List[int]:', '        out = []', '        total = 0', '        for x in nums:', '            total += x', '            out.append(total)', '        return out'],
    java: ['class Solution {', '    public int[] runningSum(int[] nums) {', '        int[] out = new int[nums.length];', '        int total = 0;', '        for (int i = 0; i < nums.length; i++) {', '            total += nums[i];', '            out[i] = total;', '        }', '        return out;', '    }', '}'],
    cpp: ['class Solution {', 'public:', '    vector<int> runningSum(vector<int>& nums) {', '        vector<int> out;', '        int total = 0;', '        for (int x : nums) {', '            total += x;', '            out.push_back(total);', '        }', '        return out;', '    }', '};'],
    js: ['/**', ' * @param {number[]} nums', ' * @return {number[]}', ' */', 'var runningSum = function(nums) {', '    const out = [];', '    let total = 0;', '    for (const x of nums) {', '        total += x;', '        out.push(total);', '    }', '    return out;', '};'],
  },
  notes: {
    py: { 1: '`nums: List[int]` and `-> List[int]` are type hints: "nums is a list of ints, and a list of ints comes back". They are only labels.', 7: 'Return the answer. Printing it would not count.' },
    java: { 1: '`public int[]` = this function returns an int array. The judge calls it with the test input.', 2: 'Java arrays have a fixed size, so make `out` the right size first.', 8: 'Return the answer. Printing it would not count.' },
    cpp: { 1: '`public:` lets the judge call the function.', 2: '`vector<int>&` = the same vector, not a copy (the `&`).', 9: 'Return the answer. Printing it would not count.', 11: 'A class in C++ ends with `};` (note the semicolon).' },
    js: { 0: 'The comment block tells you the types: an array of numbers comes in and goes out.', 4: 'The function is stored in a variable named after the problem.', 11: 'Return the answer. Printing it would not count.' },
  },
};

const SYN_LISTNODE = {
  type: 'syntax',
  title: 'Linked lists in your language',
  body: 'The judge already defines `ListNode` for you; you only use it. This is what it looks like and how you walk a list in each language.',
  code: {
    py: ['class ListNode:', '    def __init__(self, val=0, next=None):', '        self.val = val', '        self.next = next', '', 'cur = head', 'while cur is not None:', '    print(cur.val)', '    cur = cur.next'],
    java: ['class ListNode {', '    int val;', '    ListNode next;', '    ListNode(int val) { this.val = val; }', '}', '', 'ListNode cur = head;', 'while (cur != null) {', '    System.out.println(cur.val);', '    cur = cur.next;', '}'],
    cpp: ['struct ListNode {', '    int val;', '    ListNode *next;', '    ListNode(int x) : val(x), next(nullptr) {}', '};', '', 'ListNode* cur = head;', 'while (cur != nullptr) {', '    cout << cur->val << endl;', '    cur = cur->next;', '}'],
    js: ['function ListNode(val, next) {', '    this.val = (val === undefined ? 0 : val);', '    this.next = (next === undefined ? null : next);', '}', '', 'let cur = head;', 'while (cur !== null) {', '    console.log(cur.val);', '    cur = cur.next;', '}'],
  },
  notes: {
    py: { 3: '`next` is None for the last node.', 6: '`is not None` is the usual way to check "there is a node here".' },
    java: { 2: 'A field of type ListNode: the arrow to the next node (or `null`).', 7: '`null` means "no node".' },
    cpp: { 2: '`ListNode *next` is a **pointer**: it stores where the next node is.', 7: '`nullptr` means "points nowhere".', 8: 'Use `->` (not `.`) to reach a field through a pointer.' },
    js: { 2: '`null` means "no node".', 6: 'Use `!==` to compare.' },
  },
};

// ---------- the lesson, day by day (same days and topics as the plan) ----------

const P = (title, blocks) => ({ title, blocks });

const VARIABLES = P('Variables: boxes with names', [
  {
    type: 'story',
    title: 'A variable is a labelled box',
    body: [
      'Imagine a cardboard box with a name written on it, say **coins**. You can put a number in it, look at what is inside, or throw the old number away and put a new one in.',
      'In code that box is a **variable**. `coins = 5` means: take the box called coins and put 5 inside. If the box did not exist yet, it is created.',
      'A box holds **one** value at a time. Putting a new value in replaces the old one. It does not add to it.',
    ],
    views: [vars({ coins: 5, price: 4, name: '"Riya"' })],
    caption: 'Three boxes: two hold numbers, one holds text (a string, written in quotes).',
    note: 'variable = named box',
  },
  {
    type: 'explain',
    title: '`=` means "put into", not "is equal to"',
    body: [
      'In maths, `x = x + 1` is impossible. In code it is completely normal, because `=` is an **instruction**, not a statement of fact.',
      'The computer always works out the **right side first** using the current values, then puts the result into the box on the **left**.',
      'So `coins = coins + 3` means: look in coins (5), add 3 (8), put 8 back into coins.',
    ],
    code: ['coins = 5          # coins holds 5', 'coins = coins + 3  # right side: 5 + 3 = 8, store 8', 'coins += 3         # short way to write the same thing'],
  },
  SYN_VARIABLES,
  {
    type: 'dryrun',
    title: 'Dry run: watch the boxes change',
    intro: 'Press **Next** to run one line at a time and watch every box. This is called a **dry run**: running code in your head (or on paper) to see exactly what it does.',
    code: VARS_CODE,
    simulate: simulateVariables,
    input: null,
  },
  {
    type: 'mistake',
    title: 'Mixing up `=` and `==`',
    body: [
      '`=` **stores** a value. `==` **asks a question**: "are these two equal?" and answers True or False.',
      'Inside an `if`, you almost always want `==`. Writing `=` there is a classic beginner bug (Python refuses to run it; in C++ it silently does the wrong thing).',
    ],
    wrong: {
      py: ['if coins = 4:        # tries to STORE 4: error', '    print("rich")'],
      java: ['if (coins = 4) {     // tries to STORE 4: error', '    System.out.println("rich");', '}'],
      cpp: ['if (coins = 4) {     // STORES 4, always true: silent bug', '    cout << "rich";', '}'],
      js: ['if (coins = 4) {     // STORES 4, always true: silent bug', '    console.log("rich");', '}'],
    },
    right: {
      py: ['if coins == 4:       # ASKS: is coins equal to 4?', '    print("rich")'],
      java: ['if (coins == 4) {', '    System.out.println("rich");', '}'],
      cpp: ['if (coins == 4) {', '    cout << "rich";', '}'],
      js: ['if (coins === 4) {   // === in JavaScript', '    console.log("rich");', '}'],
    },
  },
  {
    type: 'quiz',
    title: 'Quick check',
    code: ['a = 3', 'b = a', 'a = 10'],
    ask: { q: 'After these three lines, what is inside b?', options: opts(3, 10, 13, 'a'), answer: '3', why: '`b = a` copies the value 3 into b at that moment. Changing a afterwards does not reach back into b.', hint: 'Go line by line and write down both boxes after each line.' },
  },
]);

const ARRAYS = P('Arrays from zero', [
  {
    type: 'story',
    title: 'An array is a row of lockers',
    body: [
      'One variable holds one value. But what if you need the marks of 40 students? Making 40 variables would be painful.',
      'An **array** (called a **list** in Python) is a row of lockers, all under one name. Each locker holds one value, and each has a number painted on it: its **index**.',
      'Computers count from **0**. The first locker is locker 0, the second is locker 1, and so on.',
    ],
    views: [arr([7, 3, 9, 4], { label: 'nums = [7, 3, 9, 4]' })],
    caption: 'The small numbers above the boxes are the indexes.',
    note: 'index = locker number',
  },
  {
    type: 'explain',
    title: 'Reading, writing and length',
    body: [
      '**Read** a locker with `nums[i]`: `nums[0]` is 7, `nums[2]` is 9.',
      '**Write** into a locker with `nums[i] = value`: after `nums[1] = 8`, the array is [7, 8, 9, 4].',
      '**Length** is how many lockers there are: `len(nums)` is 4 in Python (`nums.length` in Java and JavaScript, `nums.size()` in C++).',
      'Because counting starts at 0, the **last index is always length - 1**. For 4 lockers that is 3.',
    ],
    code: ['nums = [7, 3, 9, 4]', 'print(nums[0])      # 7', 'nums[1] = 8         # nums is now [7, 8, 9, 4]', 'print(len(nums))    # 4', 'print(nums[len(nums) - 1])  # 4, the last one'],
    views: [arr([7, 8, 9, 4], { label: 'after nums[1] = 8', marks: { 1: 'new' } })],
  },
  SYN_ARRAYS,
  {
    type: 'dryrun',
    title: 'Try it: open any locker',
    intro: 'Type an index and press **Run it**. Try 0, then 3, then 4. What happens at 4?',
    code: INDEX_CODE,
    simulate: simulateIndex,
    input: 2,
    inputLabel: 'Which index do you want to read? (0 to 9)',
    parseInput: (t) => {
      const n = Number(t.trim());
      return Number.isInteger(n) && n >= 0 && n <= 9 ? { ok: true, value: n } : { ok: false, error: 'A whole number from 0 to 9.' };
    },
    formatInput: String,
  },
  {
    type: 'mistake',
    title: 'Index out of range',
    body: [
      'The most common array error in every language: asking for a locker that does not exist.',
      'With 4 boxes, valid indexes are 0, 1, 2, 3. Asking for `nums[4]` crashes, because counting started at 0, so there is no fifth box.',
      'Whenever you write `nums[something]`, ask yourself: can `something` ever be equal to `len(nums)`? If yes, it will crash.',
    ],
    wrong: ['last = nums[len(nums)]       # index 4: crash'],
    right: ['last = nums[len(nums) - 1]   # index 3: the last box'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    views: [arr([5, 8, 1, 6, 2], { label: 'scores' })],
    ask: { q: 'scores has 5 items. What is the biggest index you can use?', options: opts(4, 5, 6, 0), answer: '4', why: 'Indexes go 0, 1, 2, 3, 4. The last one is length - 1 = 5 - 1 = 4.' },
  },
]);

const FOR_LOOPS = P('For loops: walking along the array', [
  {
    type: 'story',
    title: 'A loop walks down the corridor',
    body: [
      'Your teacher asks you to put a sticker on every locker. You do not think about each one separately: you walk along the row and repeat the same action at each locker. That is a **loop**.',
      'A **for loop** repeats once for every value in a sequence. Almost every array problem is "walk along the boxes and do something at each one".',
    ],
    code: ['for i in range(len(nums)):', '    print(nums[i])'],
    views: [arr([7, 3, 9, 4], { label: 'nums', marks: { 0: 'current' }, pointers: { i: 0 } })],
    caption: 'i is where you are standing. Each round of the loop, i moves one box to the right.',
  },
  {
    type: 'dryrun',
    title: 'What does range really give you?',
    intro: '`range(start, end)` produces numbers from start up to **but not including** end. This single rule causes most loop bugs, so play with it: try `0 4`, then `1 4`, then `3 3`.',
    code: RANGE_CODE,
    simulate: simulateRange,
    input: { start: 0, end: 4 },
    inputLabel: 'start and end (like: 0 4)',
    parseInput: parseRange,
    formatInput: (v) => `${v.start} ${v.end}`,
  },
  SYN_FOR,
  {
    type: 'dryrun',
    title: 'Dry run: adding up every locker',
    intro: 'A **running total**: start at 0 and add each box as you walk. Watch `total` grow, and predict the next value when it pauses. Then try your own numbers.',
    code: SUM_CODE,
    simulate: simulateSum,
    input: [7, 3, 9, 4],
    inputLabel: 'Try your own numbers (up to 8, separated by spaces)',
    parseInput: (t) => parseList(t),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'Off-by-one',
    body: [
      '**Off-by-one:** looping one time too many (crash) or one too few (missed the last box). Using `<=` instead of `<` is the usual cause.',
      '**How to dry run on paper:** make a small table with one column per variable and one row per round, and fill it in. It catches this bug every time.',
    ],
    wrong: ['for (int i = 0; i <= n; i++)   // runs with i = n: crash'],
    right: ['for (int i = 0; i < n; i++)    // i = 0 .. n-1'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    code: ['count = 0', 'for i in range(2, 7):', '    count = count + 1'],
    ask: { q: 'What is count at the end?', options: opts(5, 6, 7, 4), answer: '5', why: 'range(2, 7) gives 2, 3, 4, 5, 6: five values. The number of rounds is end - start = 7 - 2 = 5.', hint: 'List the values of i: start at 2 and stop before 7.' },
  },
]);

const BUILD_PATTERNS = P('Two patterns: running total and a new array', [
  {
    type: 'story',
    title: 'The running total (a piggy bank)',
    body: [
      'Every day you drop coins in a piggy bank and every evening you write down the total inside.',
      'You never recount from the start: tonight\'s total is yesterday\'s total plus today\'s coins. Keeping a value that you update as you walk is the **running total** pattern.',
    ],
    views: [arr([3, 1, 2, 10, 1], { label: 'coins each day' }), arr([3, 4, 6, 16, 17], { label: 'total each evening', marks: { 0: 'done', 1: 'done', 2: 'done', 3: 'done', 4: 'done' } })],
    note: 'today = yesterday + new',
  },
  {
    type: 'dryrun',
    title: 'Dry run: running sum',
    intro: '`out.append(x)` adds x as a new box at the end of the list `out`. Watch `out` grow box by box.',
    code: RUNNING_CODE,
    simulate: simulateRunning,
    input: [3, 1, 2, 10, 1],
    inputLabel: 'Try your own coins',
    parseInput: (t) => parseList(t, { min: 0, max: 99 }),
    formatInput: listText,
  },
  {
    type: 'dryrun',
    title: 'Building a new array',
    intro: 'Sometimes the answer is a brand-new array. Here we make one twice as long and copy every box into two places: box `i` and box `i + n`.',
    code: CONCAT_CODE,
    simulate: simulateConcat,
    input: [1, 2, 1],
    inputLabel: 'Try your own numbers',
    parseInput: (t) => parseList(t, { maxLen: 6 }),
    formatInput: listText,
  },
]);

const CONDITIONS = P('Conditions: making decisions', [
  {
    type: 'story',
    title: 'If it rains, take an umbrella',
    body: [
      'Every day you decide: **if** it is raining, take an umbrella, **else** take sunglasses. Code makes decisions the same way.',
      '`if condition:` runs its indented lines only when the condition is True. `elif` ("else if") checks another condition when the first was False. `else` runs when nothing above was True.',
      'Only **one** branch of an if / elif / else chain ever runs: the first one whose condition is True.',
    ],
    code: ['if marks >= 90:', '    grade = "A"', 'elif marks >= 60:', '    grade = "B"', 'else:', '    grade = "C"'],
    caption: 'marks = 75: the first check is False, the second is True, so grade = "B" and the rest is skipped.',
  },
  {
    type: 'explain',
    title: 'The % operator: sharing sweets',
    body: [
      'You have 14 sweets and share them equally between 3 friends. Each gets 4 (that is `14 // 3`), and **2 are left over**. That leftover is `14 % 3`.',
      '`%` (called modulo) gives the **remainder**. If the remainder is 0, the number divides exactly.',
      'So `x % 2 == 0` means "x is even", and `x % 3 == 0` means "x is divisible by 3". You will use these all the time.',
    ],
    code: ['14 // 3   # 4  (how many each friend gets)', '14 % 3    # 2  (left over)', '10 % 2    # 0  -> 10 is even', '7 % 2     # 1  -> 7 is odd'],
    note: '% = what is left over',
  },
  SYN_CONDITIONS,
  {
    type: 'dryrun',
    title: 'Dry run: counting the even numbers',
    intro: 'A loop and an `if` together: walk the array and count only the boxes that pass the test. Try your own numbers.',
    code: EVENS_CODE,
    simulate: simulateEvens,
    input: [4, 7, 10, 3, 8],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { min: 0, max: 99 }),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'The order of the checks matters',
    body: [
      'Since only the **first** True branch runs, a general check placed first can hide a more specific one below it.',
      'FizzBuzz is the classic: numbers divisible by 15 are also divisible by 3, so if you check 3 first, the FizzBuzz branch is never reached.',
      'Rule: put the **most specific** condition first.',
    ],
    wrong: ['if i % 3 == 0: print("Fizz")', 'elif i % 15 == 0: print("FizzBuzz")   # never reached'],
    right: ['if i % 15 == 0: print("FizzBuzz")', 'elif i % 3 == 0: print("Fizz")'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    code: ['x = 12', 'if x % 4 == 0:', '    print("A")', 'elif x % 6 == 0:', '    print("B")', 'else:', '    print("C")'],
    ask: { q: 'What does this print?', options: opts('A', 'B', 'A and B', 'C'), answer: 'A', why: '12 % 4 == 0 is True, so "A" is printed and the rest of the chain is skipped, even though 12 is also divisible by 6.' },
  },
]);

const WHILE_LOOPS = P('While loops: repeat until done', [
  {
    type: 'story',
    title: 'Keep eating until the plate is empty',
    body: [
      'You do not count how many bites a meal takes before you start. You just keep eating **while** there is food on the plate.',
      'A **while loop** works the same way: it repeats as long as its condition is True, and checks the condition again before every round. Use it when you do not know in advance how many rounds you need.',
    ],
    code: ['while food_left > 0:', '    take_a_bite()', '    food_left = food_left - 1'],
    note: 'check, then repeat',
  },
  {
    type: 'dryrun',
    title: 'Dry run: halve it or subtract 1',
    intro: 'While num is bigger than 0: halve it if it is even, otherwise subtract 1, and count the steps. This loop mixes everything from today: `while`, `if/else` and `%`.',
    code: STEPS_CODE,
    simulate: (n) => simulateSteps(n),
    input: 14,
    inputLabel: 'Starting number (0 to 500)',
    parseInput: (t) => {
      const n = Number(t.trim());
      return Number.isInteger(n) && n >= 0 && n <= 500 ? { ok: true, value: n } : { ok: false, error: 'A whole number from 0 to 500.' };
    },
    formatInput: String,
  },
  SYN_WHILE,
  {
    type: 'mistake',
    title: 'The endless loop',
    body: [
      'If nothing inside the loop ever makes the condition False, it runs forever and your submission gets **Time Limit Exceeded**.',
      'Before running a while loop, point at the line that moves it towards the end. If there is no such line, there is a bug.',
    ],
    wrong: ['while num > 0:', '    print(num)          # num never changes: forever'],
    right: ['while num > 0:', '    print(num)', '    num = num - 1       # gets closer to 0 every round'],
  },
]);

const GRIDS = P('Tables: 2D arrays', [
  {
    type: 'story',
    title: 'A table of lockers',
    body: [
      'A cinema hall has rows of seats; each seat is found by **row** and **seat number**. A 2D array is the same: an array whose items are themselves arrays (rows).',
      '`grid[r][c]` means: first pick row `r`, then column `c` inside that row. Both count from 0.',
      '`len(grid)` is the number of rows; `len(grid[r])` is the number of columns in row r.',
    ],
    views: [{ type: 'grid', label: 'grid (3 rows, 2 columns)', rows: [[1, 5], [7, 3], [3, 5]], marks: { '1,0': 'current' } }],
    caption: 'The highlighted cell is grid[1][0] = 7: row 1, column 0.',
    note: 'grid[row][column]',
  },
  SYN_GRIDS,
  {
    type: 'dryrun',
    title: 'Dry run: a loop inside a loop',
    intro: 'To visit every cell you need two loops: the **outer** loop picks a row, and for each row the **inner** loop walks its columns. The inner loop runs completely, every time the outer loop takes one step.',
    code: ROWS_CODE,
    simulate: simulateRows,
    input: null,
  },
  {
    type: 'quiz',
    title: 'Quick check',
    views: [{ type: 'grid', rows: [[2, 8, 7], [7, 1, 3], [1, 9, 5]] }],
    ask: { q: 'If each row is one customer and each column one bank, which customer has the most money in total?', options: opts('customer 0', 'customer 1', 'customer 2'), answer: 'customer 0', why: 'Row sums: 2 + 8 + 7 = 17, 7 + 1 + 3 = 11, 1 + 9 + 5 = 15. Customer 0 has 17.', hint: 'Add up each row first, then compare the three totals.' },
  },
]);

const FUNCTIONS = P('Functions: a machine with an input and an output', [
  {
    type: 'story',
    title: 'A juice machine',
    body: [
      'You put oranges in, press the button, and juice comes out. You do not need to know what happens inside; you only care about what goes **in** and what comes **out**.',
      'A **function** is a named machine made of code. What goes in are its **parameters**; what comes out is its **return value**. Once written, you can use it again and again by **calling** it.',
    ],
    code: ['def make_juice(fruits):   # fruits goes in', '    juice = fruits * 2', '    return juice          # juice comes out', '', 'glass = make_juice(3)     # glass = 6'],
    note: 'in -> machine -> out',
  },
  {
    type: 'explain',
    title: 'Every coding problem is a function',
    body: [
      'On Runlane (and LeetCode) you never write the whole program. You get a function with its parameters already written, like `def runningSum(self, nums)`, and you fill in the body.',
      'The judge **calls** your function with each test input and compares what you **return** with the expected answer. Printing does not count; only the returned value is checked.',
      '`self` in Python (and `class Solution` in Java/C++) is just the wrapper the problems come in; you can ignore it for now.',
    ],
    code: ['class Solution:', '    def runningSum(self, nums):', '        # nums is the input the judge gives you', '        ...', '        return out   # the judge checks this'],
  },
  SYN_FUNCTION,
  {
    type: 'dryrun',
    title: 'Dry run: jumping into a function and back',
    intro: 'Watch how the program **jumps into** the function, runs it with its own boxes, and **jumps back** with the returned value. Try your own price.',
    code: FUNC_CODE,
    simulate: simulateFunction,
    input: 200,
    inputLabel: 'Price (0 to 999)',
    parseInput: (t) => {
      const n = Number(t.trim());
      return Number.isInteger(n) && n >= 0 && n <= 999 ? { ok: true, value: n } : { ok: false, error: 'A whole number from 0 to 999.' };
    },
    formatInput: String,
  },
  SYN_SOLUTION,
  {
    type: 'mistake',
    title: 'print is not return',
    body: [
      '`print` shows a value on the screen. `return` hands it back to whoever called the function. The judge only looks at what you return, so a function that prints the answer but returns nothing is marked **Wrong Answer**.',
      'Also, `return` ends the function immediately. A `return` inside a loop stops the loop on its very first round unless that is what you want.',
    ],
    wrong: ['def total(nums):', '    s = 0', '    for x in nums:', '        s += x', '    print(s)      # returns nothing (None)'],
    right: ['def total(nums):', '    s = 0', '    for x in nums:', '        s += x', '    return s'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    code: ['def double(x):', '    return x * 2', '', 'a = double(4)', 'b = double(a)'],
    ask: { q: 'What is b?', options: opts(16, 8, 4, 12), answer: '16', why: 'double(4) returns 8, so a = 8. Then double(8) returns 16.', hint: 'Work out a first, then use it as the input for b.' },
  },
]);

const IN_PLACE = P('Changing an array in place', [
  {
    type: 'story',
    title: 'i reads, k writes',
    body: [
      'A line of numbered balls; take out every ball with a certain number, **without** a second line to put them in.',
      'Use two helpers. **i** walks along and looks at every ball. **k** stands where the next good ball should go. Good ball: copy it to k, move k forward. Bad ball: k waits.',
      'This "read pointer + write pointer" idea is the start of the **two pointers** technique you will meet again and again.',
    ],
    views: [arr([3, 2, 2, 3], { label: 'remove every 3', marks: { 0: 'bad' }, pointers: { i: 0, k: 0 } })],
    note: 'i reads, k writes',
  },
  {
    type: 'dryrun',
    title: 'Dry run: i reads, k writes',
    intro: 'Follow both arrows. Type your own balls like `0 1 2 2 3 0 4 2 | 2` (numbers, then `|` and the number to remove).',
    code: REMOVE_CODE,
    simulate: simulateRemove,
    input: { nums: [0, 1, 2, 2, 3, 0, 4, 2], val: 2 },
    inputLabel: 'Your input: numbers | value to remove',
    parseInput: parseRemove,
    formatInput: (v) => `${v.nums.join(' ')} | ${v.val}`,
  },
  {
    type: 'dryrun',
    title: 'Filling from the back',
    intro: 'Two sorted rows must become one inside the first array, which has empty slots at the end. Filling from the front would overwrite numbers you still need, so fill from the **back**: the biggest number goes last. Watch closely: this is your **checkpoint** at the end of today.',
    code: MERGE_CODE,
    simulate: simulateMerge,
    input: null,
  },
]);

const LINKED_INTRO = P('A first look at linked lists', [
  {
    type: 'story',
    title: 'A treasure hunt: each clue points to the next',
    body: [
      'In a treasure hunt, each clue tells you where the next clue is. You cannot jump to clue 4; you must follow 1, then 2, then 3.',
      'A **linked list** is a chain of **nodes**. Each node holds a value (`val`) and an arrow (`next`) to the next node. The first node is the **head**. The last node\'s next points to nothing: `None` (null in Java/C++/JS).',
      'Today is only a first look. Linked lists get their own full concept later in this sprint (cycles, reversing and more).',
    ],
    views: [{ type: 'list', label: 'head -> 1 -> 2 -> 3 -> 4 -> 5 -> None', values: [1, 2, 3, 4, 5], pointers: { head: 0 } }],
    note: 'follow the arrows',
  },
  {
    type: 'explain',
    title: 'Linked list vs array',
    body: [
      '**Array:** boxes sit side by side, so `nums[3]` jumps straight to box 3. Inserting in the middle means shifting everything after it.',
      '**Linked list:** nodes can live anywhere in memory and are joined by arrows. To reach the 4th node you must walk from the head. But inserting a node only means changing two arrows.',
      'You only ever hold the **head**. Lose it and you lose the whole list.',
    ],
    views: [arr([1, 2, 3, 4, 5], { label: 'array: side by side, jump anywhere' }), { type: 'list', label: 'linked list: follow the arrows', values: [1, 2, 3, 4, 5], pointers: { head: 0 } }],
  },
  SYN_LISTNODE,
  {
    type: 'dryrun',
    title: 'Dry run: walking a linked list',
    intro: 'This loop is the foundation of every linked-list problem: start a finger (`cur`) at the head and move it with `cur = cur.next` until it falls off the end.',
    code: WALK_CODE,
    simulate: simulateWalk,
    input: [1, 2, 3, 4],
    inputLabel: 'Try your own list',
    parseInput: (t) => parseList(t, { min: 0, max: 99, maxLen: 7 }),
    formatInput: listText,
  },
  {
    type: 'dryrun',
    title: 'Dry run: two runners find the middle',
    intro: 'There are no indexes, so how do you find the middle? Send two runners: **slow** moves 1 node at a time, **fast** moves 2. When fast reaches the end, slow has covered half the distance.',
    code: MIDDLE_CODE,
    simulate: simulateMiddle,
    input: [1, 2, 3, 4, 5],
    inputLabel: 'Try your own list',
    parseInput: (t) => parseList(t, { min: 0, max: 99, maxLen: 7 }),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'Using cur.next when cur is None',
    body: [
      'If `cur` is None (you walked off the end), asking for `cur.next` crashes ("NoneType has no attribute next", or a NullPointerException in Java).',
      'Before using `cur.next` or `fast.next.next`, make sure the node you are standing on is not None. That is why the middle-finding loop checks `fast and fast.next`.',
    ],
    wrong: ['while fast.next:            # crashes if fast is None', '    fast = fast.next.next'],
    right: ['while fast and fast.next:   # check before you step', '    fast = fast.next.next'],
  },
]);

export default {
  id: 'programming-basics',
  // plan day -> lesson pages. That day's problems are added after them as practice.
  days: {
    1: [VARIABLES, ARRAYS, FOR_LOOPS, BUILD_PATTERNS],
    2: [CONDITIONS, WHILE_LOOPS, GRIDS],
    3: [FUNCTIONS, IN_PLACE, LINKED_INTRO],
  },
  // what each practice problem uses, shown under its title
  uses: {
    'concatenation-of-array': 'arrays, for loops, building a new array',
    'running-sum-of-1d-array': 'the running total pattern',
    'fizz-buzz': 'loops, %, the order of conditions',
    'number-of-steps-to-reduce-a-number-to-zero': 'while loops, % for even/odd',
    'richest-customer-wealth': '2D arrays, a loop inside a loop',
    'remove-element': 'i reads, k writes',
    'merge-sorted-array': 'filling from the back',
    'middle-of-the-linked-list': 'walking a linked list, slow/fast runners',
  },
};
