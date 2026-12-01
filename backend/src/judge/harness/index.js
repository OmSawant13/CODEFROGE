/**
 * LeetCode-style harness: wraps the user's `Solution` with a generated driver that reads each
 * argument as one JSON line from stdin, calls the function, and prints the return value as JSON
 * after a marker. Anything the user prints themselves stays visible as their own stdout.
 */
const { validateSignature } = require('./types');

const BUILDERS = {
  python: require('./python'),
  javascript: require('./javascript'),
  java: require('./java'),
  cpp17: require('./cpp'),
};

const RESULT_MARKER = '\n__RL_RESULT__ ';

function getBuilder(language) {
  const b = BUILDERS[language];
  if (!b) throw new Error(`No harness for language: ${language}`);
  return b;
}

/** Full program to compile/run: prelude + user's code + generated driver. */
function buildSource(language, userCode, signature) {
  validateSignature(signature);
  const built = getBuilder(language).build(String(userCode), signature);
  return { ...built, userLineCount: String(userCode).split('\n').length };
}

/** Starter code for every language, generated from the signature. */
function starterCodes(signature) {
  validateSignature(signature);
  return Object.fromEntries(Object.entries(BUILDERS).map(([lang, b]) => [lang, b.starter(signature)]));
}

/**
 * Splits program stdout into what the user printed and the JSON result the driver printed.
 * The driver writes its marker last, so we use the LAST marker.
 */
function parseResult(stdout = '') {
  const text = `\n${stdout}`;
  const idx = text.lastIndexOf(RESULT_MARKER);
  if (idx === -1) return { userStdout: stdout, result: null };
  const result = text.slice(idx + RESULT_MARKER.length).split('\n')[0].trim();
  return { userStdout: text.slice(1, idx).replace(/\n$/, ''), result };
}

const LINE_PATTERNS = {
  python: /(File "\/box\/main\.py", line )(\d+)/g,
  javascript: /(\/box\/main\.js:)(\d+)/g,
  java: /(Main\.java:)(\d+)/g,
  cpp17: /(main\.cpp:)(\d+)/g,
};

/**
 * Compiler and runtime errors mention lines of the generated file. Shift them back so they
 * point at the user's own code; lines inside our prelude/driver are labelled as such.
 */
function remapLines(text, language, lineOffset, userLineCount) {
  const re = LINE_PATTERNS[language];
  if (!text || !re) return text || '';
  return text.replace(re, (match, prefix, n) => {
    const line = Number(n) - lineOffset;
    if (line >= 1 && line <= userLineCount) return `${prefix}${line}`;
    return `${prefix}${n} (judge harness)`;
  });
}

module.exports = { buildSource, starterCodes, parseResult, remapLines, RESULT_MARKER };
