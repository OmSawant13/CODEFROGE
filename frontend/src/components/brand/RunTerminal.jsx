import { useEffect, useState } from 'react';

const DEFAULT_TESTS = [
  { name: 'sample 1', note: '4 9 / 2 7 11 15', ms: 18 },
  { name: 'sample 2', note: '3 6 / 3 2 4', ms: 16 },
  { name: 'hidden 1', note: 'duplicates', ms: 21 },
  { name: 'hidden 2', note: 'negatives', ms: 19 },
  { name: 'hidden 3', note: 'large input', ms: 31 },
];

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The signature Runlane picture: a terminal that runs a solution and ticks its tests green.
 * Purely presentational; used on the landing page.
 */
export default function RunTerminal({ file = 'two_sum.py · Python 3.11', tests = DEFAULT_TESTS }) {
  const [done, setDone] = useState(() => (prefersReducedMotion() ? tests.length : 0));
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    setDone(0);
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setDone(i);
      if (i >= tests.length) clearInterval(id);
    }, 420);
    return () => clearInterval(id);
  }, [round, tests.length]);

  const finished = done >= tests.length;
  const peak = Math.max(...tests.map((t) => t.ms));

  return (
    <div className="relative w-full max-w-xl">
      <div
        className="pointer-events-none absolute -inset-10 rounded-[40px] opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, rgb(var(--accent-rgb) / 0.35), transparent)' }}
        aria-hidden="true"
      />
      <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-secondary font-mono text-[13.5px] shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-3 font-sans text-[13px] text-content-muted">
          <span className="flex items-center gap-2">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
              <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
            </span>
            <span className="ml-2">{file}</span>
          </span>
          <button
            type="button"
            onClick={() => setRound((r) => r + 1)}
            className="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 hover:bg-surface-elevated hover:text-content-secondary"
            title="Run again"
          >
            <kbd>⌘</kbd>
            <kbd>↵</kbd>
            <span>run</span>
          </button>
        </div>

        <ol className="grid gap-2 px-4 py-4">
          {tests.map((t, i) => {
            const state = i < done ? 'ok' : i === done && !finished ? 'run' : 'wait';
            return (
              <li
                key={t.name}
                className={`grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-3 transition-opacity duration-300 ${
                  state === 'wait' ? 'opacity-35' : 'opacity-100'
                }`}
              >
                <span className={state === 'ok' ? 'text-success' : 'text-accent'} aria-hidden="true">
                  {state === 'ok' ? '✓' : state === 'run' ? '›' : '·'}
                </span>
                <span className="truncate text-content-primary">
                  {t.name} <span className="text-content-muted">· {t.note}</span>
                </span>
                <span className="text-content-muted">{state === 'ok' ? `${t.ms} ms` : ''}</span>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle px-4 py-3 font-sans">
          {finished ? (
            <span className="font-semibold text-success">
              Accepted · {tests.length} / {tests.length}
            </span>
          ) : (
            <span className="text-content-secondary">
              Running {Math.min(done + 1, tests.length)} / {tests.length}…
            </span>
          )}
          <span className="text-[13px] text-content-muted">
            {finished ? `peak ${peak} ms · sandboxed` : 'sandboxed'}
          </span>
        </div>
      </div>
    </div>
  );
}
