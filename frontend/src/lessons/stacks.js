/*
 * Lesson: Stacks (3 LPA, plan Days 23-24).
 * Last in, first out; matching brackets; stacks that carry extra info (min stack); evaluating
 * expressions; monotonic stacks for "next greater" and the largest rectangle.
 */
import { P, arr, vars, text, opts, parseList, listText, markRange } from './_kit.js';

const stackView = (items, label = 'stack (top on the right)', marks) => arr(items, { label, showIndex: false, marks: marks ?? (items.length ? { [items.length - 1]: 'current' } : {}) });

// ---------- Day 23 ----------

const PAREN_CODE = ['pairs = {")": "(", "]": "[", "}": "{"}', 'stack = []', 'for c in s:', '    if c in "([{": stack.append(c)', '    elif not stack or stack.pop() != pairs[c]:', '        return False', 'return not stack'];
function simulateParens(s) {
  const pairs = { ')': '(', ']': '[', '}': '{' };
  const st = [];
  const ch = [...s];
  const f = [{ line: 1, say: 'Opening brackets wait on the stack. A closing bracket must match the MOST RECENT unmatched opening one: the top of the stack.', views: [arr(ch, { label: 's' }), stackView(st)] }];
  let asked = false;
  for (let i = 0; i < ch.length; i += 1) {
    const c = ch[i];
    if ('([{'.includes(c)) {
      st.push(c);
      f.push({ line: 3, say: `"${c}" opens: push it.`, views: [arr(ch, { label: 's', marks: { [i]: 'current' } }), stackView(st, undefined, { [st.length - 1]: 'new' })] });
      continue;
    }
    const top = st[st.length - 1];
    if (!asked && top) {
      asked = true;
      f.push({ line: 4, say: `"${c}" closes. The top of the stack is "${top}".`, views: [arr(ch, { label: 's', marks: { [i]: 'current' } }), stackView(st)], ask: { q: `Does "${c}" match "${top}"?`, options: opts(pairs[c] === top ? 'yes, pop it' : 'no, return false', pairs[c] === top ? 'no, return false' : 'yes, pop it'), answer: pairs[c] === top ? 'yes, pop it' : 'no, return false', why: pairs[c] === top ? `"${top}" is the matching opener for "${c}".` : `"${c}" needs "${pairs[c]}", but the most recent opener is "${top}".` } });
    }
    if (!st.length || st[st.length - 1] !== pairs[c]) {
      f.push({ line: 5, say: st.length ? `"${c}" needs "${pairs[c]}" but the top is "${st[st.length - 1]}": mismatch.` : `"${c}" closes, but nothing is open: invalid.`, views: [arr(ch, { label: 's', marks: { [i]: 'bad' } }), stackView(st), text('false')] });
      return f;
    }
    st.pop();
    f.push({ line: 4, say: `"${c}" matches the top: pop it.`, views: [arr(ch, { label: 's', marks: { ...markRange(0, i - 1, 'done'), [i]: 'done' } }), stackView(st)] });
  }
  f.push({ line: 6, say: st.length ? `The string ended with ${st.length} bracket${st.length === 1 ? '' : 's'} still open: invalid.` : 'Every bracket was matched and the stack is empty: valid.', views: [stackView(st), text(st.length ? 'false' : 'true')] });
  return f;
}

