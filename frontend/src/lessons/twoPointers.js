/*
 * Lesson: Two pointers (3 LPA, plan Days 6-8).
 * Pointers from both ends of a sorted array, read/write pointers, 3Sum with duplicate skipping,
 * the Dutch national flag, and trapping rain water.
 */
import { P, arr, vars, text, opts, parseList, parseListAndNumber, listText, markRange } from './_kit.js';

const sortedCheck = (r) => (r.ok && r.value.nums.some((x, i) => i > 0 && x < r.value.nums[i - 1]) ? { ok: false, error: 'The numbers must be sorted from small to big.' } : r);

// ---------- Day 6 ----------

const PAIR_CODE = ['l, r = 0, len(nums) - 1', 'while l < r:', '    s = nums[l] + nums[r]', '    if s == target: return [l + 1, r + 1]', '    if s < target: l += 1      # need bigger', '    else:          r -= 1      # need smaller'];
function simulatePair({ nums, k: target }) {
  let l = 0;
  let r = nums.length - 1;
  const view = (extra = {}) => arr(nums, { label: `numbers (target = ${target})`, marks: { ...markRange(0, l - 1, 'dim'), ...markRange(r + 1, nums.length - 1, 'dim'), [l]: 'current', [r]: 'current', ...extra }, pointers: { l, r } });
  const f = [{ line: 0, say: 'The array is sorted. l starts at the smallest number, r at the biggest.', views: [view()] }];
  let asked = false;
  while (l < r) {
    const s = nums[l] + nums[r];
    if (s === target) {
      f.push({ line: 3, say: `${nums[l]} + ${nums[r]} = ${target}. Found it: positions ${l + 1} and ${r + 1} (this problem counts from 1).`, views: [view({ [l]: 'new', [r]: 'new' }), text(`[${l + 1}, ${r + 1}]`)] });
      return f;
    }
    const move = s < target ? 'l' : 'r';
    const frame = { line: s < target ? 4 : 5, say: `${nums[l]} + ${nums[r]} = ${s}, ${s < target ? 'too small. Only a bigger left number can help, so move l right.' : 'too big. Only a smaller right number can help, so move r left.'}`, views: [view(), vars({ sum: s, target })] };
    if (!asked) {
      asked = true;
      frame.say = `${nums[l]} + ${nums[r]} = ${s}.`;
      frame.ask = { q: `The sum is ${s} and we want ${target}. Which pointer moves?`, options: opts(move === 'l' ? 'l moves right' : 'r moves left', move === 'l' ? 'r moves left' : 'l moves right', 'both move'), answer: move === 'l' ? 'l moves right' : 'r moves left', why: s < target ? `${s} is too small. Moving r left could only make it smaller, so the only useful move is l to the right.` : `${s} is too big. Moving l right could only make it bigger, so r moves left.` };
    }
    f.push(frame);
    if (s < target) l += 1;
    else r -= 1;
  }
  f.push({ line: 1, say: 'l and r met: no pair adds up to the target.', views: [view()] });
  return f;
}

const PAL_CODE = ['l, r = 0, len(s) - 1', 'while l < r:', '    if not s[l].isalnum(): l += 1; continue', '    if not s[r].isalnum(): r -= 1; continue', '    if s[l].lower() != s[r].lower(): return False', '    l += 1; r -= 1', 'return True'];
function simulatePal(s) {
  const ch = [...s].map((c) => (c === ' ' ? '␣' : c));
  let l = 0;
  let r = ch.length - 1;
  const done = new Set();
  const view = (extra = {}) => arr(ch, { label: 's', marks: { ...Object.fromEntries([...done].map((i) => [i, 'done'])), [l]: 'current', [r]: 'current', ...extra }, pointers: { l, r } });
  const f = [{ line: 0, say: 'One pointer at each end. Skip anything that is not a letter or digit, and compare letters ignoring case.', views: [view()] }];
  let asked = false;
  while (l < r) {
    if (!/[a-z0-9]/i.test(s[l])) {
      f.push({ line: 2, say: `"${ch[l]}" is not a letter or digit: skip it, l moves right.`, views: [view({ [l]: 'dim' })] });
      l += 1;
      continue;
    }
    if (!/[a-z0-9]/i.test(s[r])) {
      f.push({ line: 3, say: `"${ch[r]}" is not a letter or digit: skip it, r moves left.`, views: [view({ [r]: 'dim' })] });
      r -= 1;
      continue;
    }
    const same = s[l].toLowerCase() === s[r].toLowerCase();
    const frame = { line: 4, say: `Compare "${s[l]}" and "${s[r]}" (ignoring case): ${same ? 'same' : 'different'}.`, views: [view(same ? {} : { [l]: 'bad', [r]: 'bad' })] };
    if (!asked && s[l] !== s[r] && same) {
      asked = true;
      frame.ask = { q: `"${s[l]}" vs "${s[r]}": do they count as equal?`, options: opts('yes', 'no'), answer: 'yes', why: 'The problem ignores upper/lower case, so we compare lowercase versions.' };
    }
    f.push(frame);
    if (!same) {
      f.push({ line: 4, say: 'A mismatch: not a palindrome.', views: [text('false')] });
      return f;
    }
    done.add(l);
    done.add(r);
    l += 1;
    r -= 1;
    f.push({ line: 5, say: 'Match. Both pointers step inward.', views: [view()] });
  }
  f.push({ line: 6, say: 'The pointers met without a mismatch: it is a palindrome.', views: [text('true')] });
  return f;
}

