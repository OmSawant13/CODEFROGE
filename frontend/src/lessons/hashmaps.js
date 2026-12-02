/*
 * Lesson: Hashmaps and sets (3 LPA, plan Day 5).
 * What a hash map is and why lookups are fast, counting, choosing a key, and top-k by frequency.
 */
import { P, arr, vars, text, grid, opts, parseList, parseListAndNumber, listText } from './_kit.js';

// ---------- dry runs ----------

const HASH_CODE = ['buckets = [[] for _ in range(5)]', 'for key in keys:', '    b = key % 5               # the hash: which bucket', '    buckets[b].append(key)', '', 'b = 12 % 5                    # lookup: go straight there'];
function bucketsView(buckets, hi) {
  return grid(buckets.map((b) => (b.length ? b : ['·'])), { label: 'buckets', rowLabels: ['0', '1', '2', '3', '4'], marks: hi ? { [hi]: 'new' } : {} });
}
function simulateHash(keys) {
  const buckets = [[], [], [], [], []];
  const f = [{ line: 0, say: 'A hash map keeps 5 buckets (real ones keep many more). The hash function turns a key into a bucket number; here it is key % 5.', views: [arr(keys, { label: 'keys to store' }), bucketsView(buckets)] }];
  let asked = false;
  keys.forEach((k, i) => {
    const b = ((k % 5) + 5) % 5;
    if (!asked && i === 1) {
      asked = true;
      f.push({ line: 2, say: `Next key: ${k}.`, views: [arr(keys, { label: 'keys to store', marks: { [i]: 'current' } }), bucketsView(buckets)], ask: { q: `${k} % 5 = ? Which bucket does ${k} go into?`, options: opts(b, (b + 1) % 5, (b + 2) % 5, (b + 4) % 5), answer: String(b), why: `${k} divided by 5 leaves ${b}, so it goes into bucket ${b}.` } });
    }
    buckets[b].push(k);
    f.push({ line: 3, say: `${k} % 5 = ${b}, so ${k} goes into bucket ${b}.`, views: [arr(keys, { label: 'keys to store', marks: { [i]: 'current' } }), bucketsView(buckets, `${b},${buckets[b].length - 1}`)] });
  });
  const has12 = buckets[2].includes(12);
  f.push({ line: 5, say: `To find 12 we do not search everything: 12 % 5 = 2, so we only look inside bucket 2 (${buckets[2].length} item${buckets[2].length === 1 ? '' : 's'}). ${has12 ? 'Found it.' : '12 is not there.'} With many buckets each one holds about 1 item, so a lookup is about one step: O(1).`, views: [bucketsView(buckets, has12 ? `2,${buckets[2].indexOf(12)}` : undefined), text(has12 ? '12 found' : '12 not stored')] });
  return f;
}

const COUNT_CODE = ['count = {}', 'for ch in s:', '    count[ch] = count.get(ch, 0) + 1', 'for ch in t:', '    count[ch] = count.get(ch, 0) - 1', 'return all(v == 0 for v in count.values())'];
const showCount = (m) => `{${[...m.entries()].map(([k, v]) => `${k}: ${v}`).join(', ')}}`;
function simulateCount({ s, t }) {
  const m = new Map();
  const f = [{ line: 0, say: `Anagrams use exactly the same letters the same number of times. Add 1 for every letter of "${s}", subtract 1 for every letter of "${t}". Anagrams end with every count at 0.`, views: [arr([...s], { label: 's' }), arr([...t], { label: 't' }), vars({ count: '{}' })] }];
  let asked = false;
  [...s].forEach((ch, i) => {
    const before = m.get(ch) || 0;
    if (!asked && before > 0) {
      asked = true;
      f.push({ line: 2, say: `ch = "${ch}" again.`, views: [arr([...s], { label: 's', marks: { [i]: 'current' } }), vars({ count: showCount(m) })], ask: { q: `count["${ch}"] is ${before}. What is it after this line?`, options: opts(before + 1, before, 1, 0), answer: String(before + 1), why: `get("${ch}", 0) returns ${before}, plus 1 is ${before + 1}.` } });
    }
    m.set(ch, before + 1);
    f.push({ line: 2, say: `"${ch}": ${before} + 1 = ${before + 1}.`, views: [arr([...s], { label: 's', marks: { [i]: 'current' } }), vars({ count: showCount(m) })] });
  });
  [...t].forEach((ch, i) => {
    const before = m.get(ch) || 0;
    m.set(ch, before - 1);
    f.push({ line: 4, say: `"${ch}" from t: ${before} - 1 = ${before - 1}.`, views: [arr([...t], { label: 't', marks: { [i]: before - 1 < 0 ? 'bad' : 'current' } }), vars({ count: showCount(m) })] });
  });
  const ok = [...m.values()].every((v) => v === 0);
  f.push({ line: 5, say: ok ? 'Every count is 0: same letters, same amounts. Anagram!' : 'Some count is not 0, so the letters differ. Not an anagram.', views: [vars({ count: showCount(m) }), text(ok ? 'true' : 'false')] });
  return f;
}
function parseTwoWords(t) {
  const [a, b, extra] = t.split('|').map((x) => (x || '').trim());
  const re = /^[a-z]{1,8}$/;
  if (extra !== undefined || !re.test(a || '') || !re.test(b || '')) return { ok: false, error: 'Two words of 1-8 lowercase letters, like: listen | silent' };
  return { ok: true, value: { s: a, t: b } };
}