const MIN_CODE = ['stack = []                        # pairs (value, min so far)', 'def push(x):', '    m = min(x, stack[-1][1]) if stack else x', '    stack.append((x, m))', 'def pop(): stack.pop()', 'def getMin(): return stack[-1][1]'];
function simulateMinStack(ops) {
  const st = [];
  const show = () => stackView(st.map(([v, m]) => `${v}|${m}`), 'stack of (value|min), top on the right');
  const f = [{ line: 0, say: 'Each entry stores its value AND the minimum of everything at or below it. When we pop, the minimum underneath is already known: getMin is O(1).', views: [show()] }];
  let asked = false;
  ops.forEach((op) => {
    if (op === 'pop') {
      if (!st.length) {
        f.push({ line: 4, say: 'pop on an empty stack: skipped (the real problem never does this).', views: [show()] });
        return;
      }
      const [v] = st.pop();
      f.push({ line: 4, say: `pop removes ${v}. The min is now ${st.length ? st[st.length - 1][1] : 'nothing'} without any searching.`, views: [show(), vars({ getMin: st.length ? st[st.length - 1][1] : '-' })] });
      return;
    }
    const x = op;
    const m = st.length ? Math.min(x, st[st.length - 1][1]) : x;
    if (!asked && st.length) {
      asked = true;
      f.push({ line: 2, say: `push(${x}). The current min is ${st[st.length - 1][1]}.`, views: [show()], ask: { q: `What min do we store with ${x}?`, options: opts(m, x, st[st.length - 1][1] === m ? x + 1 : st[st.length - 1][1]), answer: String(m), why: `min(${x}, ${st[st.length - 1][1]}) = ${m}.` } });
    }
    st.push([x, m]);
    f.push({ line: 3, say: `push(${x}): store (${x}, min ${m}).`, views: [show(), vars({ getMin: m })] });
  });
  f.push({ line: 5, say: `getMin() = ${st.length ? st[st.length - 1][1] : 'nothing'}, read straight from the top.`, views: [show()] });
  return f;
}
function parseOps(t) {
  const ops = t.trim().split(/[\s,]+/).filter(Boolean).map((w) => (w.toLowerCase() === 'pop' ? 'pop' : Number(w)));
  if (!ops.length || ops.length > 9 || ops.some((o) => o !== 'pop' && (!Number.isInteger(o) || o < -99 || o > 99))) return { ok: false, error: 'Numbers to push and the word pop, like: 5 3 7 pop 2' };
  return { ok: true, value: ops };
}

const RPN_CODE = ['stack = []', 'for t in tokens:', '    if t in "+-*/":', '        b = stack.pop(); a = stack.pop()     # b was pushed last', '        stack.append(apply(a, t, b))', '    else:', '        stack.append(int(t))', 'return stack[0]'];
function simulateRpn(tokens) {
  const st = [];
  const f = [{ line: 0, say: 'In Reverse Polish Notation the operator comes AFTER its two numbers: "3 4 +" means 3 + 4. Numbers wait on a stack; an operator takes the top two.', views: [arr(tokens, { label: 'tokens', showIndex: false }), stackView(st)] }];
  let asked = false;
  for (let i = 0; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (!'+-*/'.includes(t)) {
      st.push(Number(t));
      f.push({ line: 6, say: `${t} is a number: push it.`, views: [arr(tokens, { label: 'tokens', showIndex: false, marks: { [i]: 'current' } }), stackView(st, undefined, { [st.length - 1]: 'new' })] });
      continue;
    }
    const b = st[st.length - 1];
    const a = st[st.length - 2];
    const r = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / b);
    if (!asked && (t === '-' || t === '/')) {
      asked = true;
      f.push({ line: 3, say: `Operator "${t}". The top is ${b}, under it ${a}.`, views: [arr(tokens, { label: 'tokens', showIndex: false, marks: { [i]: 'current' } }), stackView(st)], ask: { q: 'Which calculation is right?', options: opts(`${a} ${t} ${b}`, `${b} ${t} ${a}`), answer: `${a} ${t} ${b}`, why: `The number pushed first (${a}) is the left side. The top (${b}) was pushed last, so it is the right side.` } });
    }
    st.pop();
    st.pop();
    st.push(r);
    f.push({ line: 4, say: `${a} ${t} ${b} = ${r}${t === '/' ? ' (division rounds toward zero)' : ''}. Push the result.`, views: [arr(tokens, { label: 'tokens', showIndex: false, marks: { [i]: 'current' } }), stackView(st, undefined, { [st.length - 1]: 'new' })] });
  }
  f.push({ line: 7, say: `One number is left: the answer, ${st[0]}.`, views: [text(`Answer: ${st[0]}`)] });
  return f;
}
function parseRpn(t) {
  const toks = t.trim().split(/\s+/).filter(Boolean);
  let depth = 0;
  for (const k of toks) {
    if ('+-*/'.includes(k) && k.length === 1) {
      if (depth < 2) return { ok: false, error: 'Every operator needs two numbers before it, like: 2 1 + 3 *' };
      depth -= 1;
    } else if (/^-?\d{1,2}$/.test(k)) depth += 1;
    else return { ok: false, error: 'Use whole numbers (up to 2 digits) and + - * /, separated by spaces.' };
  }
  if (depth !== 1 || toks.length > 11) return { ok: false, error: 'The expression must end with exactly one number left (up to 11 tokens).' };
  // division by zero check
  const st = [];
  for (const k of toks) {
    if ('+-*/'.includes(k) && k.length === 1) {
      const b = st.pop();
      const a = st.pop();
      if (k === '/' && b === 0) return { ok: false, error: 'No division by zero, please.' };
      st.push(k === '+' ? a + b : k === '-' ? a - b : k === '*' ? a * b : Math.trunc(a / b));
    } else st.push(Number(k));
  }
  return { ok: true, value: toks };
}

