import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { CodeView, ViewStack } from './Visuals';

/**
 * Multiple-choice question used both as a standalone quick check and as a "predict" pause
 * inside a dry run. A wrong answer explains why and lets you try again.
 */
export function Question({ ask, onCorrect }) {
  const [picked, setPicked] = useState(null);
  const correct = picked === ask.answer;
  useEffect(() => setPicked(null), [ask]);

  return (
    <div className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4">
      <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">Your turn: predict it</p>
      <p className="mt-1 text-[15px] text-content-primary">{ask.q}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {ask.options.map((o) => {
          const chosen = picked === o;
          const style = chosen
            ? o === ask.answer
              ? 'border-success bg-success-muted text-success'
              : 'rl-shake border-red-500/60 bg-red-500/10 text-red-600 dark:text-red-300'
            : 'border-border-strong bg-surface hover:border-accent';
          return (
            <button
              key={o}
              type="button"
              disabled={correct}
              onClick={() => {
                setPicked(o);
                if (o === ask.answer && onCorrect) onCorrect();
              }}
              className={`min-h-10 rounded-lg border px-4 py-2 font-mono text-sm transition-colors ${style}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className={`mt-3 text-sm ${correct ? 'text-success' : 'text-content-secondary'}`}>
          {correct ? `Yes! ${ask.why}` : `Not quite. ${ask.hint || 'Look at the picture again and try once more.'}`}
        </p>
      )}
    </div>
  );
}

/**
 * Step-by-step dry run. `simulate(input)` returns frames:
 *   { line, say, views: [...], ask?: { q, options, answer, why, hint } }
 * Frames with `ask` block "Next" until answered correctly.
 */
export default function DryRun({ code, simulate, input: initialInput, inputLabel, parseInput, formatInput }) {
  const [input, setInput] = useState(initialInput);
  const [draft, setDraft] = useState(formatInput ? formatInput(initialInput) : '');
  const [inputError, setInputError] = useState('');
  const frames = useMemo(() => simulate(input), [simulate, input]);
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState({});
  const [playing, setPlaying] = useState(false);
  const timer = useRef(null);
  const inputId = useId();

  const frame = frames[Math.min(i, frames.length - 1)];
  const blocked = Boolean(frame.ask) && !answered[i];
  const atEnd = i >= frames.length - 1;

  useEffect(() => {
    if (!playing) return undefined;
    if (blocked || atEnd) {
      setPlaying(false);
      return undefined;
    }
    timer.current = setTimeout(() => setI((n) => n + 1), 1400);
    return () => clearTimeout(timer.current);
  }, [playing, i, blocked, atEnd]);

  const restart = (nextInput = input) => {
    setInput(nextInput);
    setI(0);
    setAnswered({});
    setPlaying(false);
  };

  const applyInput = (e) => {
    e.preventDefault();
    const res = parseInput(draft);
    if (!res.ok) {
      setInputError(res.error);
      return;
    }
    setInputError('');
    restart(res.value);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="grid min-w-0 grid-cols-1 content-start gap-3">
        <CodeView lines={code} active={frame.line} />
        {parseInput && (
          <form onSubmit={applyInput} className="rounded-xl border border-border-subtle p-3">
            <label htmlFor={inputId} className="text-xs text-content-muted">
              {inputLabel || 'Try your own input'}
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id={inputId}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                className="cf-input h-10 font-mono text-sm"
                spellCheck={false}
              />
              <button type="submit" className="cf-btn-secondary h-10 shrink-0">Run it</button>
            </div>
            {inputError && <p className="mt-1.5 text-xs text-red-500">{inputError}</p>}
          </form>
        )}
      </div>

      <div className="grid min-w-0 grid-cols-1 content-start gap-4 rounded-xl border border-border-subtle bg-surface-secondary p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-content-muted">step {i + 1} / {frames.length}</span>
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => restart()} className="rounded-md p-2 text-content-muted hover:bg-surface-elevated hover:text-content-primary" aria-label="Restart">
              <RotateCcw className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0} className="rounded-md p-2 text-content-muted hover:bg-surface-elevated hover:text-content-primary disabled:opacity-30" aria-label="Previous step">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setPlaying((p) => !p)} disabled={blocked || atEnd} className="rounded-md p-2 text-content-muted hover:bg-surface-elevated hover:text-content-primary disabled:opacity-30" aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button type="button" onClick={() => setI((n) => Math.min(frames.length - 1, n + 1))} disabled={blocked || atEnd} className="cf-btn-primary h-9 px-3 text-sm disabled:opacity-40">
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div key={i} className="cf-fade-up">
          <ViewStack views={frame.views} />
        </div>
        <p className="text-[15px] leading-relaxed text-content-primary">{frame.say}</p>
        {frame.ask && <Question ask={frame.ask} onCorrect={() => setAnswered((a) => ({ ...a, [i]: true }))} />}
        {atEnd && <p className="text-sm font-medium text-success">Done! Press restart to watch it again, or try your own input.</p>}
      </div>
    </div>
  );
}