const GROUP_CODE = ['groups = {}', 'for w in words:', '    key = "".join(sorted(w))', '    groups.setdefault(key, []).append(w)', 'return list(groups.values())'];
function simulateGroup(words) {
  const g = new Map();
  const show = () => [...g.entries()].map(([k, ws]) => `${k}: [${ws.join(', ')}]`);
  const f = [{ line: 0, say: 'We need a KEY that is the same for all anagrams. Sorting the letters works: "eat", "tea" and "ate" all become "aet".', views: [arr(words, { label: 'words', showIndex: false }), text('groups = {}')] }];
  let asked = false;
  words.forEach((w, i) => {
    const key = [...w].sort().join('');
    if (!asked && i === 1) {
      asked = true;
      f.push({ line: 2, say: `w = "${w}".`, views: [arr(words, { label: 'words', showIndex: false, marks: { [i]: 'current' } })], ask: { q: `What is the key for "${w}" (its letters sorted)?`, options: opts(key, w, [...w].reverse().join(''), key.slice(1) + key[0]), answer: key, why: `Sorting the letters of "${w}" alphabetically gives "${key}".` } });
    }
    const existed = g.has(key);
    if (!existed) g.set(key, []);
    g.get(key).push(w);
    f.push({ line: 3, say: `"${w}" -> key "${key}". ${existed ? `That key already has a group: join it.` : 'New key: start a new group.'}`, views: [arr(words, { label: 'words', showIndex: false, marks: { [i]: 'current' } }), ...show().map((l) => text(l))] });
  });
  f.push({ line: 4, say: `${g.size} group${g.size === 1 ? '' : 's'}. Each word was sorted once: O(n · k log k) for n words of length k.`, views: show().map((l) => text(l)) });
  return f;
}
function parseWords(t) {
  const ws = t.trim().split(/[\s,]+/).filter(Boolean);
  if (ws.length < 1 || ws.length > 7 || ws.some((w) => !/^[a-z]{1,6}$/.test(w))) return { ok: false, error: '1 to 7 words of 1-6 lowercase letters, separated by spaces.' };
  return { ok: true, value: ws };
}

const TOPK_CODE = ['count = Counter(nums)', 'buckets = [[] for _ in range(len(nums) + 1)]', 'for x, c in count.items():', '    buckets[c].append(x)          # index = how often', 'out = []', 'for c in range(len(nums), 0, -1):', '    out += buckets[c]', '    if len(out) >= k: return out[:k]'];
function simulateTopK({ nums, k }) {
  const count = new Map();
  nums.forEach((x) => count.set(x, (count.get(x) || 0) + 1));
  const n = nums.length;
  const buckets = Array.from({ length: n + 1 }, () => []);
  const bview = (hi) => grid(buckets.map((b) => (b.length ? b : ['·'])), { label: 'buckets (row = frequency)', rowLabels: buckets.map((_, i) => String(i)), marks: hi || {} });
  const f = [{ line: 0, say: `First count every number: ${showCount(count)}.`, views: [arr(nums, { label: `nums (k = ${k})` }), vars({ count: showCount(count) })] }];
  f.push({ line: 1, say: `A number can appear at most ${n} times, so make buckets 0..${n}. Bucket c will hold the numbers that appear exactly c times. No sorting needed.`, views: [bview()] });
  let asked = false;
  for (const [x, c] of count) {
    if (!asked) {
      asked = true;
      f.push({ line: 3, say: `${x} appears ${c} time${c === 1 ? '' : 's'}.`, views: [bview(), vars({ x, c })], ask: { q: `Which bucket does ${x} go into?`, options: opts(c, x, c + 1, 0), answer: String(c), why: `The bucket number is the frequency: ${x} appears ${c} time${c === 1 ? '' : 's'}.` } });
    }
    buckets[c].push(x);
    f.push({ line: 3, say: `${x} appears ${c} time${c === 1 ? '' : 's'}: bucket ${c}.`, views: [bview({ [`${c},${buckets[c].length - 1}`]: 'new' }), vars({ x, c })] });
  }
  const out = [];
  for (let c = n; c > 0; c -= 1) {
    if (!buckets[c].length) continue;
    out.push(...buckets[c]);
    f.push({ line: 6, say: `Walk from the most frequent bucket down. Bucket ${c} gives ${buckets[c].join(', ')}. out = [${out.join(', ')}].`, views: [bview(Object.fromEntries(buckets[c].map((_, j) => [`${c},${j}`, 'current']))), vars({ out: `[${out.join(', ')}]` })] });
    if (out.length >= k) break;
  }
  f.push({ line: 7, say: `We have ${k} number${k === 1 ? '' : 's'}: [${out.slice(0, k).join(', ')}]. Counting O(n) + buckets O(n) = O(n), better than sorting.`, views: [text(`[${out.slice(0, k).join(', ')}]`)] });
  return f;
}