// ---------- Day 24 ----------

const TEMP_CODE = ['ans = [0] * n; stack = []          # indexes, temps decreasing', 'for i, t in enumerate(temps):', '    while stack and temps[stack[-1]] < t:', '        j = stack.pop()', '        ans[j] = i - j                 # day i is j\'s warmer day', '    stack.append(i)'];
function simulateTemps(temps) {
  const n = temps.length;
  const ans = new Array(n).fill(0);
  const st = [];
  const show = () => stackView(st.map((i) => `${temps[i]}@${i}`), 'stack: temp@day, still waiting (top on the right)');
  const f = [{ line: 0, say: 'The stack holds days that are still waiting for a warmer day. Their temperatures go DOWN from bottom to top (a monotonic stack).', views: [arr(temps, { label: 'temperatures' }), show(), arr(ans, { label: 'answer (days to wait)' })] }];
  let asked = false;
  temps.forEach((t, i) => {
    let popped = 0;
    while (st.length && temps[st[st.length - 1]] < t) {
      const j = st[st.length - 1];
      if (!asked) {
        asked = true;
        f.push({ line: 2, say: `Day ${i} is ${t}°. The top of the stack is day ${j} at ${temps[j]}°.`, views: [arr(temps, { label: 'temperatures', marks: { [i]: 'current', [j]: 'current' } }), show()], ask: { q: `How many days did day ${j} wait for something warmer?`, options: opts(i - j, i, t - temps[j], 1 + i - j), answer: String(i - j), why: `${t}° on day ${i} is warmer than ${temps[j]}°. ${i} - ${j} = ${i - j} days.` } });
      }
      st.pop();
      ans[j] = i - j;
      popped += 1;
      f.push({ line: 4, say: `${t}° beats day ${j} (${temps[j]}°): ans[${j}] = ${i} - ${j} = ${i - j}. Pop it.`, views: [arr(temps, { label: 'temperatures', marks: { [i]: 'current', [j]: 'done' } }), show(), arr(ans, { label: 'answer (days to wait)', marks: { [j]: 'new' } })] });
    }
    st.push(i);
    f.push({ line: 5, say: `${popped ? '' : `${t}° is not warmer than the top. `}Day ${i} starts waiting: push it.`, views: [arr(temps, { label: 'temperatures', marks: { [i]: 'current' } }), show(), arr(ans, { label: 'answer (days to wait)' })] });
  });
  f.push({ line: 1, say: `Days still on the stack never got warmer: their answer stays 0. Each day is pushed and popped once: O(n).`, views: [text(`[${ans.join(', ')}]`)] });
  return f;
}

