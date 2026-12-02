/*
 * Lesson: Sliding window (3 LPA, plan Days 9-12).
 * Fixed windows, grow-right / shrink-left windows, what to track inside the window, counting
 * windows, the monotonic deque, and "exactly k = at most k - at most (k - 1)".
 */
import { P, arr, vars, text, opts, parseList, parseListAndNumber, parseWord, listText, markRange } from './_kit.js';

const win = (values, l, r, label, extra = {}) => arr(values, { label, marks: { ...markRange(l, r, 'current'), ...extra }, pointers: r >= l ? { l, r } : { r } });
const showMap = (m) => `{${[...m.entries()].filter(([, v]) => v !== 0).map(([k, v]) => `${k}: ${v}`).join(', ')}}`;

// ---------- Day 9 ----------

const FIXED_CODE = ['s = sum(nums[:k])', 'best = s', 'for r in range(k, len(nums)):', '    s += nums[r] - nums[r - k]     # add new, drop old', '    best = max(best, s)', 'return best / k'];
function simulateFixed({ nums, k }) {
  let s = nums.slice(0, k).reduce((a, b) => a + b, 0);
  let best = s;
  const f = [{ line: 0, say: `The first window is the first ${k} numbers. Its sum is ${s}.`, views: [win(nums, 0, k - 1, `nums (k = ${k})`), vars({ sum: s, best })] }];
  let asked = false;
  for (let r = k; r < nums.length; r += 1) {
    const ns = s + nums[r] - nums[r - k];
    if (!asked) {
      asked = true;
      f.push({ line: 3, say: `Slide one step: ${nums[r]} comes in on the right, ${nums[r - k]} leaves on the left.`, views: [win(nums, r - k + 1, r, `nums (k = ${k})`, { [r - k]: 'bad', [r]: 'new' }), vars({ sum: s })], ask: { q: `The old sum was ${s}. What is the new sum?`, options: opts(ns, s + nums[r], s - nums[r - k], ns + 1), answer: String(ns), why: `${s} + ${nums[r]} - ${nums[r - k]} = ${ns}. One addition and one subtraction instead of re-adding all ${k} numbers.` } });
    }
    s = ns;
    best = Math.max(best, s);
    f.push({ line: 4, say: `Window ${r - k + 1}..${r}: sum ${s}. best = ${best}.`, views: [win(nums, r - k + 1, r, `nums (k = ${k})`, { [r]: 'new' }), vars({ sum: s, best })] });
  }
  f.push({ line: 5, say: `Best sum ${best}, so the best average is ${best} / ${k} = ${+(best / k).toFixed(3)}. O(n) instead of O(n·k).`, views: [text(`Answer: ${+(best / k).toFixed(5)}`)] });
  return f;
}