// ---------- syntax ----------

const SYN_MAP = {
  type: 'syntax',
  title: 'Hash maps in your language',
  code: {
    py: ['count = {}', 'count["a"] = 1                     # put', 'x = count.get("b", 0)               # get, 0 if missing', 'count["a"] = count.get("a", 0) + 1  # add 1', 'if "a" in count: ...                # has key?', 'del count["a"]                      # remove', 'for key, value in count.items():    # walk all pairs', '    print(key, value)', '', 'from collections import Counter', 'count = Counter("banana")           # {"a": 3, "n": 2, "b": 1}'],
    java: ['Map<Character, Integer> count = new HashMap<>();', 'count.put(\'a\', 1);                          // put', 'int x = count.getOrDefault(\'b\', 0);          // get, 0 if missing', 'count.put(\'a\', count.getOrDefault(\'a\', 0) + 1);', 'if (count.containsKey(\'a\')) { ... }', 'count.remove(\'a\');', 'for (Map.Entry<Character, Integer> e : count.entrySet()) {', '    System.out.println(e.getKey() + " " + e.getValue());', '}', '', 'count.merge(\'a\', 1, Integer::sum);           // add 1, shorter'],
    cpp: ['unordered_map<char, int> count;', 'count[\'a\'] = 1;                 // put', 'int x = count.count(\'b\') ? count[\'b\'] : 0;', 'count[\'a\']++;                   // add 1 (missing starts at 0)', 'if (count.count(\'a\')) { ... }', 'count.erase(\'a\');', 'for (auto& [key, value] : count) {', '    cout << key << " " << value << endl;', '}'],
    js: ['const count = new Map();', 'count.set("a", 1);                       // put', 'const x = count.get("b") ?? 0;           // get, 0 if missing', 'count.set("a", (count.get("a") ?? 0) + 1);', 'if (count.has("a")) { ... }', 'count.delete("a");', 'for (const [key, value] of count) {', '    console.log(key, value);', '}'],
  },
  notes: {
    py: { 2: '`count["b"]` would crash with KeyError if "b" is missing. `get` with a default is safe.', 9: '`Counter` counts everything in one line. Very handy in interviews.' },
    java: { 0: '`Character` and `Integer`: maps hold objects, not `char`/`int`.', 2: '`get` returns `null` when the key is missing; `getOrDefault` avoids that.', 10: '`merge` adds 1 to the old value, or puts 1 if the key is new.' },
    cpp: { 2: 'Careful: just reading `count[\'b\']` CREATES the key with value 0. Use `count()` to check without creating.', 3: 'Because missing keys start at 0, `count[c]++` is the usual way to count.', 6: '`auto& [key, value]` unpacks each pair (C++17).' },
    js: { 2: '`get` gives `undefined` for a missing key; `?? 0` turns that into 0.', 6: 'A `Map` walks its keys in the order they were added.' },
  },
};