const HIST_CODE = ['stack = []; best = 0', 'for i, h in enumerate(heights + [0]):        # 0 at the end flushes', '    while stack and heights[stack[-1]] > h:', '        top = stack.pop()', '        left = stack[-1] + 1 if stack else 0', '        best = max(best, heights[top] * (i - left))', '    stack.append(i)'];
function simulateHist(heights) {
  const H = [...heights, 0];
  const st = [];
  let best = 0;
  const show = () => stackView(st.map((i) => `${H[i]}@${i}`), 'stack: height@index (increasing)');
  const f = [{ line: 0, say: 'For each bar, the widest rectangle using its full height stretches left and right until a SHORTER bar. An increasing stack finds both edges: when a bar is popped, the bar under it is its left edge and the current index is its right edge.', views: [arr(heights, { label: 'heights' }), show(), vars({ best })] }];
  let asked = false;
  H.forEach((h, i) => {
    while (st.length && H[st[st.length - 1]] > h) {
      const top = st.pop();
      const left = st.length ? st[st.length - 1] + 1 : 0;
      const area = H[top] * (i - left);
      if (!asked) {
        asked = true;
        f.push({ line: 5, say: `Bar ${i} (height ${h}) is shorter than bar ${top} (height ${H[top]}). Bar ${top}'s rectangle reaches from index ${left} to ${i - 1}.`, views: [arr(heights, { label: 'heights', marks: markRange(left, i - 1, 'current') }), show()], ask: { q: `What is its area?`, options: opts(area, H[top], i - left, area + H[top]), answer: String(area), why: `height ${H[top]} × width ${i - left} = ${area}.` } });
      }
      best = Math.max(best, area);
      f.push({ line: 5, say: `Pop bar ${top}: height ${H[top]} × width ${i - left} = ${area}. best = ${best}.`, views: [arr(heights, { label: 'heights', marks: markRange(left, i - 1, 'new') }), show(), vars({ best })] });
    }
    st.push(i);
    if (i < heights.length) f.push({ line: 6, say: `Push bar ${i} (height ${h}).`, views: [arr(heights, { label: 'heights', marks: { [i]: 'current' } }), show(), vars({ best })] });
  });
  f.push({ line: 1, say: `The 0 at the end popped every remaining bar. Largest rectangle: ${best}.`, views: [text(`Answer: ${best}`)] });
  return f;
}

// ---------- syntax ----------

const SYN_STACK = {
  type: 'syntax',
  title: 'Stacks in your language',
  code: {
    py: ['stack = []', 'stack.append(x)        # push', 'top = stack[-1]        # peek', 'stack.pop()            # pop (returns the top)', 'if not stack: ...      # empty?'],
    java: ['Deque<Integer> stack = new ArrayDeque<>();', 'stack.push(x);', 'int top = stack.peek();', 'stack.pop();', 'if (stack.isEmpty()) { ... }'],
    cpp: ['stack<int> st;', 'st.push(x);', 'int top = st.top();', 'st.pop();              // returns nothing!', 'if (st.empty()) { ... }'],
    js: ['const stack = [];', 'stack.push(x);', 'const top = stack[stack.length - 1];', 'stack.pop();', 'if (stack.length === 0) { ... }'],
  },
  notes: {
    py: { 0: 'A Python list is a perfect stack: append and pop at the end are O(1).', 2: '`[-1]` means the last element.' },
    java: { 0: 'Prefer `ArrayDeque` over the old `Stack` class. For a char stack use `Deque<Character>`.' },
    cpp: { 3: 'In C++ `pop()` does not return the value: read `top()` first.' },
    js: { 2: 'Or `stack.at(-1)` in modern JavaScript.' },
  },
};

const SYN_MONO = {
  type: 'syntax',
  title: 'The monotonic stack loop in your language',
  code: {
    py: ['ans = [0] * len(temps)', 'stack = []', 'for i, t in enumerate(temps):', '    while stack and temps[stack[-1]] < t:', '        j = stack.pop()', '        ans[j] = i - j', '    stack.append(i)'],
    java: ['int[] ans = new int[temps.length];', 'Deque<Integer> stack = new ArrayDeque<>();', 'for (int i = 0; i < temps.length; i++) {', '    while (!stack.isEmpty() && temps[stack.peek()] < temps[i]) {', '        int j = stack.pop();', '        ans[j] = i - j;', '    }', '    stack.push(i);', '}'],
    cpp: ['vector<int> ans(temps.size(), 0);', 'stack<int> st;', 'for (int i = 0; i < temps.size(); i++) {', '    while (!st.empty() && temps[st.top()] < temps[i]) {', '        int j = st.top(); st.pop();', '        ans[j] = i - j;', '    }', '    st.push(i);', '}'],
    js: ['const ans = new Array(temps.length).fill(0);', 'const stack = [];', 'for (let i = 0; i < temps.length; i++) {', '    while (stack.length && temps[stack[stack.length - 1]] < temps[i]) {', '        const j = stack.pop();', '        ans[j] = i - j;', '    }', '    stack.push(i);', '}'],
  },
  notes: {
    py: { 1: 'Store INDEXES, not values: you need the index to compute distances and to fill ans.' },
    java: { 3: 'Check `isEmpty()` before `peek()`.' },
    cpp: { 4: 'Read `top()` before `pop()`.' },
    js: { 3: '`stack.length` is 0 (false) when empty.' },
  },
};

