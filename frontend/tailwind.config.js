/** @type {import('tailwindcss').Config} */
// Runlane design tokens. Every colour is a CSS variable defined in src/index.css,
// so light and dark themes switch by changing `data-theme` on <html>.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Tight"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        // Handwritten "red pen" notes, used sparingly (the Dryrun notebook touch).
        hand: ['Caveat', '"Comic Sans MS"', 'cursive'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        surface: {
          DEFAULT: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          elevated: 'var(--bg-elevated)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
        content: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        // Brand blue: links, focus rings, selected states.
        accent: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          hover: 'var(--accent-hover)',
          muted: 'var(--accent-muted)',
          ink: 'var(--accent-ink)',
        },
        // "Passed" green: Accepted verdicts, solved problems, passing tests.
        success: {
          DEFAULT: 'rgb(var(--success-rgb) / <alpha-value>)',
          muted: 'var(--success-muted)',
        },
        // Teacher's red pen for handwritten notes and circles.
        pen: 'var(--pen)',
        // Solid primary buttons: light on dark, dark on light.
        solid: {
          DEFAULT: 'var(--solid-bg)',
          ink: 'var(--solid-ink)',
        },
      },
      letterSpacing: {
        tightest: '-0.04em',
      },
    },
  },
  plugins: [],
};
