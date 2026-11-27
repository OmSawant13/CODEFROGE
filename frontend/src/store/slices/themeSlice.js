import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'color-scheme';

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredPreference() {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function applyThemeToDOM(preference) {
  if (typeof document === 'undefined') return getSystemTheme();
  const resolved = preference === 'system' ? getSystemTheme() : preference;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = preference === 'system' ? 'light dark' : preference;
  }
  document.documentElement.dataset.theme = resolved;
  return resolved;
}

const initialPreference = getStoredPreference();

const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    preference: initialPreference,
    resolved: applyThemeToDOM(initialPreference),
  },
  reducers: {
    toggleColorScheme: (state) => {
      const system = getSystemTheme();
      const target = state.resolved === 'dark' ? 'light' : 'dark';
      const nextPreference = target === system ? 'system' : target;

      try {
        if (nextPreference === 'system') {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, nextPreference);
        }
      } catch {
        // Ignore storage errors
      }

      state.preference = nextPreference;
      state.resolved = applyThemeToDOM(nextPreference);
    },
    syncThemeFromSystemOrStorage: (state) => {
      const pref = getStoredPreference();
      state.preference = pref;
      state.resolved = applyThemeToDOM(pref);
    },
  },
});

export const { toggleColorScheme, syncThemeFromSystemOrStorage } = themeSlice.actions;
export default themeSlice.reducer;