const STOCK_CODE = ['lowest = prices[0]', 'best = 0', 'for p in prices:', '    lowest = min(lowest, p)        # cheapest day so far', '    best = max(best, p - lowest)   # sell today?', 'return best'];
function simulateStock(prices) {
  let low = prices[0];
  let best = 0;
  let lowAt = 0;
  const f = [{ line: 0, say: 'You must buy before you sell. Walk through the days, remembering the cheapest price so far.', views: [arr(prices, { label: 'price each day' }), vars({ lowest: low, best })] }];
  let asked = false;
  prices.forEach((p, i) => {
    if (p < low) {
      low = p;
      lowAt = i;
    }
    const profit = p - low;
    if (!asked && profit > best && i > 0) {
      asked = true;
      f.push({ line: 4, say: `Day ${i}: price ${p}. The cheapest day before it cost ${low}.`, views: [arr(prices, { label: 'price each day', marks: { [lowAt]: 'done', [i]: 'current' } }), vars({ lowest: low, best })], ask: { q: `If we sell today, what is the profit?`, options: opts(profit, p, low, best), answer: String(profit), why: `Sell at ${p}, bought at ${low}: ${p} - ${low} = ${profit}.` } });
    }
    best = Math.max(best, profit);
    f.push({ line: 4, say: `Day ${i}: price ${p}, cheapest so far ${low}. Selling today would earn ${profit}. best = ${best}.`, views: [arr(prices, { label: 'price each day', marks: { [lowAt]: 'done', [i]: 'current' } }), vars({ lowest: low, best })] });
  });
  f.push({ line: 5, say: `Maximum profit: ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

const NOREP_CODE = ['seen = set(); l = best = 0', 'for r in range(len(s)):', '    while s[r] in seen:', '        seen.remove(s[l]); l += 1     # shrink', '    seen.add(s[r])                    # grow', '    best = max(best, r - l + 1)', 'return best'];
function simulateNoRepeat(s) {
  const ch = [...s];
  const seen = new Set();
  let l = 0;
  let best = 0;
  const f = [{ line: 0, say: 'The window s[l..r] never contains a repeated letter. r grows the window; when the new letter is already inside, l shrinks it until it is not.', views: [arr(ch, { label: 's' }), vars({ window: '""', best })] }];
  let asked = false;
  for (let r = 0; r < ch.length; r += 1) {
    if (seen.has(ch[r]) && !asked) {
      asked = true;
      f.push({ line: 2, say: `"${ch[r]}" is already in the window "${ch.slice(l, r).join('')}".`, views: [win(ch, l, r - 1, 's', { [r]: 'bad' })], ask: { q: 'What do we do?', options: opts('move l right until it is gone', 'restart from r', 'skip this letter'), answer: 'move l right until it is gone', why: 'Remove letters from the left one by one until the old copy has left the window. We never move l backwards, so the whole thing is O(n).' } });
    }
    while (seen.has(ch[r])) {
      seen.delete(ch[l]);
      f.push({ line: 3, say: `"${ch[r]}" repeats. Drop "${ch[l]}" from the left.`, views: [win(ch, l + 1, r - 1, 's', { [l]: 'dim', [r]: 'bad' })] });
      l += 1;
    }
    seen.add(ch[r]);
    best = Math.max(best, r - l + 1);
    f.push({ line: 5, say: `Add "${ch[r]}". Window "${ch.slice(l, r + 1).join('')}" has length ${r - l + 1}. best = ${best}.`, views: [win(ch, l, r, 's', { [r]: 'new' }), vars({ window: `"${ch.slice(l, r + 1).join('')}"`, best })] });
  }
  f.push({ line: 6, say: `The longest stretch without a repeat has length ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

// ---------- Day 10 ----------

const REPLACE_CODE = ['count = {}; l = top = best = 0', 'for r in range(len(s)):', '    count[s[r]] += 1', '    top = max(top, count[s[r]])           # most common letter', '    while (r - l + 1) - top > k:          # too many to change', '        count[s[l]] -= 1; l += 1', '    best = max(best, r - l + 1)'];
function simulateReplace({ s, k }) {
  const ch = [...s];
  const count = new Map();
  let l = 0;
  let top = 0;
  let best = 0;
  const f = [{ line: 0, say: `A window can become all one letter if the letters that are NOT the most common one fit in k = ${k} changes: (length - top) <= k.`, views: [arr(ch, { label: `s (k = ${k})` })] }];
  let asked = false;
  for (let r = 0; r < ch.length; r += 1) {
    count.set(ch[r], (count.get(ch[r]) || 0) + 1);
    top = Math.max(top, count.get(ch[r]));
    const len = r - l + 1;
    if (!asked && len - top > k) {
      asked = true;
      f.push({ line: 4, say: `Window "${ch.slice(l, r + 1).join('')}": length ${len}, most common letter appears ${top} times.`, views: [win(ch, l, r, `s (k = ${k})`), vars({ count: showMap(count), top })], ask: { q: `${len} - ${top} = ${len - top} letters would need changing, and k = ${k}. Is the window valid?`, options: opts('no, shrink it', 'yes'), answer: 'no, shrink it', why: `${len - top} > ${k}: we cannot change that many. Move l right.` } });
    }
    while (r - l + 1 - top > k) {
      count.set(ch[l], count.get(ch[l]) - 1);
      f.push({ line: 5, say: `Too many changes needed: drop "${ch[l]}" from the left.`, views: [win(ch, l + 1, r, `s (k = ${k})`, { [l]: 'dim' }), vars({ count: showMap(count), top })] });
      l += 1;
    }
    best = Math.max(best, r - l + 1);
    f.push({ line: 6, say: `Window "${ch.slice(l, r + 1).join('')}" (length ${r - l + 1}) needs ${r - l + 1 - top} change${r - l + 1 - top === 1 ? '' : 's'}. best = ${best}.`, views: [win(ch, l, r, `s (k = ${k})`, { [r]: 'new' }), vars({ count: showMap(count), top, best })] });
  }
  f.push({ line: 6, say: `Longest window: ${best}. (top never needs to go down: a smaller top could never beat best.)`, views: [text(`Answer: ${best}`)] });
  return f;
}
function parseWordK(t) {
  const [a, b, extra] = t.split('|');
  if (b === undefined || extra !== undefined) return { ok: false, error: 'A word, then | and k, like: AABABBA | 1' };
  const w = a.trim();
  const k = Number(b.trim());
  if (!/^[A-Z]{1,10}$/.test(w) || !Number.isInteger(k) || k < 0 || k > 5) return { ok: false, error: '1-10 CAPITAL letters, then | and k from 0 to 5.' };
  return { ok: true, value: { s: w, k } };
}

const PERM_CODE = ['need = Counter(p); window = Counter(s2[:len(p)])', 'if window == need: return True', 'for r in range(len(p), len(s2)):', '    window[s2[r]] += 1                  # letter comes in', '    window[s2[r - len(p)]] -= 1         # letter leaves', '    if window == need: return True', 'return False'];
function simulatePerm({ p, s }) {
  const m = p.length;
  const need = new Map();
  [...p].forEach((c) => need.set(c, (need.get(c) || 0) + 1));
  const w = new Map();
  [...s.slice(0, m)].forEach((c) => w.set(c, (w.get(c) || 0) + 1));
  const same = () => [...new Set([...need.keys(), ...w.keys()])].every((c) => (need.get(c) || 0) === (w.get(c) || 0));
  const ch = [...s];
  const f = [{ line: 0, say: `A permutation of "${p}" is any order of its letters, so we need a window of length ${m} with exactly the same letter counts.`, views: [win(ch, 0, m - 1, 's2'), vars({ need: showMap(need), window: showMap(w) })] }];
  if (s.length < m) {
    f.push({ line: 6, say: 's2 is shorter than p, so it cannot contain it.', views: [text('false')] });
    return f;
  }
  if (same()) {
    f.push({ line: 1, say: 'The very first window matches!', views: [win(ch, 0, m - 1, 's2'), text('true')] });
    return f;
  }
  let asked = false;
  for (let r = m; r < s.length; r += 1) {
    const out = s[r - m];
    w.set(s[r], (w.get(s[r]) || 0) + 1);
    w.set(out, w.get(out) - 1);
    const ok = same();
    const frame = { line: 5, say: `"${s[r]}" comes in, "${out}" leaves. Window "${s.slice(r - m + 1, r + 1)}": ${ok ? 'counts match!' : 'counts differ.'}`, views: [win(ch, r - m + 1, r, 's2', { [r]: 'new', [r - m]: 'dim' }), vars({ need: showMap(need), window: showMap(w) })] };
    if (!asked && ok) {
      asked = true;
      frame.say = `"${s[r]}" comes in, "${out}" leaves. Window "${s.slice(r - m + 1, r + 1)}".`;
      frame.ask = { q: `need = ${showMap(need)}, window = ${showMap(w)}. Is this window a permutation of "${p}"?`, options: opts('yes', 'no'), answer: 'yes', why: 'Same letters with the same counts, just in a different order.' };
    }
    f.push(frame);
    if (ok) {
      f.push({ line: 5, say: 'Found one. Return true.', views: [text('true')] });
      return f;
    }
  }
  f.push({ line: 6, say: 'No window matched.', views: [text('false')] });
  return f;
}
function parsePerm(t) {
  const [a, b, extra] = t.split('|').map((x) => (x || '').trim());
  if (extra !== undefined || !/^[a-z]{1,4}$/.test(a || '') || !/^[a-z]{1,10}$/.test(b || '')) return { ok: false, error: 'A short word (1-4 letters) | a longer word (up to 10), like: ab | eidbaooo' };
  return { ok: true, value: { p: a, s: b } };
}

const ONES_CODE = ['l = zeros = best = 0', 'for r in range(len(nums)):', '    if nums[r] == 0: zeros += 1', '    while zeros > k:', '        if nums[l] == 0: zeros -= 1', '        l += 1', '    best = max(best, r - l + 1)'];
function simulateOnes({ nums, k }) {
  let l = 0;
  let zeros = 0;
  let best = 0;
  const f = [{ line: 0, say: `Flipping up to k = ${k} zeros means: find the longest window with at most ${k} zeros in it.`, views: [arr(nums, { label: `nums (k = ${k})` }), vars({ zeros, best })] }];
  let asked = false;
  for (let r = 0; r < nums.length; r += 1) {
    if (nums[r] === 0) zeros += 1;
    if (!asked && zeros > k) {
      asked = true;
      f.push({ line: 3, say: `nums[${r}] is a zero. The window now holds ${zeros} zeros.`, views: [win(nums, l, r, `nums (k = ${k})`, { [r]: 'bad' }), vars({ zeros })], ask: { q: `We may flip only ${k}. What happens next?`, options: opts('l moves right until a zero leaves', 'r moves back', 'the answer is final'), answer: 'l moves right until a zero leaves', why: 'Shrink from the left; once a zero leaves, the window is valid again.' } });
    }
    while (zeros > k) {
      if (nums[l] === 0) zeros -= 1;
      f.push({ line: 5, say: `Too many zeros. Drop nums[${l}] = ${nums[l]} from the left.`, views: [win(nums, l + 1, r, `nums (k = ${k})`, { [l]: 'dim' }), vars({ zeros })] });
      l += 1;
    }
    best = Math.max(best, r - l + 1);
    f.push({ line: 6, say: `Window ${l}..${r} has ${zeros} zero${zeros === 1 ? '' : 's'}, length ${r - l + 1}. best = ${best}.`, views: [win(nums, l, r, `nums (k = ${k})`, { [r]: 'new' }), vars({ zeros, best })] });
  }
  f.push({ line: 6, say: `Longest run of 1s with at most ${k} flips: ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

// ---------- Day 11 ----------

const FRUIT_CODE = ['basket = {}; l = best = 0', 'for r in range(len(fruits)):', '    basket[fruits[r]] = basket.get(fruits[r], 0) + 1', '    while len(basket) > 2:                 # 3 kinds: shrink', '        basket[fruits[l]] -= 1', '        if basket[fruits[l]] == 0: del basket[fruits[l]]', '        l += 1', '    best = max(best, r - l + 1)'];
function simulateFruit(fruits) {
  const b = new Map();
  let l = 0;
  let best = 0;
  const f = [{ line: 0, say: 'Two baskets, each holds one kind of fruit. That means: the longest window with at most 2 different values. The map counts each kind inside the window.', views: [arr(fruits, { label: 'fruits' })] }];
  let asked = false;
  for (let r = 0; r < fruits.length; r += 1) {
    b.set(fruits[r], (b.get(fruits[r]) || 0) + 1);
    if (!asked && b.size > 2) {
      asked = true;
      f.push({ line: 3, say: `Fruit ${fruits[r]} added: the window now has ${b.size} kinds.`, views: [win(fruits, l, r, 'fruits', { [r]: 'bad' }), vars({ basket: showMap(b) })], ask: { q: 'When can we stop shrinking from the left?', options: opts('when a kind\'s count drops to 0', 'after removing one fruit', 'never'), answer: 'when a kind\'s count drops to 0', why: 'A kind leaves the window only when its count reaches 0. Then we delete it from the map and are back to 2 kinds.' } });
    }
    while (b.size > 2) {
      const x = fruits[l];
      b.set(x, b.get(x) - 1);
      if (b.get(x) === 0) b.delete(x);
      f.push({ line: 5, say: `Drop fruit ${x} from the left.${b.has(x) ? '' : ` No ${x} left in the window, remove that kind.`}`, views: [win(fruits, l + 1, r, 'fruits', { [l]: 'dim' }), vars({ basket: showMap(b) })] });
      l += 1;
    }
    best = Math.max(best, r - l + 1);
    f.push({ line: 7, say: `Window ${l}..${r}: ${b.size} kind${b.size === 1 ? '' : 's'}, ${r - l + 1} fruits. best = ${best}.`, views: [win(fruits, l, r, 'fruits', { [r]: 'new' }), vars({ basket: showMap(b), best })] });
  }
  f.push({ line: 7, say: `Most fruit you can pick: ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

const MINLEN_CODE = ['l = total = 0; best = inf', 'for r in range(len(nums)):', '    total += nums[r]', '    while total >= target:            # valid: try shorter', '        best = min(best, r - l + 1)', '        total -= nums[l]; l += 1', 'return 0 if best == inf else best'];
function simulateMinLen({ nums, k: target }) {
  let l = 0;
  let total = 0;
  let best = Infinity;
  const show = () => (best === Infinity ? '∞' : best);
  const f = [{ line: 0, say: `Find the SHORTEST window with sum >= ${target}. This time we shrink while the window is still valid, recording the length each time.`, views: [arr(nums, { label: `nums (target = ${target})` }), vars({ total, best: show() })] }];
  let asked = false;
  for (let r = 0; r < nums.length; r += 1) {
    total += nums[r];
    f.push({ line: 2, say: `Add ${nums[r]}: total = ${total}.`, views: [win(nums, l, r, `nums (target = ${target})`, { [r]: 'new' }), vars({ total, best: show() })] });
    while (total >= target) {
      best = Math.min(best, r - l + 1);
      if (!asked) {
        asked = true;
        f.push({ line: 4, say: `total ${total} >= ${target}: valid, length ${r - l + 1}.`, views: [win(nums, l, r, `nums (target = ${target})`), vars({ total, best: show() })], ask: { q: 'The window is valid. What do we try next?', options: opts('remove from the left to find a shorter one', 'add more on the right', 'stop, this is the answer'), answer: 'remove from the left to find a shorter one', why: 'We want the shortest window, so keep shrinking while the sum is still big enough.' } });
      }
      total -= nums[l];
      f.push({ line: 5, say: `best = ${show()}. Drop ${nums[l]} from the left: total = ${total}.`, views: [win(nums, l + 1, r, `nums (target = ${target})`, { [l]: 'dim' }), vars({ total, best: show() })] });
      l += 1;
    }
  }
  f.push({ line: 6, say: best === Infinity ? 'No window reaches the target: answer 0.' : `Shortest length: ${best}. Each element enters once and leaves once: O(n).`, views: [text(`Answer: ${best === Infinity ? 0 : best}`)] });
  return f;
}

const PROD_CODE = ['l = 0; prod = 1; count = 0', 'for r in range(len(nums)):', '    prod *= nums[r]', '    while prod >= k and l <= r:', '        prod //= nums[l]; l += 1', '    count += r - l + 1        # windows ending at r'];
function simulateProduct({ nums, k }) {
  let l = 0;
  let prod = 1;
  let count = 0;
  const f = [{ line: 0, say: `Count the subarrays with product < ${k}. Key trick: if window l..r is valid, then every window ending at r that starts at l or later is valid too. That is r - l + 1 windows.`, views: [arr(nums, { label: `nums (k = ${k})` }), vars({ prod, count })] }];
  let asked = false;
  for (let r = 0; r < nums.length; r += 1) {
    prod *= nums[r];
    while (prod >= k && l <= r) {
      f.push({ line: 4, say: `product ${prod} >= ${k}: drop ${nums[l]} from the left.`, views: [win(nums, l + 1, r, `nums (k = ${k})`, { [l]: 'dim' }), vars({ prod: prod / nums[l], count })] });
      prod /= nums[l];
      l += 1;
    }
    const add = r - l + 1;
    if (!asked && add >= 2) {
      asked = true;
      f.push({ line: 5, say: `Window ${l}..${r} is valid (product ${prod}).`, views: [win(nums, l, r, `nums (k = ${k})`), vars({ prod, count })], ask: { q: `How many valid subarrays END at index ${r}?`, options: opts(add, 1, add + 1, r + 1), answer: String(add), why: `They start at ${l}, ${l + 1}, ..., ${r}: that is r - l + 1 = ${add} subarrays.` } });
    }
    count += add;
    f.push({ line: 5, say: `${add} new subarray${add === 1 ? '' : 's'} end at ${r}. count = ${count}.`, views: [win(nums, l, r, `nums (k = ${k})`, { [r]: 'new' }), vars({ prod, count })] });
  }
  f.push({ line: 5, say: `Total: ${count} subarrays with product < ${k}.`, views: [text(`Answer: ${count}`)] });
  return f;
}

// ---------- Day 12 ----------

const MINWIN_CODE = ['need = Counter(t); missing = len(t)', 'l = 0; best = ""', 'for r, c in enumerate(s):', '    if need[c] > 0: missing -= 1', '    need[c] -= 1', '    while missing == 0:                 # window has everything', '        best = shorter of best, s[l:r+1]', '        need[s[l]] += 1', '        if need[s[l]] > 0: missing += 1', '        l += 1'];
function simulateMinWindow({ s, t }) {
  const need = new Map();
  [...t].forEach((c) => need.set(c, (need.get(c) || 0) + 1));
  let missing = t.length;
  let l = 0;
  let best = '';
  const ch = [...s];
  const f = [{ line: 0, say: `need[c] = how many more of letter c the window still needs. missing = how many letters of "${t}" are still missing in total (${missing}).`, views: [arr(ch, { label: 's' }), vars({ need: showMap(need), missing })] }];
  let asked = false;
  for (let r = 0; r < ch.length; r += 1) {
    const c = ch[r];
    const useful = (need.get(c) || 0) > 0;
    if (useful) missing -= 1;
    need.set(c, (need.get(c) || 0) - 1);
    f.push({ line: 4, say: `"${c}" comes in. ${useful ? `We needed it: missing = ${missing}.` : 'Not needed (or we already have enough).'}`, views: [win(ch, l, r, 's', { [r]: useful ? 'new' : 'current' }), vars({ missing, best: `"${best}"` })] });
    while (missing === 0) {
      const cand = s.slice(l, r + 1);
      if (!best || cand.length < best.length) best = cand;
      if (!asked) {
        asked = true;
        f.push({ line: 6, say: `missing = 0: "${cand}" contains every letter of "${t}".`, views: [win(ch, l, r, 's'), vars({ missing, best: `"${best}"` })], ask: { q: 'We have a valid window. What now?', options: opts('shrink from the left while it stays valid', 'return it immediately', 'grow r further'), answer: 'shrink from the left while it stays valid', why: 'A shorter valid window may exist inside it, so drop letters from the left until one we need is gone.' } });
      }
      const out = ch[l];
      need.set(out, need.get(out) + 1);
      if (need.get(out) > 0) missing += 1;
      f.push({ line: 8, say: `best = "${best}". Drop "${out}" from the left.${need.get(out) > 0 ? ` That was a needed letter: missing = ${missing}, stop shrinking.` : ''}`, views: [win(ch, l + 1, r, 's', { [l]: 'dim' }), vars({ missing, best: `"${best}"` })] });
      l += 1;
    }
  }
  f.push({ line: 2, say: best ? `The smallest window is "${best}".` : 'No window contains all the letters.', views: [text(`Answer: "${best}"`)] });
  return f;
}
function parseMinWin(t) {
  const [a, b, extra] = t.split('|').map((x) => (x || '').trim());
  if (extra !== undefined || !/^[A-Za-z]{1,12}$/.test(a || '') || !/^[A-Za-z]{1,4}$/.test(b || '')) return { ok: false, error: 'A text (up to 12 letters) | the letters to cover (up to 4), like: ADOBECODEBANC | ABC' };
  return { ok: true, value: { s: a, t: b } };
}

const DEQUE_CODE = ['dq = deque()                     # indexes, values decreasing', 'for r, x in enumerate(nums):', '    while dq and nums[dq[-1]] <= x: dq.pop()   # smaller ones are useless', '    dq.append(r)', '    if dq[0] <= r - k: dq.popleft()            # fell out of the window', '    if r >= k - 1: out.append(nums[dq[0]])     # front = max'];
function simulateDeque({ nums, k }) {
  const dq = [];
  const out = [];
  const dqView = () => arr(dq.map((i) => nums[i]), { label: 'deque (values; front on the left)', showIndex: false, marks: dq.length ? { 0: 'new' } : {} });
  const f = [{ line: 0, say: `The deque keeps indexes whose values are DECREASING. The front is always the biggest value in the window of size ${k}.`, views: [arr(nums, { label: `nums (k = ${k})` }), dqView()] }];
  let asked = false;
  nums.forEach((x, r) => {
    let popped = 0;
    while (dq.length && nums[dq[dq.length - 1]] <= x) {
      dq.pop();
      popped += 1;
    }
    if (!asked && popped > 0) {
      asked = true;
      f.push({ line: 2, say: `${x} arrives.`, views: [win(nums, Math.max(0, r - k + 1), r, `nums (k = ${k})`, { [r]: 'new' })], ask: { q: `Why can we throw away the smaller values before ${x}?`, options: opts(`${x} is bigger and stays longer`, 'they are duplicates', 'to save time only'), answer: `${x} is bigger and stays longer`, why: `${x} is newer, so it stays in the window at least as long, and it is at least as big. The older smaller values can never be the maximum again.` } });
    }
    dq.push(r);
    f.push({ line: 3, say: `${x} arrives. ${popped ? `It removed ${popped} smaller value${popped === 1 ? '' : 's'} from the back. ` : ''}Add it at the back.`, views: [win(nums, Math.max(0, r - k + 1), r, `nums (k = ${k})`, { [r]: 'new' }), dqView()] });
    if (dq[0] <= r - k) {
      const gone = dq.shift();
      f.push({ line: 4, say: `Index ${gone} is outside the window now: remove it from the front.`, views: [win(nums, r - k + 1, r, `nums (k = ${k})`), dqView()] });
    }
    if (r >= k - 1) {
      out.push(nums[dq[0]]);
      f.push({ line: 5, say: `Window ${r - k + 1}..${r}: the max is the front, ${nums[dq[0]]}.`, views: [win(nums, r - k + 1, r, `nums (k = ${k})`, { [dq[0]]: 'new' }), dqView(), vars({ out: `[${out.join(', ')}]` })] });
    }
  });
  f.push({ line: 5, say: `Every index enters and leaves the deque at most once: O(n).`, views: [text(`[${out.join(', ')}]`)] });
  return f;
}

// ---------- syntax ----------

const SYN_WINDOW = {
  type: 'syntax',
  title: 'The variable-window template in your language',
  body: 'Almost every "longest / shortest window" problem fits this shape. Only the three marked parts change.',
  code: {
    py: ['l = 0', 'best = 0', 'for r in range(len(s)):', '    add s[r] to the window            # 1. grow', '    while the window is not valid:', '        remove s[l] from the window   # 2. shrink', '        l += 1', '    best = max(best, r - l + 1)       # 3. record'],
    java: ['int l = 0, best = 0;', 'for (int r = 0; r < s.length(); r++) {', '    // 1. add s.charAt(r) to the window', '    while (/* window is not valid */) {', '        // 2. remove s.charAt(l)', '        l++;', '    }', '    best = Math.max(best, r - l + 1);   // 3. record', '}'],
    cpp: ['int l = 0, best = 0;', 'for (int r = 0; r < s.size(); r++) {', '    // 1. add s[r] to the window', '    while (/* window is not valid */) {', '        // 2. remove s[l]', '        l++;', '    }', '    best = max(best, r - l + 1);        // 3. record', '}'],
    js: ['let l = 0, best = 0;', 'for (let r = 0; r < s.length; r++) {', '    // 1. add s[r] to the window', '    while (/* window is not valid */) {', '        // 2. remove s[l]', '        l++;', '    }', '    best = Math.max(best, r - l + 1);   // 3. record', '}'],
  },
  notes: {
    py: { 4: 'A `while`, not an `if`: sometimes several letters must leave.', 7: 'The window s[l..r] has r - l + 1 letters.' },
    java: { 1: '`s.length()` with brackets for a String.', 3: 'A `while`, not an `if`: sometimes several letters must leave.' },
    cpp: { 3: 'A `while`, not an `if`: sometimes several letters must leave.', 7: '`max` comes from `<algorithm>`.' },
    js: { 3: 'A `while`, not an `if`: sometimes several letters must leave.' },
  },
};

const SYN_DEQUE = {
  type: 'syntax',
  title: 'A deque in your language',
  body: 'A **deque** (double-ended queue) lets you add and remove at both ends in O(1).',
  code: {
    py: ['from collections import deque', 'dq = deque()', 'dq.append(x); dq.pop()          # back', 'dq.appendleft(x); dq.popleft()  # front', 'dq[0], dq[-1]                   # look at front / back'],
    java: ['Deque<Integer> dq = new ArrayDeque<>();', 'dq.offerLast(x); dq.pollLast();    // back', 'dq.offerFirst(x); dq.pollFirst();  // front', 'dq.peekFirst(); dq.peekLast();     // look'],
    cpp: ['deque<int> dq;', 'dq.push_back(x); dq.pop_back();    // back', 'dq.push_front(x); dq.pop_front();  // front', 'dq.front(); dq.back();             // look'],
    js: ['// JS has no built-in deque. Use an array and a head index:', 'const dq = []; let head = 0;', 'dq.push(x); dq.pop();               // back', 'dq[head]; head++;                   // front: look / remove', '// (dq.shift() works too, but it is O(n))'],
  },
  notes: {
    py: { 2: 'Do not use a list with `pop(0)`: that is O(n).' },
    java: { 0: '`ArrayDeque` is faster than `LinkedList` for this.' },
    cpp: { 0: 'From `<deque>`; the judge includes it.' },
    js: { 3: 'Moving `head` forward "removes" from the front in O(1).' },
  },
};

// ---------- the lesson ----------

const FIXED = P('A window that slides', [
  {
    type: 'story',
    title: 'The view from a train window',
    body: [
      'From a train window you always see exactly 3 houses. As the train moves one step, one new house appears on the right and one disappears on the left. You never look at all 3 again from scratch.',
      'A **sliding window** is a range of the array, l..r, that moves along. Keeping a running total (or counts) of what is inside lets each step cost O(1) instead of O(k).',
      'Use it when the question says **subarray** or **substring** (contiguous!) and asks for the best / longest / shortest one.',
    ],
    views: [arr([1, 12, -5, -6, 50, 3], { label: 'nums', marks: markRange(1, 3, 'current'), pointers: { l: 1, r: 3 } })],
    note: 'add the new, drop the old',
  },
  {
    type: 'dryrun',
    title: 'Dry run: best average of k in a row',
    intro: 'A fixed window of size k. Try your own numbers and k, like `5 1 3 8 2 | 2`.',
    code: FIXED_CODE,
    simulate: simulateFixed,
    input: { nums: [1, 12, -5, -6, 50, 3], k: 4 },
    inputLabel: 'numbers | k',
    parseInput: (t) => {
      const r = parseListAndNumber(t, { minLen: 1, maxLen: 9 }, { min: 1, max: 9 });
      return r.ok && r.value.k > r.value.nums.length ? { ok: false, error: 'k cannot be more than the number of numbers.' } : r;
    },
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: best time to buy and sell',
    intro: 'Not quite a window, but the same "carry what you need as you walk" idea: remember the cheapest day so far, and check the profit of selling today.',
    code: STOCK_CODE,
    simulate: simulateStock,
    input: [7, 1, 5, 3, 6, 4],
    inputLabel: 'Prices',
    parseInput: (t) => parseList(t, { min: 0, max: 99, maxLen: 9 }),
    formatInput: listText,
  },
]);

const VARIABLE = P('A window that grows and shrinks', [
  {
    type: 'explain',
    title: 'Grow right, shrink left',
    body: [
      'When the window size is not fixed, use two rules: **r always moves right** (grow), and **l moves right only when the window breaks a rule** (shrink).',
      'Both pointers only ever move forward, so each element is added once and removed once: O(n), even with the `while` inside the `for`.',
      'The question to ask yourself: **what must be true about a valid window, and what do I store to check it fast?** (a set, a count map, a sum, a number of zeros...)',
    ],
    views: [arr(['a', 'b', 'c', 'a', 'b', 'c', 'b', 'b'], { label: 's', marks: markRange(1, 3, 'current'), pointers: { l: 1, r: 3 } })],
  },
  SYN_WINDOW,
  {
    type: 'dryrun',
    title: 'Dry run: longest substring without repeats',
    intro: 'The window keeps a set of its letters. Try `bbbbb` and `pwwkew`.',
    code: NOREP_CODE,
    simulate: simulateNoRepeat,
    input: 'abcabcbb',
    inputLabel: 'A word (lowercase, up to 12 letters)',
    parseInput: (t) => parseWord(t, { maxLen: 12 }),
    formatInput: (v) => v,
  },
  {
    type: 'mistake',
    title: '`if` instead of `while` when shrinking',
    body: [
      'Shrinking once is not always enough. In "abba", when the second "a" arrives, the old "a" is two letters back; removing only one letter leaves a repeat inside.',
      'Shrink with a `while` until the window is valid again.',
    ],
    wrong: ['if s[r] in seen:', '    seen.remove(s[l]); l += 1'],
    right: ['while s[r] in seen:', '    seen.remove(s[l]); l += 1'],
  },
]);

const VALID = P('What makes a window valid?', [
  {
    type: 'explain',
    title: 'Track the right thing',
    body: [
      'Each problem has its own rule for a valid window. Today\'s three:',
      '**Character replacement:** a window can become one letter if (length - count of its most common letter) <= k.',
      '**Permutation in string:** a window of fixed length len(p) whose letter counts equal p\'s counts.',
      '**Max consecutive ones:** a window with at most k zeros.',
    ],
    code: ['valid  <=>  (r - l + 1) - top <= k      # replacement', 'valid  <=>  window counts == need       # permutation', 'valid  <=>  zeros <= k                  # ones III'],
  },
  {
    type: 'dryrun',
    title: 'Dry run: longest repeating character replacement',
    intro: 'Try `AABABBA | 1` and `ABAB | 2`.',
    code: REPLACE_CODE,
    simulate: simulateReplace,
    input: { s: 'AABABBA', k: 1 },
    inputLabel: 'CAPITAL letters | k',
    parseInput: parseWordK,
    formatInput: (v) => `${v.s} | ${v.k}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: permutation in a string',
    intro: 'A fixed window of length len(p) slides over s2, keeping letter counts. Try `ab | eidboaoo` (no match).',
    code: PERM_CODE,
    simulate: simulatePerm,
    input: { p: 'ab', s: 'eidbaooo' },
    inputLabel: 'p | s2',
    parseInput: parsePerm,
    formatInput: (v) => `${v.p} | ${v.s}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: max consecutive ones with k flips',
    code: ONES_CODE,
    simulate: simulateOnes,
    input: { nums: [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k: 2 },
    inputLabel: '0s and 1s | k',
    parseInput: (t) => parseListAndNumber(t, { min: 0, max: 1, maxLen: 12 }, { min: 0, max: 5 }),
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
]);

const SHORTEST_COUNT = P('Shortest windows and counting windows', [
  {
    type: 'dryrun',
    title: 'Dry run: at most two kinds of fruit',
    intro: 'The window may hold at most 2 different values. A map counts each kind; when a third kind arrives, shrink until one kind disappears.',
    code: FRUIT_CODE,
    simulate: simulateFruit,
    input: [1, 2, 3, 2, 2, 1, 1],
    inputLabel: 'Fruit types (0 to 9)',
    parseInput: (t) => parseList(t, { min: 0, max: 9, maxLen: 10 }),
    formatInput: listText,
  },
  {
    type: 'dryrun',
    title: 'Dry run: shortest subarray with sum >= target',
    intro: 'For "shortest", record the answer INSIDE the shrinking loop, while the window is still valid.',
    code: MINLEN_CODE,
    simulate: simulateMinLen,
    input: { nums: [2, 3, 1, 2, 4, 3], k: 7 },
    inputLabel: 'positive numbers | target',
    parseInput: (t) => parseListAndNumber(t, { min: 1, max: 20, maxLen: 9 }, { min: 1, max: 99 }),
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'dryrun',
    title: 'Dry run: counting subarrays with product < k',
    intro: 'To COUNT windows, add r - l + 1 at every r: the number of valid windows that end at r.',
    code: PROD_CODE,
    simulate: simulateProduct,
    input: { nums: [10, 5, 2, 6], k: 100 },
    inputLabel: 'positive numbers | k',
    parseInput: (t) => parseListAndNumber(t, { min: 1, max: 20, maxLen: 8 }, { min: 1, max: 999 }),
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'mistake',
    title: 'Sliding windows need positive numbers for sums',
    body: [
      '"Shrink when the sum is too big" only works if adding makes the sum bigger and removing makes it smaller. With **negative numbers** that breaks: removing a negative makes the sum bigger.',
      'If the array can contain negatives and the question is about sums, use **prefix sums with a hash map** instead (Days 13-14).',
    ],
    wrong: ['# nums = [2, -1, 2], target = 3', '# a window solution misses [2, -1, 2]'],
    right: ['# negatives present -> prefix sum + hash map'],
  },
]);

const HARD = P('Harder windows', [
  {
    type: 'dryrun',
    title: 'Dry run: minimum window substring',
    intro: 'Find the shortest part of s that contains every letter of t (with counts). `missing` makes the "is it valid?" check O(1). Try `ADOBECODEBANC | ABC`.',
    code: MINWIN_CODE,
    simulate: simulateMinWindow,
    input: { s: 'ADOBECODEBANC', t: 'ABC' },
    inputLabel: 's | t',
    parseInput: parseMinWin,
    formatInput: (v) => `${v.s} | ${v.t}`,
  },
  SYN_DEQUE,
  {
    type: 'dryrun',
    title: 'Dry run: sliding window maximum',
    intro: 'A **monotonic deque** keeps only values that could still become the maximum. Try `1 3 -1 -3 5 3 6 7 | 3`.',
    code: DEQUE_CODE,
    simulate: simulateDeque,
    input: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
    inputLabel: 'numbers | k',
    parseInput: (t) => {
      const r = parseListAndNumber(t, { minLen: 1, maxLen: 9 }, { min: 1, max: 9 });
      return r.ok && r.value.k > r.value.nums.length ? { ok: false, error: 'k cannot be more than the number of numbers.' } : r;
    },
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'explain',
    title: '"Exactly k" = "at most k" minus "at most k - 1"',
    body: [
      'Windows with EXACTLY k odd numbers are hard to slide: adding an even number keeps it at k, so it is not clear when to shrink.',
      'But "at most k" is easy (it is the usual template, counting r - l + 1 at each step). And every window with exactly k is counted in at-most(k) but not in at-most(k - 1).',
      'So **exactly(k) = atMost(k) - atMost(k - 1)**. This trick solves Count Number of Nice Subarrays and many "exactly k distinct" problems.',
    ],
    code: ['def at_most(k):', '    l = odd = count = 0', '    for r in range(len(nums)):', '        odd += nums[r] % 2', '        while odd > k: odd -= nums[l] % 2; l += 1', '        count += r - l + 1', '    return count', '', 'return at_most(k) - at_most(k - 1)'],
  },
  {
    type: 'quiz',
    title: 'Quick check',
    ask: { q: 'atMost(2) = 10 and atMost(1) = 6. How many windows have exactly 2?', options: opts(4, 16, 6, 10), answer: '4', why: 'Exactly 2 = at most 2 minus at most 1 = 10 - 6 = 4.' },
  },
]);

export default {
  id: 'sliding-window',
  days: {
    9: [FIXED, VARIABLE],
    10: [VALID],
    11: [SHORTEST_COUNT],
    12: [HARD],
  },
  uses: {
    'maximum-average-subarray-i': 'a fixed window with a running sum',
    'best-time-to-buy-and-sell-stock': 'cheapest price so far',
    'longest-substring-without-repeating-characters': 'grow right, shrink left with a set',
    'longest-repeating-character-replacement': 'length - top <= k',
    'permutation-in-string': 'a fixed window of letter counts',
    'max-consecutive-ones-iii': 'at most k zeros in the window',
    'fruit-into-baskets': 'at most 2 kinds, a count map',
    'minimum-size-subarray-sum': 'shrink while valid, record inside',
    'subarray-product-less-than-k': 'count r - l + 1 windows',
    'minimum-window-substring': 'need counts + missing',
    'sliding-window-maximum': 'a monotonic deque',
    'count-number-of-nice-subarrays': 'exactly k = atMost(k) - atMost(k - 1)',
  },
};