const SYN_KEY = {
  type: 'syntax',
  title: 'Making a key from a word',
  body: 'To group anagrams, sort the letters and use the result as the key. The key must be a **string** (or another value that compares by content).',
  code: {
    py: ['key = "".join(sorted(w))          # "tea" -> "aet"', 'groups.setdefault(key, []).append(w)', '', '# a list cannot be a key, a tuple can:', 'key2 = tuple(counts)'],
    java: ['char[] letters = w.toCharArray();', 'Arrays.sort(letters);', 'String key = new String(letters);   // "tea" -> "aet"', 'groups.computeIfAbsent(key, x -> new ArrayList<>()).add(w);'],
    cpp: ['string key = w;', 'sort(key.begin(), key.end());        // "tea" -> "aet"', 'groups[key].push_back(w);            // creates the group if new'],
    js: ['const key = [...w].sort().join("");  // "tea" -> "aet"', 'if (!groups.has(key)) groups.set(key, []);', 'groups.get(key).push(w);'],
  },
  notes: {
    py: { 1: '`setdefault` returns the list for this key, creating an empty one first if needed.', 3: 'Lists can change, so Python refuses them as keys ("unhashable type").' },
    java: { 2: 'Do not use the `char[]` itself as a key: arrays compare by identity, not content.', 3: '`computeIfAbsent` creates the list the first time a key appears.' },
    cpp: { 2: 'For `unordered_map<string, vector<string>>`, `groups[key]` makes an empty vector if the key is new.' },
    js: { 0: 'Spread the string into letters, sort, join back into a string.', 1: 'An array used as a Map key would compare by identity, so always use the joined string.' },
  },
};

// ---------- the lesson ----------

const WHAT_IS = P('Hash maps: instant lookup', [
  {
    type: 'story',
    title: 'Your phone\'s contacts',
    body: [
      'You type "Riya" and her number appears instantly. Your phone does not read every contact; it jumps straight to the right place.',
      'A **hash map** (dict in Python, HashMap in Java, unordered_map in C++, Map in JS) stores **key → value** pairs, like name → number. Looking up, adding and removing take about **one step**, O(1) on average.',
      'A **hash set** is the same thing with keys only: it just answers "is this in the set?"',
    ],
    views: [vars({ '"Riya"': '98xxxx', '"Aman"': '91xxxx', '"Zoya"': '99xxxx' })],
    note: 'key -> value, in one step',
  },
  {
    type: 'dryrun',
    title: 'How it is so fast: buckets',
    intro: 'Inside, a hash map is an array of buckets. A **hash function** turns each key into a bucket number, so storing and finding both go straight to one bucket. Try your own keys (and include 12).',
    code: HASH_CODE,
    simulate: simulateHash,
    input: [12, 7, 33, 20, 17],
    inputLabel: 'Keys to store (0 to 99)',
    parseInput: (t) => parseList(t, { min: 0, max: 99, maxLen: 7 }),
    formatInput: listText,
  },
  SYN_MAP,
  {
    type: 'mistake',
    title: 'Reading a key that is not there',
    body: [
      'Every language behaves differently when the key is missing, and each one bites: Python throws **KeyError**, Java returns **null** (and `int x = null` crashes with NullPointerException), C++ **silently inserts** the key with 0, and JavaScript returns **undefined** (`undefined + 1` is NaN).',
      'Always use the "get with a default" form when counting.',
    ],
    wrong: { py: ['count[ch] += 1              # KeyError the first time'], java: ['count.put(c, count.get(c) + 1);   // NullPointerException the first time'], cpp: ['if (count[c] > 0) ...        // adds c with 0 if it was missing'], js: ['count.set(c, count.get(c) + 1);   // NaN the first time'] },
    right: { py: ['count[ch] = count.get(ch, 0) + 1'], java: ['count.put(c, count.getOrDefault(c, 0) + 1);'], cpp: ['if (count.count(c) && count[c] > 0) ...'], js: ['count.set(c, (count.get(c) ?? 0) + 1);'] },
  },
]);

const COUNTING = P('Counting with a map', [
  {
    type: 'story',
    title: 'Tally marks',
    body: [
      'A teacher counts votes by drawing a tally next to each name. One pass over the votes, and every count is known.',
      'Frequency counting with a map is the most used hash map pattern: **count[x] = count[x] + 1** for every item. Many problems become easy once you have the counts.',
    ],
    note: 'count[x] += 1',
  },
  {
    type: 'dryrun',
    title: 'Dry run: are two words anagrams?',
    intro: 'Count up with the first word, count down with the second. Try `listen | silent`, then `rat | car`.',
    code: COUNT_CODE,
    simulate: simulateCount,
    input: { s: 'anagram', t: 'nagaram' },
    inputLabel: 'word | word',
    parseInput: parseTwoWords,
    formatInput: (v) => `${v.s} | ${v.t}`,
  },
  {
    type: 'quiz',
    title: 'Quick check',
    ask: { q: 'Only lowercase letters a-z appear. What can replace the map to count them?', options: opts('an array of 26 numbers', 'a set', 'a 2D array', 'nothing, a map is required'), answer: 'an array of 26 numbers', why: 'Use index ord(ch) - ord("a") (ch - \'a\' in Java/C++). Fixed-size arrays are even faster than maps when the keys are small numbers.' },
  },
]);