// ---------- the lesson ----------

const LIFO = P('Stacks: last in, first out', [
  {
    type: 'story',
    title: 'A pile of plates',
    body: [
      'You put plates on a pile and take them from the top. The last plate you put down is the first one you pick up: **Last In, First Out** (LIFO).',
      'A **stack** does just that: **push** (put on top), **pop** (take from the top), **peek** (look at the top). All O(1).',
      'Reach for a stack whenever the most recent unfinished thing must be dealt with first: matching brackets, undo, going back in a browser, function calls.',
    ],
    views: [stackView([1, 4, 7], 'stack (top on the right)')],
    note: 'last in, first out',
  },
  SYN_STACK,
  {
    type: 'dryrun',
    title: 'Dry run: valid parentheses',
    intro: 'Try `([)]` (wrong order), `((` (left open) and `{[]}`.',
    code: PAREN_CODE,
    simulate: simulateParens,
    input: '({[]})[',
    inputLabel: 'Brackets only, up to 12',
    parseInput: (t) => (/^[()[\]{}]{1,12}$/.test(t.trim()) ? { ok: true, value: t.trim() } : { ok: false, error: '1 to 12 characters, only ( ) [ ] { }' }),
    formatInput: (v) => v,
  },
  {
    type: 'mistake',
    title: 'Popping an empty stack',
    body: [
      'A string like `)(` starts with a closing bracket. Popping the empty stack crashes (Python IndexError, Java NoSuchElementException, C++ undefined behaviour).',
      'Check that the stack is not empty before popping, and check that it IS empty at the end (`((` must be invalid).',
    ],
    wrong: ['if stack.pop() != pairs[c]: return False', 'return True'],
    right: ['if not stack or stack.pop() != pairs[c]: return False', 'return not stack'],
  },
]);

const CARRY = P('Stacks that carry extra info', [
  {
    type: 'explain',
    title: 'Min stack: remember the minimum at every level',
    body: [
      'A stack that also answers "what is the smallest value?" in O(1). Scanning the whole stack would be O(n).',
      'Trick: store each value together with **the minimum of everything at or below it**. Popping removes both, and the entry underneath already knows its own minimum.',
      'Storing a little extra with each item is a common way to make a stack answer more questions.',
    ],
    views: [stackView(['5|5', '3|3', '7|3'], 'stack of (value|min)')],
    caption: 'getMin() = 3 (top). After a pop, the top is 3|3: min still 3. After another pop, 5|5: min 5.',
  },
  {
    type: 'dryrun',
    title: 'Dry run: min stack',
    intro: 'Type numbers to push and the word pop, like `5 3 7 pop pop 2`.',
    code: MIN_CODE,
    simulate: simulateMinStack,
    input: [5, 3, 7, 'pop', 'pop', 2],
    inputLabel: 'push values and pop',
    parseInput: parseOps,
    formatInput: (v) => v.join(' '),
  },
  {
    type: 'dryrun',
    title: 'Dry run: evaluate Reverse Polish Notation',
    intro: 'Try `2 1 + 3 *` ((2 + 1) × 3) and `4 13 5 / +`.',
    code: RPN_CODE,
    simulate: simulateRpn,
    input: ['4', '13', '5', '/', '+'],
    inputLabel: 'Tokens separated by spaces',
    parseInput: parseRpn,
    formatInput: (v) => v.join(' '),
  },
  {
    type: 'mistake',
    title: 'Division that rounds the wrong way',
    body: [
      'The problem says division rounds **toward zero**: -7 / 2 = -3. Python\'s `//` rounds DOWN: -7 // 2 = -4. That is a classic Wrong Answer.',
      'Java and C++ integer division already rounds toward zero. In JavaScript use `Math.trunc`.',
    ],
    wrong: { py: ['stack.append(a // b)            # -7 // 2 = -4'], java: ['// Java is fine: -7 / 2 = -3'], cpp: ['// C++ is fine: -7 / 2 = -3'], js: ['stack.push(Math.floor(a / b));  // Math.floor(-3.5) = -4'] },
    right: { py: ['stack.append(int(a / b))        # int(-3.5) = -3'], java: ['stack.push(a / b);'], cpp: ['st.push(a / b);'], js: ['stack.push(Math.trunc(a / b));  // -3'] },
  },
]);