const ZERO_CODE = ['k = 0                         # next place for a non-zero', 'for i in range(len(nums)):', '    if nums[i] != 0:', '        nums[k], nums[i] = nums[i], nums[k]', '        k += 1'];
function simulateZeros(input) {
  const nums = [...input];
  let k = 0;
  const f = [{ line: 0, say: 'i reads every box. k marks where the next non-zero belongs. Swapping (instead of copying) pushes zeros to the back automatically.', views: [arr(nums, { label: 'nums', pointers: { i: 0, k: 0 } })] }];
  let asked = false;
  for (let i = 0; i < nums.length; i += 1) {
    if (nums[i] === 0) {
      f.push({ line: 2, say: `nums[${i}] is 0: skip it. k waits at ${k}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, k - 1, 'done'), [i]: 'dim' }, pointers: { i, k } })] });
      continue;
    }
    if (!asked && k !== i) {
      asked = true;
      f.push({ line: 3, say: `nums[${i}] = ${nums[i]} is not zero, and k = ${k}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, k - 1, 'done'), [i]: 'current', [k]: 'current' }, pointers: { i, k } })], ask: { q: `After swapping nums[${k}] and nums[${i}], what is at index ${k}?`, options: opts(nums[i], nums[k], 0, k), answer: String(nums[i]), why: `The non-zero ${nums[i]} moves to position ${k}; the ${nums[k]} that was there moves to ${i}.` } });
    }
    [nums[k], nums[i]] = [nums[i], nums[k]];
    k += 1;
    f.push({ line: 4, say: `Swap, then k moves to ${k}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, k - 1, 'done'), [k - 1]: 'new' }, pointers: { i, k: Math.min(k, nums.length - 1) } })] });
  }
  f.push({ line: 1, say: 'Done: non-zeros keep their order at the front, zeros sit at the back. One pass, no extra array.', views: [arr(nums, { label: 'nums', marks: markRange(0, k - 1, 'done') })] });
  return f;
}

// ---------- Day 7 ----------

const WATER_CODE = ['l, r, best = 0, len(h) - 1, 0', 'while l < r:', '    area = min(h[l], h[r]) * (r - l)', '    best = max(best, area)', '    if h[l] < h[r]: l += 1', '    else:           r -= 1'];
function simulateContainer(h) {
  let l = 0;
  let r = h.length - 1;
  let best = 0;
  const f = [{ line: 0, say: 'Start with the widest container: the two outer walls.', views: [arr(h, { label: 'heights', pointers: { l, r } }), vars({ best })] }];
  let asked = false;
  while (l < r) {
    const area = Math.min(h[l], h[r]) * (r - l);
    best = Math.max(best, area);
    f.push({ line: 3, say: `Walls ${h[l]} and ${h[r]}, width ${r - l}. Water height is the SHORTER wall: ${Math.min(h[l], h[r])} × ${r - l} = ${area}. best = ${best}.`, views: [arr(h, { label: 'heights', marks: { ...markRange(l, r, 'done'), [l]: 'current', [r]: 'current' }, pointers: { l, r } }), vars({ area, best })] });
    const move = h[l] < h[r] ? 'l' : 'r';
    if (!asked && h[l] !== h[r]) {
      asked = true;
      f.push({ line: 4, say: `Now one pointer must move inward, making the container narrower.`, views: [arr(h, { label: 'heights', pointers: { l, r } })], ask: { q: `Walls ${h[l]} (left) and ${h[r]} (right). Which one should move?`, options: opts(move === 'l' ? 'the left one' : 'the right one', move === 'l' ? 'the right one' : 'the left one'), answer: move === 'l' ? 'the left one' : 'the right one', why: 'The shorter wall limits the water. Keeping it while getting narrower can never do better, so we drop the shorter wall and hope for a taller one.' } });
    }
    if (move === 'l') l += 1;
    else r -= 1;
  }
  f.push({ line: 1, say: `The pointers met. The biggest container holds ${best}. O(n) instead of trying all pairs.`, views: [vars({ best }), text(`Answer: ${best}`)] });
  return f;
}

const THREE_CODE = ['nums.sort()', 'for i in range(len(nums)):', '    if i > 0 and nums[i] == nums[i-1]: continue', '    l, r = i + 1, len(nums) - 1', '    while l < r:', '        s = nums[i] + nums[l] + nums[r]', '        if s < 0: l += 1', '        elif s > 0: r -= 1', '        else:', '            out.append([nums[i], nums[l], nums[r]])', '            l += 1', '            while l < r and nums[l] == nums[l-1]: l += 1'];
function simulateThree(input) {
  const nums = [...input].sort((a, b) => a - b);
  const out = [];
  const f = [{ line: 0, say: `Sort first: [${nums.join(', ')}]. Sorting makes two pointers possible and puts duplicates side by side.`, views: [arr(nums, { label: 'nums (sorted)' })] }];
  let askedSkip = false;
  for (let i = 0; i < nums.length - 2; i += 1) {
    if (i > 0 && nums[i] === nums[i - 1]) {
      const frame = { line: 2, say: `nums[${i}] = ${nums[i]} is the same as the one before: every triplet starting with it was already found. Skip.`, views: [arr(nums, { label: 'nums (sorted)', marks: { [i]: 'dim', [i - 1]: 'done' }, pointers: { i } })] };
      if (!askedSkip) {
        askedSkip = true;
        frame.say = `nums[${i}] = ${nums[i]}, the same value as nums[${i - 1}].`;
        frame.ask = { q: 'Should we try this i again?', options: opts('no, skip it', 'yes, it is a new index'), answer: 'no, skip it', why: 'Same first number gives the same triplets, so we would add duplicates. Skipping keeps the answer unique.' };
      }
      f.push(frame);
      continue;
    }
    let l = i + 1;
    let r = nums.length - 1;
    f.push({ line: 3, say: `Fix nums[${i}] = ${nums[i]}. Now find two numbers after it that add up to ${-nums[i]}: two pointers.`, views: [arr(nums, { label: 'nums (sorted)', marks: { [i]: 'new' }, pointers: { i, l, r } })] });
    while (l < r) {
      const s = nums[i] + nums[l] + nums[r];
      const marks = { [i]: 'new', [l]: 'current', [r]: 'current' };
      if (s < 0) {
        f.push({ line: 6, say: `${nums[i]} + ${nums[l]} + ${nums[r]} = ${s} < 0: l moves right.`, views: [arr(nums, { label: 'nums (sorted)', marks, pointers: { i, l, r } })] });
        l += 1;
      } else if (s > 0) {
        f.push({ line: 7, say: `${nums[i]} + ${nums[l]} + ${nums[r]} = ${s} > 0: r moves left.`, views: [arr(nums, { label: 'nums (sorted)', marks, pointers: { i, l, r } })] });
        r -= 1;
      } else {
        out.push([nums[i], nums[l], nums[r]]);
        f.push({ line: 9, say: `${nums[i]} + ${nums[l]} + ${nums[r]} = 0. Save it! Then move l past any copies of ${nums[l]}.`, views: [arr(nums, { label: 'nums (sorted)', marks: { [i]: 'new', [l]: 'new', [r]: 'new' }, pointers: { i, l, r } }), text(`found: ${out.map((t) => `[${t.join(',')}]`).join(' ')}`)] });
        l += 1;
        while (l < r && nums[l] === nums[l - 1]) l += 1;
      }
    }
  }
  f.push({ line: 1, say: `All triplets: ${out.length ? out.map((t) => `[${t.join(', ')}]`).join(', ') : 'none'}. Sort O(n log n) + n two-pointer passes O(n²).`, views: [text(out.length ? out.map((t) => `[${t.join(',')}]`).join(' ') : '[]')] });
  return f;
}

const DEDUP_CODE = ['k = 1                          # nums[0] always stays', 'for i in range(1, len(nums)):', '    if nums[i] != nums[k - 1]:', '        nums[k] = nums[i]', '        k += 1', 'return k'];
function simulateDedup(input) {
  const nums = [...input];
  let k = 1;
  const f = [{ line: 0, say: 'Sorted, so copies sit next to each other. The first k boxes hold the unique values found so far; nums[k-1] is the last one kept.', views: [arr(nums, { label: 'nums', marks: { 0: 'done' }, pointers: { k } })] }];
  let asked = false;
  for (let i = 1; i < nums.length; i += 1) {
    const isNew = nums[i] !== nums[k - 1];
    const frame = { line: 2, say: `nums[${i}] = ${nums[i]}, last kept = ${nums[k - 1]}: ${isNew ? 'new value, keep it.' : 'a copy, skip it.'}`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, k - 1, 'done'), [i]: isNew ? 'current' : 'dim' }, pointers: { i, k } })] };
    if (!asked && !isNew) {
      asked = true;
      frame.say = `nums[${i}] = ${nums[i]}.`;
      frame.ask = { q: `The last kept value is ${nums[k - 1]}. Keep nums[${i}] = ${nums[i]}?`, options: opts('no, it is a copy', 'yes'), answer: 'no, it is a copy', why: `It equals the last kept value, so it is a duplicate. k does not move.` };
    }
    f.push(frame);
    if (isNew) {
      nums[k] = nums[i];
      k += 1;
      f.push({ line: 4, say: `Write ${nums[k - 1]} at index ${k - 1}; k = ${k}.`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, k - 1, 'done'), [k - 1]: 'new' }, pointers: { i, k: Math.min(k, nums.length - 1) } })] });
    }
  }
  f.push({ line: 5, say: `k = ${k} unique values are now at the front. (The rest of the array does not matter.)`, views: [arr(nums, { label: 'nums', marks: { ...markRange(0, k - 1, 'done'), ...markRange(k, nums.length - 1, 'dim') } }), text(`k = ${k}`)] });
  return f;
}

// ---------- Day 8 ----------

const FLAG_CODE = ['low, mid, high = 0, 0, len(nums) - 1', 'while mid <= high:', '    if nums[mid] == 0:', '        swap(low, mid); low += 1; mid += 1', '    elif nums[mid] == 1:', '        mid += 1', '    else:', '        swap(mid, high); high -= 1'];
function simulateFlag(input) {
  const nums = [...input];
  let low = 0;
  let mid = 0;
  let high = nums.length - 1;
  const view = () => arr(nums, { label: 'nums (0 red, 1 white, 2 blue)', marks: { ...markRange(0, low - 1, 'done'), ...markRange(high + 1, nums.length - 1, 'done'), [mid]: 'current' }, pointers: { low, mid, high } });
  const f = [{ line: 0, say: 'Three zones: everything before low is 0, everything after high is 2, between mid and high is not looked at yet.', views: [view()] }];
  let asked = false;
  while (mid <= high) {
    const v = nums[mid];
    if (v === 0) {
      f.push({ line: 3, say: `nums[mid] = 0: swap it into the 0-zone at low. Both low and mid move.`, views: [view()] });
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low += 1;
      mid += 1;
    } else if (v === 1) {
      f.push({ line: 5, say: 'nums[mid] = 1: already in the middle zone. mid moves.', views: [view()] });
      mid += 1;
    } else {
      const frame = { line: 7, say: 'nums[mid] = 2: swap it to the end at high. high moves left.', views: [view()] };
      if (!asked) {
        asked = true;
        frame.say = 'nums[mid] = 2. Swap it with nums[high] and move high left.';
        frame.ask = { q: 'Does mid move forward after this swap?', options: opts('no', 'yes'), answer: 'no', why: 'The value that came from high has not been checked yet. It could be a 0, so mid stays to look at it.' };
      }
      f.push(frame);
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high -= 1;
    }
  }
  f.push({ line: 1, say: 'mid passed high: every box is in its zone. One pass, O(1) space.', views: [arr(nums, { label: 'sorted colours', marks: markRange(0, nums.length - 1, 'done') })] });
  return f;
}

const RAIN_CODE = ['l, r = 0, len(h) - 1', 'left_max = right_max = water = 0', 'while l < r:', '    if h[l] < h[r]:', '        left_max = max(left_max, h[l])', '        water += left_max - h[l]; l += 1', '    else:', '        right_max = max(right_max, h[r])', '        water += right_max - h[r]; r -= 1'];
function simulateRain(h) {
  let l = 0;
  let r = h.length - 1;
  let lm = 0;
  let rm = 0;
  let water = 0;
  const caught = h.map(() => 0);
  const view = () => [arr(h, { label: 'heights', pointers: { l, r }, marks: { [l]: 'current', [r]: 'current' } }), arr(caught, { label: 'water above each bar', marks: Object.fromEntries(caught.map((c, i) => [i, c > 0 ? 'new' : 'dim'])) }), vars({ left_max: lm, right_max: rm, water })];
  const f = [{ line: 0, say: 'Water above a bar = (the shorter of the tallest bar to its left and the tallest to its right) minus its own height.', views: view() }];
  let asked = false;
  while (l < r) {
    if (h[l] < h[r]) {
      lm = Math.max(lm, h[l]);
      const w = lm - h[l];
      if (!asked && w > 0) {
        asked = true;
        f.push({ line: 5, say: `Bar ${l} has height ${h[l]}; the tallest bar on the left so far is ${lm}.`, views: view(), ask: { q: `How much water sits above bar ${l}?`, options: opts(w, lm, h[l], 0), answer: String(w), why: `left_max - h = ${lm} - ${h[l]} = ${w}. The right side has a bar at least as tall (h[r] = ${h[r]}), so the left side decides.` } });
      }
      water += w;
      caught[l] = w;
      f.push({ line: 5, say: `h[l] = ${h[l]} < h[r] = ${h[r]}, so the right side is tall enough and the LEFT max decides. left_max = ${lm}, water here ${w}.`, views: view() });
      l += 1;
    } else {
      rm = Math.max(rm, h[r]);
      const w = rm - h[r];
      water += w;
      caught[r] = w;
      f.push({ line: 8, say: `h[r] = ${h[r]} <= h[l] = ${h[l]}, so the RIGHT max decides. right_max = ${rm}, water here ${w}.`, views: view() });
      r -= 1;
    }
  }
  f.push({ line: 2, say: `Total trapped water: ${water}. One pass, O(1) space.`, views: [arr(caught, { label: 'water above each bar' }), text(`Answer: ${water}`)] });
  return f;
}

// ---------- syntax ----------

const SYN_TWO_ENDS = {
  type: 'syntax',
  title: 'The two-pointer loop in your language',
  code: {
    py: ['l, r = 0, len(nums) - 1', 'while l < r:', '    s = nums[l] + nums[r]', '    if s == target:', '        return [l + 1, r + 1]', '    elif s < target:', '        l += 1', '    else:', '        r -= 1'],
    java: ['int l = 0, r = nums.length - 1;', 'while (l < r) {', '    int s = nums[l] + nums[r];', '    if (s == target) {', '        return new int[]{l + 1, r + 1};', '    } else if (s < target) {', '        l++;', '    } else {', '        r--;', '    }', '}'],
    cpp: ['int l = 0, r = nums.size() - 1;', 'while (l < r) {', '    int s = nums[l] + nums[r];', '    if (s == target) {', '        return {l + 1, r + 1};', '    } else if (s < target) {', '        l++;', '    } else {', '        r--;', '    }', '}'],
    js: ['let l = 0, r = nums.length - 1;', 'while (l < r) {', '    const s = nums[l] + nums[r];', '    if (s === target) {', '        return [l + 1, r + 1];', '    } else if (s < target) {', '        l++;', '    } else {', '        r--;', '    }', '}'],
  },
  notes: {
    py: { 0: 'Two variables in one line: l = 0 and r = the last index.', 1: '`l < r` (not `<=`): a pair needs two different positions.' },
    java: { 0: 'Two ints declared in one statement.', 4: '`new int[]{a, b}` makes and returns a small array.' },
    cpp: { 4: '`{l + 1, r + 1}` builds the returned vector<int>.' },
    js: { 4: 'Return a new array with both positions.' },
  },
};

const SYN_ALNUM = {
  type: 'syntax',
  title: 'Letters, digits and case in your language',
  code: {
    py: ['c.isalnum()      # letter or digit?', 'c.lower()        # "A" -> "a"', 's[::-1]          # the string reversed'],
    java: ['Character.isLetterOrDigit(c)', 'Character.toLowerCase(c)', 's.charAt(i)               // the char at index i'],
    cpp: ['isalnum(c)       // letter or digit?', 'tolower(c)       // \'A\' -> \'a\'', 's[i]             // the char at index i'],
    js: ['/[a-z0-9]/i.test(c)    // letter or digit?', 'c.toLowerCase()', 's[i]                   // the char at index i'],
  },
  notes: {
    py: { 2: 'Easy, but builds a new string: O(n) extra space. Two pointers use O(1).' },
    java: { 2: 'In Java you cannot write `s[i]` on a String; use `charAt`.' },
    cpp: { 0: 'From `<cctype>`; works on `char`.' },
    js: { 0: 'A regular expression: letters a-z (any case, the `i`) or digits.' },
  },
};

// ---------- the lesson ----------

const BOTH_ENDS = P('Two pointers from both ends', [
  {
    type: 'story',
    title: 'Two friends on a sorted bookshelf',
    body: [
      'Books are lined up from thinnest to thickest. You need two books whose thickness adds up to exactly 9 cm. One friend stands at the thin end, one at the thick end.',
      'If the two books are too thin together, the left friend steps right (to a thicker book). Too thick? The right friend steps left. Each step rules out a book for good, so they finish in **one walk**: O(n) instead of trying every pair, O(n²).',
      'This only works because the shelf is **sorted**. That is the first thing to check before using two pointers from both ends.',
    ],
    views: [arr([2, 7, 11, 15], { label: 'sorted', pointers: { l: 0, r: 3 }, marks: { 0: 'current', 3: 'current' } })],
    note: 'sorted? try two pointers',
  },
  {
    type: 'dryrun',
    title: 'Dry run: Two Sum on a sorted array',
    intro: 'Try your own sorted numbers, like `1 3 4 6 8 11 | 10`.',
    code: PAIR_CODE,
    simulate: simulatePair,
    input: { nums: [2, 3, 5, 8, 11, 15], k: 13 },
    inputLabel: 'sorted numbers | target',
    parseInput: (t) => sortedCheck(parseListAndNumber(t, { minLen: 2, maxLen: 8 }, { min: -99, max: 199 })),
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  SYN_TWO_ENDS,
  {
    type: 'dryrun',
    title: 'Dry run: is it a palindrome?',
    intro: 'A palindrome reads the same both ways. Compare the outer pair, then step inward. Spaces and punctuation are skipped. Try `race a car` or `No lemon, no melon`.',
    code: PAL_CODE,
    simulate: simulatePal,
    input: 'Was it a cat I saw',
    inputLabel: 'A sentence (up to 20 characters)',
    parseInput: (t) => (t.length >= 1 && t.length <= 20 ? { ok: true, value: t } : { ok: false, error: '1 to 20 characters.' }),
    formatInput: (v) => v,
  },
  SYN_ALNUM,
  {
    type: 'mistake',
    title: 'Running off the end while skipping',
    body: [
      'When you skip characters with an inner loop, the pointer can run past the other one (or off the string) if the text is all punctuation.',
      'Always keep `l < r` in the skipping loops too.',
    ],
    wrong: { py: ['while not s[l].isalnum(): l += 1     # "!!!" runs off the end'], java: ['while (!Character.isLetterOrDigit(s.charAt(l))) l++;'], cpp: ['while (!isalnum(s[l])) l++;'], js: ['while (!/[a-z0-9]/i.test(s[l])) l++;'] },
    right: { py: ['while l < r and not s[l].isalnum(): l += 1'], java: ['while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;'], cpp: ['while (l < r && !isalnum(s[l])) l++;'], js: ['while (l < r && !/[a-z0-9]/i.test(s[l])) l++;'] },
  },
]);

const READ_WRITE = P('Read and write pointers', [
  {
    type: 'story',
    title: 'Packing a suitcase',
    body: [
      'You go through a pile of clothes (that is **i**, the reader). Good items go into the suitcase at the next free spot (that is **k**, the writer). Bad items are left behind.',
      'You met this on Day 3 (Remove Element). Same idea for "move zeroes": every non-zero is packed at k, and swapping makes the zeros drift to the back.',
    ],
    note: 'i reads, k writes',
  },
  {
    type: 'dryrun',
    title: 'Dry run: move zeroes to the end',
    intro: 'Watch i and k. Try your own numbers with zeros.',
    code: ZERO_CODE,
    simulate: simulateZeros,
    input: [0, 1, 0, 3, 12],
    inputLabel: 'Your numbers',
    parseInput: (t) => parseList(t, { min: -9, max: 99, maxLen: 8 }),
    formatInput: listText,
  },
]);

const CONTAINER = P('Container with most water', [
  {
    type: 'story',
    title: 'Why we move the shorter wall',
    body: [
      'Two walls hold water between them. The water level is set by the **shorter** wall, and the amount is height × width.',
      'Start with the widest pair. Every move makes the container narrower, so the only hope of more water is a **taller** short wall. Moving the taller wall can never help: the shorter one still limits the height. So we always move the shorter wall.',
      'This "prove that one side can be dropped" argument is how you justify any two-pointer solution in an interview.',
    ],
    views: [arr([1, 8, 6, 2, 5, 4, 8, 3, 7], { label: 'heights', pointers: { l: 1, r: 8 }, marks: { 1: 'current', 8: 'current' } })],
    caption: 'Walls 8 and 7, width 7: min(8, 7) × 7 = 49.',
  },
  {
    type: 'dryrun',
    title: 'Dry run: container with most water',
    code: WATER_CODE,
    simulate: simulateContainer,
    input: [1, 8, 6, 2, 5, 4, 8, 3, 7],
    inputLabel: 'Wall heights',
    parseInput: (t) => parseList(t, { min: 0, max: 20, minLen: 2, maxLen: 9 }),
    formatInput: listText,
  },
]);

const THREE_SUM = P('3Sum: fix one, two-pointer the rest', [
  {
    type: 'explain',
    title: 'Turning 3 numbers into 2',
    body: [
      'Three numbers that add to 0: pick the first number nums[i], and the problem becomes "find two numbers after i that add to -nums[i]". That is the sorted two-pointer search from Day 6.',
      'So: **sort**, loop i over the array, and run two pointers on the rest. O(n²) in total, much better than the O(n³) of trying every triple.',
      'The tricky part is **duplicates**: the answer must not contain the same triplet twice. Because the array is sorted, copies sit next to each other, so we skip them.',
    ],
    code: ['sort nums', 'for each i:', '    skip if nums[i] equals the previous one', '    two pointers on i+1 .. end, target = -nums[i]', '    after a match, skip copies of nums[l]'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: 3Sum',
    intro: 'Watch the duplicate skipping carefully. Try `0 0 0 0` or `-2 0 1 1 2`.',
    code: THREE_CODE,
    simulate: simulateThree,
    input: [-1, 0, 1, 2, -1, -4],
    inputLabel: 'Numbers (3 to 8)',
    parseInput: (t) => parseList(t, { min: -9, max: 9, minLen: 3, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'mistake',
    title: 'Duplicate triplets',
    body: [
      'Forgetting either skip produces repeated answers like [-1, 0, 1] twice, which is Wrong Answer.',
      'Skip a repeated **i**, and after saving a triplet, move **l** past every copy of the value you just used.',
      'A set of tuples also removes duplicates, but it is slower and interviewers prefer the skipping.',
    ],
    wrong: ['for i in range(n):', '    ... two pointers ...', '    if s == 0: out.append(...); l += 1; r -= 1'],
    right: ['for i in range(n):', '    if i > 0 and nums[i] == nums[i-1]: continue', '    ... if s == 0: out.append(...); l += 1', '        while l < r and nums[l] == nums[l-1]: l += 1'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: remove duplicates from a sorted array',
    intro: 'Read/write pointers again: keep a value only if it differs from the last value kept.',
    code: DEDUP_CODE,
    simulate: simulateDedup,
    input: [0, 0, 1, 1, 1, 2, 2, 3],
    inputLabel: 'Sorted numbers',
    parseInput: (t) => {
      const r = parseList(t, { min: -9, max: 9, maxLen: 8 });
      return r.ok && r.value.some((x, i) => i > 0 && x < r.value[i - 1]) ? { ok: false, error: 'The numbers must be sorted from small to big.' } : r;
    },
    formatInput: listText,
  },
]);

const DUTCH_FLAG = P('Three groups in one pass', [
  {
    type: 'story',
    title: 'Sorting red, white and blue balls',
    body: [
      'Balls are 0 (red), 1 (white) and 2 (blue). You could count them and rewrite the array, but you can also sort them in **one pass** with three pointers.',
      '**low**: where the next 0 goes. **high**: where the next 2 goes. **mid**: the ball we are looking at. A 0 is swapped to low, a 2 is swapped to high, a 1 stays.',
    ],
    views: [arr([2, 0, 2, 1, 1, 0], { label: 'colours', pointers: { low: 0, mid: 0, high: 5 } })],
    note: '0s left, 2s right',
  },
  {
    type: 'dryrun',
    title: 'Dry run: sort colours',
    code: FLAG_CODE,
    simulate: simulateFlag,
    input: [2, 0, 2, 1, 1, 0],
    inputLabel: 'Only 0, 1 and 2',
    parseInput: (t) => parseList(t, { min: 0, max: 2, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'explain',
    title: '4Sum: one more loop',
    body: [
      '4Sum is 3Sum with one more fixed number: two loops (i and j) and two pointers inside, O(n³). Skip duplicates for i, j and l exactly like 3Sum.',
      'Watch out for **overflow**: four numbers up to 10⁹ can add up to 4 × 10⁹, more than an `int` holds in Java and C++. Add them as `long`.',
    ],
    code: { py: ['s = nums[i] + nums[j] + nums[l] + nums[r]     # Python ints never overflow'], java: ['long s = (long) nums[i] + nums[j] + nums[l] + nums[r];'], cpp: ['long long s = (long long) nums[i] + nums[j] + nums[l] + nums[r];'], js: ['const s = nums[i] + nums[j] + nums[l] + nums[r];   // safe up to 2^53'] },
  },
]);

const RAIN = P('Trapping rain water', [
  {
    type: 'story',
    title: 'Water between buildings',
    body: [
      'After rain, water fills the dips between buildings. Above each building, the water rises to the **shorter** of the tallest building on its left and the tallest on its right.',
      'Two pointers do it in one pass: if the left bar is shorter than the right bar, we know a tall-enough wall exists on the right, so the left side\'s maximum decides the water at l. Then move l. Otherwise, the same from the right.',
    ],
    views: [arr([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], { label: 'heights' })],
    caption: 'This one traps 6 units of water.',
  },
  {
    type: 'dryrun',
    title: 'Dry run: trapping rain water',
    code: RAIN_CODE,
    simulate: simulateRain,
    input: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1],
    inputLabel: 'Bar heights',
    parseInput: (t) => parseList(t, { min: 0, max: 9, minLen: 1, maxLen: 12 }),
    formatInput: listText,
  },
  {
    type: 'quiz',
    title: 'Quick check',
    views: [arr([3, 0, 2], { label: 'heights' })],
    ask: { q: 'How much water is trapped above the middle bar?', options: opts(2, 3, 0, 1), answer: '2', why: 'Tallest on the left is 3, on the right is 2. The shorter is 2, minus the bar height 0: 2 units.' },
  },
]);

export default {
  id: 'two-pointers',
  days: {
    6: [BOTH_ENDS, READ_WRITE],
    7: [CONTAINER, THREE_SUM],
    8: [DUTCH_FLAG, RAIN],
  },
  uses: {
    'two-sum-ii-input-array-is-sorted': 'two pointers from both ends',
    'valid-palindrome': 'two pointers, skipping non-letters',
    'move-zeroes': 'i reads, k writes (with swaps)',
    '3sum': 'sort + fix one + two pointers + skip duplicates',
    'container-with-most-water': 'move the shorter wall',
    'remove-duplicates-from-sorted-array': 'i reads, k writes',
    'sort-colors': 'low / mid / high pointers',
    '4sum': 'two loops + two pointers, watch overflow',
    'trapping-rain-water': 'left max / right max with two pointers',
  },
};
