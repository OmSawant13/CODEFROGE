import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { problemApi } from '../api/problemApi';
import RunTerminal from '../components/brand/RunTerminal';
import SprintShowcase from '../components/brand/SprintShowcase';
import { PenArrow, PenNote, TraceNotebook } from '../components/brand/Notebook';
import { DifficultyBadge } from '../components/common/Badges';

const TRACE_STEPS = [
  ['Run your code', 'Press ⌘↵. Samples run in a sandbox in about a second.'],
  ['A test fails', 'You see the input, the expected output and yours, side by side.'],
  ['Replay it', 'Runlane traces your variables step by step and circles the moment it went wrong.'],
];

// Real flags from backend/src/judge/sandbox.js, explained in plain words.
const SANDBOX_SPEC = [
  ['--network none', 'No internet. Code cannot call out or reach other machines.'],
  ['--read-only', 'The system is frozen. Only a small scratch folder in memory is writable.'],
  ['--memory 512m', 'Hard memory cap with no swap, so Memory Limit Exceeded is exact.'],
  ['--pids-limit 128', 'Caps processes and threads. Fork bombs stop here.'],
  ['--user nobody', 'Your program never runs as root.'],
];

export default function LandingPage() {
  const [starters, setStarters] = useState([]);

  useEffect(() => {
    problemApi
      .getProblems({ limit: 3, difficulty: 'Easy' })
      .then((res) => setStarters(res.data.problems || []))
      .catch(() => { });
  }, []);

  const firstSlug = starters[0]?.slug || 'two-sum';

  return (
    <div>
      {/* Hero */}
      <section className="rl-grid relative overflow-hidden border-b border-border-subtle">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="cf-fade-up">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-medium text-content-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Built for Indian placements · 3 LPA to 25+ LPA
            </span>
            <h1 className="text-[clamp(44px,6.4vw,80px)] font-semibold leading-[1.08] tracking-tightest">
              Write it.
              <br />
              Run it.
              <br />
              <span className="text-content-muted">Ship the answer.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-content-secondary">
              100% placement-focused learning — the Indian way, for the Indians, by the Indians.
              Every run streams live, and you see{' '}
              <span className="rl-highlight text-content-primary">exactly where your code breaks</span>.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={`/problems/${firstSlug}`} className="cf-btn-primary h-12 px-6 text-base">
                Start practicing <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/problems" className="cf-btn-secondary h-12 px-6 text-base">
                Browse problems
              </Link>
            </div>
            <p className="mt-5 text-sm text-content-muted">
              Free · Python, JavaScript, Java and C++ · <kbd>⌘K</kbd> to search
            </p>
          </div>
          <div className="relative flex justify-center lg:justify-end">
            <RunTerminal />
            <div className="pointer-events-none absolute -bottom-14 left-2 hidden items-end gap-1 lg:flex xl:-left-6">
              <PenArrow direction="up" className="h-9 w-12" />
              <PenNote rotate={-5}>all green, ship it!</PenNote>
            </div>
          </div>
        </div>
      </section>

      {/* Package ladder & live dry-run preview */}
      <SprintShowcase />

      {/* Trace mode */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 py-24 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border-subtle px-3 py-1 text-xs font-medium text-content-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Trace mode · coming soon
          </span>
          <h2 className="mt-5 text-[clamp(32px,4vw,48px)] font-semibold leading-[1.05] tracking-tightest">
            Stuck? See your code <span className="rl-highlight">think</span>, line by line.
          </h2>
          <ol className="mt-8 grid gap-5">
            {TRACE_STEPS.map(([title, body], i) => (
              <li key={title} className="grid grid-cols-[32px_minmax(0,1fr)] gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border-strong font-mono text-[13px] text-content-secondary">
                  {i + 1}
                </span>
                <span>
                  <span className="font-semibold">{title}</span>
                  <span className="mt-0.5 block text-content-secondary">{body}</span>
                </span>
              </li>
            ))}
          </ol>
          <PenNote className="mt-6" rotate={-2}>“oh, THAT’s why it broke”</PenNote>
        </div>
        <div className="flex min-w-0 justify-center lg:justify-end">
          <TraceNotebook />
        </div>
      </section>

      {/* Start here */}
      {starters.length > 0 && (
        <section className="border-y border-border-subtle bg-surface-secondary">
          <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[clamp(32px,4vw,48px)] font-semibold leading-[1.05] tracking-tightest">
                  Start here.
                </h2>
                <p className="mt-3 text-content-secondary">Three short problems, each one teaches a single idea.</p>
              </div>
              <Link to="/problems" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover">
                All problems <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <ol className="mt-10 overflow-hidden rounded-2xl border border-border-subtle bg-surface">
              {starters.map((p, i) => (
                <li key={p._id} className="border-b border-border-subtle last:border-b-0">
                  <Link
                    to={`/problems/${p.slug}`}
                    className="group grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 px-5 py-6 transition-colors hover:bg-surface-secondary sm:grid-cols-[80px_minmax(0,1fr)_auto_auto] sm:px-8"
                  >
                    <span className="font-mono text-3xl font-medium text-content-muted sm:text-4xl">0{i + 1}</span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="text-xl font-semibold tracking-tight sm:text-2xl">{p.title}</span>
                        {i === 0 && (
                          <span className="hidden items-center gap-1 sm:inline-flex">
                            <PenArrow direction="left" className="h-6 w-10" />
                            <PenNote rotate={-4}>start here</PenNote>
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-sm text-content-muted">{(p.tags || []).slice(0, 2).join(' · ')}</span>
                    </span>
                    <span className="hidden sm:block">
                      <DifficultyBadge difficulty={p.difficulty} />
                    </span>
                    <ArrowRight className="h-5 w-5 text-content-muted transition-transform group-hover:translate-x-1 group-hover:text-content-primary" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Sandbox spec sheet */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-4 py-24 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div>
          <h2 className="text-[clamp(32px,4vw,48px)] font-semibold leading-[1.05] tracking-tightest">
            Graded like a real judge.
          </h2>
          <p className="mt-5 max-w-md text-content-secondary">
            Every submission gets its own throwaway container. It compiles once, runs against hidden
            tests, reports time and memory, and is destroyed. Seven verdicts, from Accepted to
            Output Limit Exceeded.
          </p>
        </div>
        <div className="relative">
          <dl className="overflow-hidden rounded-2xl border border-border-subtle">
            {SANDBOX_SPEC.map(([flag, meaning]) => (
              <div
                key={flag}
                className="grid gap-1 border-b border-border-subtle px-5 py-4 last:border-b-0 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6"
              >
                <dt className="font-mono text-sm text-accent">{flag}</dt>
                <dd className="text-content-secondary">{meaning}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex items-center justify-end gap-1 lg:absolute lg:-bottom-12 lg:right-4 lg:mt-0">
            <PenArrow direction="up" className="h-8 w-11" />
            <PenNote rotate={-3}>yes, we tested a fork bomb</PenNote>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="rl-grid border-t border-border-subtle">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-24 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-[clamp(32px,4vw,48px)] font-semibold leading-[1.05] tracking-tightest">
              Your first problem takes ten minutes.
            </h2>
            <PenNote className="mt-3" rotate={-2}>you’ve got this</PenNote>
          </div>
          <Link to={`/problems/${firstSlug}`} className="cf-btn-primary h-12 px-6 text-base">
            Start practicing <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
