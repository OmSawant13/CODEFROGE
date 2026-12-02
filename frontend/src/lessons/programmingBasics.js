/*
 * Lesson: Programming basics (3 LPA sprint, plan Days 1-3).
 * Written for complete beginners: a real-life picture first, then a dry run you can step through,
 * "predict the next step" pauses, then the real problem.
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

// ---------- the lesson ----------

const STEPS = [
    {
      type: 'story',
      title: 'An array is a row of lockers',
      body: [
        'Picture the lockers in your school corridor. They stand in one row, each has a number painted on it, and each holds one thing.',
        'An **array** is exactly that: a row of boxes, each holding one value. The number on a box is its **index**.',
        'One surprise: computers start counting at **0**. The first locker is locker 0, the second is locker 1.',
      ],
      views: [arr([7, 3, 9, 4], { label: 'nums = [7, 3, 9, 4]' })],
      caption: 'The small numbers on top are the indexes. nums[0] is 7, nums[3] is 4.',
      note: 'index = locker number',
    },
    {
      type: 'quiz',
      title: 'Find the locker',
      views: [arr([7, 3, 9, 4], { label: 'nums' })],
      ask: { q: 'nums = [7, 3, 9, 4]. What is nums[2]?', options: opts(9, 7, 3, 4), answer: '9', why: 'Counting from 0: index 0 is 7, index 1 is 3, index 2 is 9.', hint: 'Remember the first box is index 0, not 1.' },
    },
    {
      type: 'explain',
      title: 'A loop walks down the corridor',
      body: [
        'A **for loop** is you walking along the lockers and opening them one by one.',
        '`i` is where you are standing: first `i = 0`, then `i = 1`, and so on until the last locker. `nums[i]` is what is inside the locker you are standing at.',
        'Almost every array problem is "walk along the boxes and do something at each one".',
      ],
      code: ['for i in range(len(nums)):', '    print(nums[i])'],
      views: [arr([7, 3, 9, 4], { label: 'nums', marks: { 0: 'current' }, pointers: { i: 0 } })],
      caption: 'Right now i = 0, so nums[i] is 7. Next round, i becomes 1.',
    },
    {
      type: 'dryrun',
      title: 'Dry run: adding up every locker',
      intro: 'Press **Next** to move one step at a time. The highlighted code line is the one running right now. Then type your own numbers and run it again.',
      code: SUM_CODE,
      simulate: simulateSum,
      input: [7, 3, 9, 4],
      inputLabel: 'Try your own numbers (up to 8, separated by spaces)',
      parseInput: (t) => parseList(t),
      formatInput: listText,
    },
    {
      type: 'dryrun',
      title: 'Dry run: the same row, twice',
      intro: 'Your first problem asks for `nums` followed by `nums` again. If nums has `n` boxes, the copy of box `i` goes to box `i` **and** to box `i + n`.',
      code: CONCAT_CODE,
      simulate: simulateConcat,
      input: [1, 2, 1],
      inputLabel: 'Try your own numbers',
      parseInput: (t) => parseList(t, { maxLen: 6 }),
      formatInput: listText,
    },
    { type: 'practice', title: 'Concatenation of Array', slug: 'concatenation-of-array', body: 'Now write it yourself. Make a new array twice as long and fill both copies in one loop.', tip: 'In Python, `nums + nums` also works. Try the loop first so you understand it.' },
    {
      type: 'story',
      title: 'A running sum is a piggy bank',
      body: [
        'Every day you drop some coins in a piggy bank. Every evening you write down how much is inside **in total**.',
        'That list of totals is called a **running sum**: each number is "everything up to today".',
        'The trick: you never recount from the start. Tonight\'s total is just yesterday\'s total plus today\'s coins.',
      ],
      views: [arr([3, 1, 2, 10, 1], { label: 'coins dropped each day' }), arr([3, 4, 6, 16, 17], { label: 'total each evening', marks: { 0: 'done', 1: 'done', 2: 'done', 3: 'done', 4: 'done' } })],
      caption: 'Day 3: 6 coins were already inside, 10 more went in, so the total is 16.',
      note: 'today = yesterday + new coins',
    },
    {
      type: 'dryrun',
      title: 'Dry run: running sum',
      intro: 'Watch `total` grow. When it pauses, predict the next number before you look.',
      code: RUNNING_CODE,
      simulate: simulateRunning,
      input: [3, 1, 2, 10, 1],
      inputLabel: 'Try your own coins',
      parseInput: (t) => parseList(t, { min: 0, max: 99 }),
      formatInput: listText,
    },
    { type: 'practice', title: 'Running Sum of 1d Array', slug: 'running-sum-of-1d-array', body: 'Your turn. Keep a running total and append it after each number.' },
    {
      type: 'explain',
      title: 'Loops can make decisions',
      body: [
        'Inside a loop you can ask questions with `if`. FizzBuzz is the classic: for each number, say "Fizz" if it divides by 3, "Buzz" if it divides by 5, "FizzBuzz" if it divides by both.',
        '`i % 3 == 0` means "dividing i by 3 leaves nothing over".',
        'The **order** of the checks matters. Check the most specific case (divisible by both, i.e. by 15) **first**.',
      ],
      code: ['for i in range(1, n + 1):', '    if i % 15 == 0: out.append("FizzBuzz")', '    elif i % 3 == 0: out.append("Fizz")', '    elif i % 5 == 0: out.append("Buzz")', '    else: out.append(str(i))'],
    },
    {
      type: 'quiz',
      title: 'Spot the bug',
      intro: 'Someone wrote the checks in a different order:',
      code: ['if i % 3 == 0: out.append("Fizz")', 'elif i % 5 == 0: out.append("Buzz")', 'elif i % 15 == 0: out.append("FizzBuzz")', 'else: out.append(str(i))'],
      ask: { q: 'What does this code add for i = 15?', options: opts('Fizz', 'Buzz', 'FizzBuzz', '15'), answer: 'Fizz', why: '15 % 3 == 0 is true, so the first branch runs and the FizzBuzz line is never reached. That is why the % 15 check must come first.', hint: 'Go line by line: which condition is the first one that is true for 15?' },
    },
    { type: 'practice', title: 'Fizz Buzz', slug: 'fizz-buzz', body: 'Write FizzBuzz with the checks in the right order.' },
    {
      type: 'dryrun',
      title: 'Dry run: a while loop',
      intro: 'A `while` loop keeps going as long as its condition is true. Here: while the number is bigger than 0, halve it if it is even, otherwise subtract 1, and count the steps.',
      code: STEPS_CODE,
      simulate: (n) => simulateSteps(n),
      input: 14,
      inputLabel: 'Try your own starting number (0 to 500)',
      parseInput: (t) => {
        const n = Number(t.trim());
        return Number.isInteger(n) && n >= 0 && n <= 500 ? { ok: true, value: n } : { ok: false, error: 'A whole number from 0 to 500.' };
      },
      formatInput: String,
    },
    { type: 'practice', title: 'Number of Steps to Reduce a Number to Zero', slug: 'number-of-steps-to-reduce-a-number-to-zero', body: 'Turn what you just watched into code.' },
    {
      type: 'story',
      title: 'Rows of lockers: 2D arrays',
      body: [
        'Sometimes you have a table instead of a row, like a bank statement: each **row** is one customer and each **column** is one bank.',
        '`accounts[i][j]` means "customer i, bank j". A customer\'s wealth is the sum of their row.',
      ],
      views: [{ type: 'grid', label: 'accounts (rows = customers, columns = banks)', rows: [[1, 5], [7, 3], [3, 5]], rowNotes: ['= 6', '= 10', '= 8'] }],
      caption: 'Customer 1 has 7 + 3 = 10 in total.',
    },
    {
      type: 'quiz',
      title: 'Who is richest?',
      views: [{ type: 'grid', rows: [[2, 8, 7], [7, 1, 3], [1, 9, 5]] }],
      ask: { q: 'Which customer (row) has the most money in total?', options: opts('customer 0', 'customer 1', 'customer 2'), answer: 'customer 0', why: 'Row sums: 2 + 8 + 7 = 17, 7 + 1 + 3 = 11, 1 + 9 + 5 = 15. Customer 0 wins with 17.', hint: 'Add up each row first, then compare.' },
    },
    { type: 'practice', title: 'Richest Customer Wealth', slug: 'richest-customer-wealth', body: 'Loop over the rows, sum each one, and keep the biggest.' },
    {
      type: 'story',
      title: 'Removing things without a new array',
      body: [
        'Imagine a line of numbered balls and you must take out every ball with a certain number, **without** a second line to put them in.',
        'Use two helpers. **i** walks along and looks at every ball. **k** stands at the spot where the next good ball should go.',
        'When i finds a good ball, it is copied to k and k steps forward. When i finds a bad ball, k simply waits.',
      ],
      views: [arr([3, 2, 2, 3], { label: 'remove every 3', marks: { 0: 'bad' }, pointers: { i: 0, k: 0 } })],
      caption: 'i is on a 3 (bad), so k waits at box 0.',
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
    { type: 'practice', title: 'Remove Element', slug: 'remove-element', body: 'Write the i and k loop yourself. Return k.' },
    {
      type: 'dryrun',
      title: 'Dry run: merging from the back',
      intro: 'Two sorted rows must become one, inside the first array, which has empty slots at the end. If you filled from the front you would overwrite numbers you still need, so we fill from the **back**: the biggest number goes last. Watch closely: this one is your **checkpoint** at the end of the lesson.',
      code: MERGE_CODE,
      simulate: simulateMerge,
      input: null,
    },
    {
      type: 'story',
      title: 'A linked list is a treasure hunt',
      body: [
        'In a treasure hunt, each clue tells you where the next clue is. You can\'t jump straight to clue 4: you have to follow clue 1, then 2, then 3.',
        'A **linked list** works the same way. Each node holds a value and an arrow (`next`) to the next node. The last arrow points to nothing (`null`).',
      ],
      views: [{ type: 'list', label: 'head → 1 → 2 → 3 → 4 → 5', values: [1, 2, 3, 4, 5], pointers: { head: 0 } }],
      caption: 'No index numbers here: the only way in is the head.',
      note: 'follow the arrows',
    },
    {
      type: 'dryrun',
      title: 'Dry run: finding the middle with two runners',
      intro: 'Two runners start at the head. **slow** moves one clue at a time, **fast** moves two. When fast reaches the end, slow is exactly half way.',
      code: MIDDLE_CODE,
      simulate: simulateMiddle,
      input: [1, 2, 3, 4, 5],
      inputLabel: 'Try your own list',
      parseInput: (t) => parseList(t, { min: 0, max: 99, minLen: 1, maxLen: 7 }),
      formatInput: listText,
    },
    { type: 'practice', title: 'Middle of the Linked List', slug: 'middle-of-the-linked-list', body: 'Write the two runners yourself.', tip: 'With an even number of nodes, the problem wants the second middle. Run the dry run on 1 2 3 4 to see where slow ends.' },
    {
      type: 'story',
      title: 'What you learned',
      body: [
        '- An array is a row of boxes; indexes start at **0**.',
        '- A loop walks the boxes one by one; `i` is where you stand.',
        '- Keep a running value (like a total) instead of recounting.',
        '- Check the most specific `if` first.',
        '- Two pointers can rewrite an array in place: one reads, one writes.',
        '- A linked list is followed arrow by arrow; slow and fast runners find the middle.',
      ],
      views: [arr([7, 3, 9, 4], { marks: { 0: 'done', 1: 'done', 2: 'done', 3: 'done' } })],
      note: 'concept 1 done!',
    },
  ];

// Steps grouped into pages: each page is one complete idea (example, dry run, check, practice).
export default {
  id: 'programming-basics',
  pages: [
    { title: 'Arrays and loops', blocks: STEPS.slice(0, 4) },
    { title: 'Copying a row', blocks: STEPS.slice(4, 6) },
    { title: 'Running sum', blocks: STEPS.slice(6, 9) },
    { title: 'Decisions in loops', blocks: STEPS.slice(9, 14) },
    { title: 'Tables: 2D arrays', blocks: STEPS.slice(14, 17) },
    { title: 'Changing an array in place', blocks: STEPS.slice(17, 21) },
    { title: 'Linked lists', blocks: STEPS.slice(21) },
  ],
};
