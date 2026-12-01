/**
 * Decides whether a program's output matches the expected output.
 *
 * Normalisation: Windows line endings become \n, trailing whitespace on each line is ignored,
 * and leading/trailing blank lines are ignored. Everything else must match exactly.
 */
function normalizeOutput(output = '') {
  return String(output ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function outputsMatch(actual, expected) {
  return normalizeOutput(actual) === normalizeOutput(expected);
}

module.exports = { normalizeOutput, outputsMatch };