const MONO = P('Monotonic stacks: the next greater element', [
  {
    type: 'story',
    title: 'Who can see over the crowd?',
    body: [
      'People stand in a line. Each one wants to know: who is the first person behind me that is taller than me?',
      'Walk along the line keeping a stack of people **still waiting** for a taller person. When someone new arrives, everyone on the stack who is shorter has found their answer: pop them. Then the newcomer waits too.',
      'The stack is always sorted (decreasing from bottom to top): a **monotonic stack**. Each person is pushed and popped once, so it is O(n) instead of O(n²).',
    ],
    views: [arr([73, 74, 75, 71, 69, 72, 76, 73], { label: 'temperatures' }), arr([1, 1, 4, 2, 1, 1, 0, 0], { label: 'days until warmer' })],
    note: 'waiting -> stack',
  },
  {
    type: 'dryrun',
    title: 'Dry run: daily temperatures',
    code: TEMP_CODE,
    simulate: simulateTemps,
    input: [73, 74, 75, 71, 69, 72, 76, 73],
    inputLabel: 'Temperatures',
    parseInput: (t) => parseList(t, { min: 30, max: 100, maxLen: 9 }),
    formatInput: listText,
  },
  SYN_MONO,
  {
    type: 'explain',
    title: 'Next greater element with a map',
    body: [
      '**Next Greater Element I** asks the question only for some numbers (nums1), looking inside nums2. Run the same monotonic stack over nums2 and save each answer in a map: number → next greater number.',
      'Then answer each query in nums1 with one map lookup (or -1 if it never found a greater number).',
    ],
    code: ['nxt = {}; stack = []', 'for x in nums2:', '    while stack and stack[-1] < x:', '        nxt[stack.pop()] = x', '    stack.append(x)', 'return [nxt.get(x, -1) for x in nums1]'],
  },
]);

const HISTOGRAM = P('Largest rectangle in a histogram', [
  {
    type: 'explain',
    title: 'Every bar as the shortest one',
    body: [
      'The biggest rectangle has some bar as its shortest. For each bar, stretch left and right while the bars are at least as tall: area = height × width.',
      'Finding those edges for every bar is a "next smaller element" problem on both sides, so use an **increasing** stack. When a bar is popped (because a shorter bar arrived), its right edge is the current index and its left edge is the bar now under it in the stack.',
      'Adding a 0 at the end forces every bar to be popped and measured.',
    ],
    views: [arr([2, 1, 5, 6, 2, 3], { label: 'heights', marks: markRange(2, 3, 'new') })],
    caption: 'Bars 5 and 6 make a 5 × 2 = 10 rectangle: the largest.',
  },
  {
    type: 'dryrun',
    title: 'Dry run: largest rectangle',
    code: HIST_CODE,
    simulate: simulateHist,
    input: [2, 1, 5, 6, 2, 3],
    inputLabel: 'Bar heights',
    parseInput: (t) => parseList(t, { min: 0, max: 9, maxLen: 8 }),
    formatInput: listText,
  },
  {
    type: 'quiz',
    title: 'Quick check',
    views: [arr([2, 4], { label: 'heights' })],
    ask: { q: 'What is the largest rectangle?', options: opts(4, 2, 6, 8), answer: '4', why: 'Either the 4-bar alone (4 × 1) or both bars at height 2 (2 × 2). Both give 4.' },
  },
]);

export default {
  id: 'stacks',
  days: {
    23: [LIFO, CARRY],
    24: [MONO, HISTOGRAM],
  },
  uses: {
    'valid-parentheses': 'a stack of open brackets',
    'min-stack': 'store (value, min so far)',
    'evaluate-reverse-polish-notation': 'a stack of numbers, a - b order',
    'next-greater-element-i': 'a monotonic stack + a map',
    'daily-temperatures': 'a monotonic stack of waiting days',
    'largest-rectangle-in-histogram': 'an increasing stack + a 0 at the end',
  },
};