const KEYS = P('Choosing a good key', [
  {
    type: 'story',
    title: 'Sorting letters into labelled trays',
    body: [
      'You want to put words that are anagrams into the same tray. What should you write on each tray? Something that is **identical for all anagrams** and **different for everything else**.',
      'Sorted letters do it: "eat", "tea" and "ate" all give "aet". That label becomes the map\'s key, and the value is the list of words in that tray.',
      'Many medium problems are really asking: **what key groups these things?**',
    ],
    note: 'same group = same key',
  },
  SYN_KEY,
  {
    type: 'dryrun',
    title: 'Dry run: grouping anagrams',
    intro: 'Watch each word find its tray. Try your own words.',
    code: GROUP_CODE,
    simulate: simulateGroup,
    input: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'],
    inputLabel: 'Words (separated by spaces)',
    parseInput: parseWords,
    formatInput: (v) => v.join(' '),
  },
  {
    type: 'mistake',
    title: 'Using a list or array as the key',
    body: [
      'Python refuses lists as keys. Java and JavaScript accept arrays but compare them by **identity**: two arrays with the same letters are still different keys, so nothing groups.',
      'Turn the key into a string (or a tuple in Python).',
    ],
    wrong: { py: ['groups[sorted(w)] = ...      # TypeError: unhashable list'], java: ['Map<char[], List<String>> groups;   // never groups anything'], cpp: ['// C++ compares strings and vectors by content, but string keys are simplest'], js: ['groups.set([...w].sort(), ...)     // a new array each time: never equal'] },
    right: { py: ['groups["".join(sorted(w))] = ...'], java: ['Map<String, List<String>> groups;  // key = new String(sortedChars)'], cpp: ['unordered_map<string, vector<string>> groups;'], js: ['groups.set([...w].sort().join(""), ...)'] },
  },
]);

const TOP_K = P('Top K: most frequent first', [
  {
    type: 'explain',
    title: 'Count, then rank without sorting',
    body: [
      'To find the k most frequent numbers, first count them with a map. Then we need the counts in order, biggest first.',
      'Sorting the counts would be O(n log n). A cleverer trick: a number appears between 1 and n times, so make **n + 1 buckets** where bucket c holds the numbers seen exactly c times. Walking the buckets from n down to 1 gives the most frequent first, in O(n).',
      'This is called **bucket sort**. (A heap also works; heaps come in the 6 LPA sprint.)',
    ],
    views: [arr([1, 1, 1, 2, 2, 3], { label: 'nums' }), vars({ 1: '3 times', 2: '2 times', 3: '1 time' })],
  },
  {
    type: 'dryrun',
    title: 'Dry run: top k with buckets',
    intro: 'Try your own numbers and k, like `4 4 1 2 2 4 | 2`.',
    code: TOPK_CODE,
    simulate: simulateTopK,
    input: { nums: [1, 1, 1, 2, 2, 3], k: 2 },
    inputLabel: 'numbers | k',
    parseInput: (t) => {
      const r = parseListAndNumber(t, { min: -9, max: 9, minLen: 1, maxLen: 8 }, { min: 1, max: 8 });
      if (!r.ok) return r;
      return r.value.k <= new Set(r.value.nums).size ? r : { ok: false, error: 'k cannot be more than the number of different values.' };
    },
    formatInput: (v) => `${v.nums.join(' ')} | ${v.k}`,
  },
  {
    type: 'quiz',
    title: 'Quick check',
    ask: { q: 'nums has 10 numbers. What is the biggest bucket index we ever need?', options: opts(10, 9, 11, 5), answer: '10', why: 'One number could appear all 10 times, so bucket 10 must exist. That is why there are n + 1 buckets (0..n).' },
  },
]);

export default {
  id: 'hashmaps-and-sets',
  days: { 5: [WHAT_IS, COUNTING, KEYS, TOP_K] },
  uses: {
    'valid-anagram': 'counting with a map (or an array of 26)',
    'group-anagrams': 'sorted letters as the key',
    'top-k-frequent-elements': 'counting + bucket sort',
  },
};
