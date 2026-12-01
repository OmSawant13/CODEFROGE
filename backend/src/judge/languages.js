/**
 * How each supported language is written to disk, compiled and run inside the sandbox.
 *
 * `timeFactor` / `extraTimeSec`: interpreted and JIT languages get a multiple of the problem's
 * base time limit (C++ = 1x). Judges like Codeforces and LeetCode do the same, otherwise a
 * correct Python solution would TLE where the same algorithm in C++ passes easily.
 */
const LANGUAGES = {
  python: {
    label: 'Python 3.11',
    file: 'main.py',
    compile: null,
    run: () => ['python3', '-B', '/box/main.py'],
    timeFactor: 3,
    extraTimeSec: 0,
  },
  javascript: {
    label: 'Node.js 18',
    file: 'main.js',
    compile: null,
    run: ({ memoryMb }) => ['node', `--max-old-space-size=${memoryMb}`, '/box/main.js'],
    timeFactor: 2,
    extraTimeSec: 0,
  },
  java: {
    label: 'Java 17',
    file: 'Main.java',
    // Serial GC keeps the JVM to a handful of threads, which matters under a pids limit.
    compile: ['javac', '-J-XX:+UseSerialGC', '-encoding', 'UTF-8', '-d', '/box', '/box/Main.java'],
    run: ({ memoryMb }) => [
      'java',
      '-XX:+UseSerialGC',
      `-Xmx${memoryMb}m`,
      '-Xss64m',
      '-cp',
      '/box',
      'Main',
    ],
    timeFactor: 2,
    extraTimeSec: 0.5, // JVM startup
  },
  cpp17: {
    label: 'C++17 (GCC 12)',
    file: 'main.cpp',
    // Flags must match the precompiled <bits/stdc++.h> built in sandbox/Dockerfile.
    compile: ['g++', '-std=c++17', '-O2', '-pipe', '-o', '/box/main', '/box/main.cpp'],
    run: () => ['/box/main'],
    timeFactor: 1,
    extraTimeSec: 0,
  },
};

function getLanguage(id) {
  const lang = LANGUAGES[id];
  if (!lang) throw new Error(`Unsupported language: ${id}`);
  return lang;
}

function effectiveTimeLimitSec(lang, baseSec) {
  return Math.round((baseSec * lang.timeFactor + lang.extraTimeSec) * 100) / 100;
}

module.exports = { LANGUAGES, getLanguage, effectiveTimeLimitSec };
