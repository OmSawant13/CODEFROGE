import { createContext, useContext } from 'react';

/*
 * The learner's chosen language, shared by lessons and the editor (same ids as LANGUAGES).
 * Lesson content writes multi-language code as { py, java, cpp, js } (arrays of lines);
 * a plain array is language-neutral (dry runs use Python-style pseudocode).
 */
export const LESSON_LANGS = [
  { id: 'python', key: 'py', label: 'Python' },
  { id: 'java', key: 'java', label: 'Java' },
  { id: 'cpp17', key: 'cpp', label: 'C++' },
  { id: 'javascript', key: 'js', label: 'JavaScript' },
];
const STORAGE_KEY = 'runlane_lang';

export function readLang() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return LESSON_LANGS.some((l) => l.id === v) ? v : 'python';
  } catch {
    return 'python';
  }
}

export function saveLang(id) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // a convenience only
  }
}

export const LangContext = createContext('python');
export const useLang = () => useContext(LangContext);

/** Lines for the chosen language: arrays pass through, { py, java, cpp, js } objects are picked. */
export function pick(code, langId) {
  if (!code || Array.isArray(code)) return code;
  const key = LESSON_LANGS.find((l) => l.id === langId)?.key || 'py';
  return code[key] || code.py;
}

/** Notes for the chosen language: { py: { lineIndex: text } } -> { lineIndex: text } */
export function pickNotes(notes, langId) {
  if (!notes) return null;
  const key = LESSON_LANGS.find((l) => l.id === langId)?.key || 'py';
  return notes[key] || null;
}
