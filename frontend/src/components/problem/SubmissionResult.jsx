import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

/*
 * The moment after pressing Submit.
 *   judging: a segmented bar that fills as each hidden test really finishes (socket progress)
 *   accepted: the check draws itself, a short confetti burst, numbers count up, "beats X%" bars
 *   failed: a small shake, the failing test marked red on the bar, and the error output
 * Every animation is skipped when the user prefers reduced motion.
 */

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const LANGUAGE_NAMES = { python: 'Python', javascript: 'JavaScript', java: 'Java', cpp17: 'C++' };
const LIMIT_VERDICTS = ['Time Limit Exceeded', 'Memory Limit Exceeded', 'Output Limit Exceeded'];

function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(() => (reducedMotion() ? target : 0));
  useEffect(() => {
    if (reducedMotion() || !Number.isFinite(target)) {
      setValue(target);
      return undefined;
    }
    let raf;
    const start = window.performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(target * (1 - (1 - t) ** 3));
      if (t < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

/** One-shot confetti burst drawn on a canvas over the panel. */
function Confetti() {
  const ref = useRef(null);
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    const css = window.getComputedStyle(document.documentElement);
    const colors = [
      `rgb(${css.getPropertyValue('--success-rgb').trim().replace(/ /g, ',')})`,
      `rgb(${css.getPropertyValue('--accent-rgb').trim().replace(/ /g, ',')})`,
      '#f5c542',
      '#ff7a7a',
    ];
    const parts = Array.from({ length: 90 }, () => ({
      x: 56,
      y: 48,
      vx: Math.cos(Math.random() * Math.PI * 2) * (2 + Math.random() * 6) + 3,
      vy: -3 - Math.random() * 6,
      size: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
    let raf;
    const start = window.performance.now();
    const frame = (now) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = Math.max(0, 1 - elapsed / 1600);
      for (const p of parts) {
        p.vy += 0.18;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      if (elapsed < 1600) raf = window.requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, width, height);
    };
    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}

function VerdictMark({ ok, tone }) {
  const color = ok ? 'text-success' : tone === 'limit' ? 'text-amber-500' : 'text-red-500';
  return (
    <svg viewBox="0 0 52 52" className={`h-12 w-12 shrink-0 ${color} ${ok ? 'rl-pop' : ''}`} aria-hidden="true">
      <circle cx="26" cy="26" r="23" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <circle cx="26" cy="26" r="23" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="rl-draw" style={{ '--len': 145 }} transform="rotate(-90 26 26)" />
      {ok ? (
        <path d="M15 27 l7 7 l15 -16" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" className="rl-draw rl-draw-late" style={{ '--len': 36 }} />
      ) : (
        <path d="M18 18 L34 34 M34 18 L18 34" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" className="rl-draw rl-draw-late" style={{ '--len': 46 }} />
      )}
    </svg>
  );
}

/** Segmented bar: one segment per hidden test (a continuous bar for very many tests). */
function TestBar({ total, verdicts, judging }) {
  if (!total) {
    return <div className="rl-shimmer h-2 rounded-full bg-surface-elevated" />;
  }
  if (total > 40) {
    const done = verdicts.length;
    const failed = verdicts.some((v) => v !== 'Accepted');
    return (
      <div className="h-2 overflow-hidden rounded-full bg-surface-elevated">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${failed ? 'bg-red-500' : 'bg-success'}`}
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
    );
  }
  return (
    <div className="flex gap-1" role="img" aria-label={`${verdicts.filter((v) => v === 'Accepted').length} of ${total} tests passed`}>
      {Array.from({ length: total }, (_, i) => {
        const v = verdicts[i];
        let cls = 'bg-surface-elevated';
        if (v === 'Accepted') cls = 'bg-success rl-seg-in';
        else if (v && LIMIT_VERDICTS.includes(v)) cls = 'bg-amber-500 rl-seg-in';
        else if (v) cls = 'bg-red-500 rl-seg-in';
        else if (judging && i === verdicts.length) cls = 'bg-accent/60 animate-pulse';
        return <span key={i} className={`h-2 flex-1 rounded-full transition-colors ${cls}`} />;
      })}
    </div>
  );
}

function Stat({ label, value, unit, beats }) {
  const shown = useCountUp(value);
  const bar = useCountUp(beats ?? 0, 1100);
  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs text-content-muted">{label}</span>
        {beats !== undefined && <span className="text-xs text-content-secondary">beats <b className="text-content-primary">{bar.toFixed(1)}%</b></span>}
      </div>
      <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-content-primary">
        {unit === 'MB' ? shown.toFixed(1) : Math.round(shown)}
        <span className="ml-1 text-sm font-normal text-content-muted">{unit}</span>
      </p>
      {beats !== undefined && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-elevated">
          <div className="h-full rounded-full bg-success" style={{ width: `${bar}%` }} />
        </div>
      )}
    </div>
  );
}

export default function SubmissionResult({ phase, progress, submission, firstSolvePoints, returnTo }) {
  const total = progress?.total || submission?.totalTestCases || 0;
  const verdicts = progress?.verdicts || [];

  if (phase === 'judging') {
    return (
      <div className="rounded-xl border border-border-subtle bg-surface-secondary p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-sm font-medium">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border-strong border-t-accent" />
            Judging on hidden tests
          </span>
          <span className="font-mono text-xs text-content-muted">
            {total ? `test ${Math.min(verdicts.length + 1, total)} / ${total}` : 'starting sandbox…'}
          </span>
        </div>
        <TestBar total={total} verdicts={verdicts} judging />
      </div>
    );
  }

  if (!submission) return null;
  const ok = submission.verdict === 'Accepted';
  const tone = LIMIT_VERDICTS.includes(submission.verdict) ? 'limit' : 'error';
  // Reconstruct the bar for the final state when live progress was missed (e.g. socket offline).
  const finalVerdicts =
    verdicts.length > 0
      ? verdicts
      : [
          ...Array(submission.passedTestCases || 0).fill('Accepted'),
          ...(ok || submission.failedTestCase === null || submission.failedTestCase === undefined ? [] : [submission.verdict]),
        ];
  const failedAt = !ok && submission.failedTestCase !== null && submission.failedTestCase !== undefined ? submission.failedTestCase + 1 : null;
  const detail = submission.compileOutput || submission.errorMessage;

  return (
    <div
      key={submission._id}
      className={`relative overflow-hidden rounded-xl border p-4 ${
        ok ? 'border-success/30 bg-success-muted' : 'rl-shake border-border-subtle bg-surface-secondary'
      }`}
    >
      {ok && <Confetti />}
      <div className="relative flex items-center gap-4">
        <VerdictMark ok={ok} tone={tone} />
        <div className="min-w-0">
          <p
            className={`text-2xl font-semibold tracking-tight ${
              ok ? 'text-success' : tone === 'limit' ? 'text-amber-600 dark:text-amber-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {submission.verdict}
          </p>
          <p className="text-sm text-content-secondary">
            {submission.verdict === 'Compilation Error'
              ? 'Fix the error below and submit again.'
              : `${submission.passedTestCases} / ${submission.totalTestCases} tests passed${failedAt ? ` · failed on test ${failedAt}` : ''}`}
          </p>
        </div>
        {ok && firstSolvePoints > 0 && (
          <span className="rl-pop ml-auto rounded-full border border-success/40 px-3 py-1 text-xs font-semibold text-success">
            First solve · +{firstSolvePoints} pts
          </span>
        )}
      </div>

      {submission.verdict !== 'Compilation Error' && total > 0 && (
        <div className="relative mt-4">
          <TestBar total={total} verdicts={finalVerdicts} judging={false} />
        </div>
      )}

      {ok && (
        <div className="relative mt-4 grid gap-3 sm:grid-cols-2">
          <Stat label="Runtime" value={submission.executionTime || 0} unit="ms" beats={submission.stats?.runtimeBeats} />
          <Stat label="Memory" value={(submission.memoryUsed || 0) / 1024} unit="MB" beats={submission.stats?.memoryBeats} />
        </div>
      )}
      {ok && returnTo && (
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/40 bg-surface p-4">
          <span className="font-medium text-success">Checkpoint passed! The next concept is unlocked.</span>
          <Link to={returnTo} className="cf-btn-primary h-10">Back to the lesson →</Link>
        </div>
      )}
      {ok && submission.stats && (
        <p className="relative mt-2 text-xs text-content-muted">
          Compared with {submission.stats.acceptedSubmissions} accepted {LANGUAGE_NAMES[submission.language] || submission.language}{' '}
          {submission.stats.acceptedSubmissions === 1 ? 'submission' : 'submissions'} to this problem.
        </p>
      )}

      {!ok && detail && (
        <pre className="relative mt-4 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-surface px-3 py-2.5 font-mono text-[12.5px] text-red-600 dark:text-red-300">
          {detail}
        </pre>
      )}
      {!ok && !detail && submission.verdict === 'Wrong Answer' && (
        <p className="relative mt-3 text-sm text-content-secondary">
          Your function returned a different value on a hidden test. Check edge cases: empty input, duplicates, negatives, the largest sizes.
        </p>
      )}
    </div>
  );
}
