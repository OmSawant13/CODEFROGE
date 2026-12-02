/*
 * Checks every lesson: block shapes, quiz answers, syntax boxes in all 4 languages, and every
 * dry run against its default input plus a batch of odd inputs (frames must be well formed).
 * Run: node scripts/check-lessons.mjs
 */
import { LESSONS } from '../src/lessons/index.js';

const LANG_KEYS = ['py', 'java', 'cpp', 'js'];
const SAMPLES = ['', '0', '1', '2', '4', '7', '9', '10', '99', '500', '999', '1000', '-3 4', 'abc', '0 4', '3 3', '12 0', '2 2 2', '1 2 3 4 5 6 7', '5 1 4 2 3', '99 0 98', '0 1 2 2 3 0 4 2 | 2', '1 | 2', '5 | 5', 'abcabcbb', 'a', 'aab', '1 2 3 | 4', '3 | 1 3 5'];
let failures = 0;
let runs = 0;
const fail = (msg) => {
  failures += 1;
  console.log('FAIL', msg);
};
const lines = (x) => Array.isArray(x) && x.every((l) => typeof l === 'string');
const codeOk = (code, where) => {
  if (code === undefined) return;
  if (Array.isArray(code)) return lines(code) || fail(`${where}: code lines`);
  for (const k of LANG_KEYS) if (!lines(code[k])) fail(`${where}: missing ${k} code`);
};

for (const lesson of Object.values(LESSONS)) {
  for (const [day, pages] of Object.entries(lesson.days)) {
    for (const page of pages) {
      if (!page.title || !page.blocks?.length) fail(`${lesson.id} day ${day}: empty page`);
      for (const b of page.blocks) {
        const where = `${lesson.id} d${day} "${b.title}"`;
        if (!b.title || !b.type) fail(`${where}: missing title/type`);
        if (['story', 'explain', 'mistake'].includes(b.type) && !Array.isArray(b.body)) fail(`${where}: body`);
        ['code', 'wrong', 'right'].forEach((k) => codeOk(b[k], `${where} ${k}`));
        if (b.type === 'syntax') {
          for (const k of LANG_KEYS) {
            const n = b.code[k]?.length || 0;
            for (const idx of Object.keys(b.notes?.[k] || {})) if (Number(idx) >= n) fail(`${where}: ${k} note on line ${idx} past the end`);
          }
        }
        if (b.type === 'quiz' && !b.ask.options.includes(b.ask.answer)) fail(`${where}: quiz answer not an option`);
        if (b.type !== 'dryrun') continue;
        const inputs = [b.input];
        if (b.parseInput) {
          for (const t of SAMPLES) {
            const r = b.parseInput(t);
            if (r.ok) inputs.push(r.value);
            else if (typeof r.error !== 'string') fail(`${where}: parse error message for "${t}"`);
          }
        }
        for (const inp of inputs) {
          runs += 1;
          let frames;
          try {
            frames = b.simulate(inp);
          } catch (e) {
            fail(`${where}: threw on ${JSON.stringify(inp)}: ${e.message}`);
            continue;
          }
          if (!frames.length) fail(`${where}: no frames`);
          frames.forEach((f, k) => {
            const at = `${where} frame ${k} input ${JSON.stringify(inp)}`;
            if (!Number.isInteger(f.line) || f.line < 0 || f.line >= b.code.length) fail(`${at}: line ${f.line}`);
            if (typeof f.say !== 'string' || /\bundefined\b(?! behaviour)|NaN|\[object/.test(f.say)) fail(`${at}: say "${f.say}"`);
            if (!Array.isArray(f.views)) fail(`${at}: views`);
            for (const v of f.views || []) {
              if (v.type === 'vars' && Object.values(v.vars).some((x) => x === undefined || Number.isNaN(x))) fail(`${at}: vars ${JSON.stringify(v.vars)}`);
              if ((v.type === 'array' || v.type === 'list') && !Array.isArray(v.values)) fail(`${at}: ${v.type} values`);
              if (v.type === 'grid' && !Array.isArray(v.rows)) fail(`${at}: grid rows`);
            }
            if (f.ask) {
              const o = f.ask.options;
              if (!o.includes(f.ask.answer) || new Set(o).size !== o.length) fail(`${at}: ask options ${JSON.stringify(f.ask)}`);
            }
          });
        }
      }
    }
  }
}
const days = Object.values(LESSONS).reduce((n, l) => n + Object.keys(l.days).length, 0);
console.log(`lessons=${Object.keys(LESSONS).length} days=${days} dry-run inputs=${runs} failures=${failures}`);
process.exit(failures ? 1 : 0);
