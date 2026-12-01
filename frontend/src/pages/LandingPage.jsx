import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { problemApi } from '../api/problemApi';
import RunTerminal from '../components/brand/RunTerminal';
import { DifficultyBadge } from '../components/common/Badges';

const STEPS = [
  {
    title: 'Write',
    body: 'A real editor with Python, JavaScript, Java and C++. Your draft saves as you type.',
    demo: (
      <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-content-secondary">
        <span className="text-accent">for</span> i, x <span className="text-accent">in</span> enumerate(nums):{'\n'}
        {'    '}<span className="text-accent">if</span> target - x <span className="text-accent">in</span> seen:{'\n'}
        {'        '}<span className="text-accent">print</span>(seen[target - x], i)
      </pre>
    ),
  },
  {
    title: 'Run',
    body: 'Press ⌘↵. Your code runs in an isolated sandbox and every test reports back in about a second.',
    demo: (
      <div className="grid gap-1.5 font-mono text-[13px]">
        <span><span className="text-success">✓</span> sample 1 <span className="text-content-muted">18 ms</span></span>
        <span><span className="text-success">✓</span> sample 2 <span className="text-content-muted">16 ms</span></span>
        <span><span className="text-red-500 dark:text-red-400">✕</span> hidden 2 <span className="text-content-muted">negatives</span></span>
      </div>
    ),
  },
  {
    title: 'Understand',
    body: 'When a test fails you see the input, the expected output and yours, side by side.',
    demo: (
      <div className="grid grid-cols-2 gap-2 font-mono text-[13px]">
        <span className="rounded-md border border-border-subtle px-2 py-1.5">
          <span className="block font-sans text-[11px] text-content-muted">expected</span>1 2
        </span>
        <span className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1.5">
          <span className="block font-sans text-[11px] text-content-muted">yours</span>2 1
        </span>
      </div>
    ),
  },
];

const SANDBOX_FACTS = [
  ['No network', 'Code cannot reach the internet or other machines.'],
  ['Read-only system', 'Only a small scratch folder in memory is writable.'],
  ['Hard limits', 'Time, memory, output size and process count are capped.'],
  ['Unprivileged', 'Your program runs as nobody, never as root.'],
];

export default function LandingPage() {
  const [starters, setStarters] = useState([]);

  useEffect(() => {
    problemApi
      .getProblems({ limit: 3, difficulty: 'Easy' })
      .then((res) => setStarters(res.data.problems || []))
      .catch(() => {});
  }, []);

  const firstSlug = starters[0]?.slug || 'two-sum';

  return (
    <div>
      {/* Hero */}
      <section className="rl-grid relative overflow-hidden border-b border-border-subtle">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <div className="cf-fade-up">
            <h1 className="text-[clamp(44px,6.4vw,80px)] font-semibold leading-[0.98] tracking-tightest">
              Write it.
              <br />
              Run it.
              <br />
              <span className="text-content-muted">Ship the answer.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-content-secondary">
              A fast, quiet place to practice coding interview problems. Every run streams its tests
              live, and you see exactly where your code breaks.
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
          <div className="flex justify-center lg:justify-end">
            <RunTerminal />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
          From blank file to accepted in three moves.
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <div
              key={s.title}
              className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-secondary p-6"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-sm text-content-muted">{i + 1}</span>
                <h3 className="text-xl font-semibold tracking-tight">{s.title}</h3>
              </div>
              <p className="text-content-secondary">{s.body}</p>
              <div className="mt-auto rounded-xl border border-border-subtle bg-surface p-4">{s.demo}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Starter problems */}
      {starters.length > 0 && (
        <section className="border-y border-border-subtle bg-surface-secondary">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Start with these.</h2>
              <Link to="/problems" className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-hover">
                All problems <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {starters.map((p, i) => (
                <Link
                  key={p._id}
                  to={`/problems/${p.slug}`}
                  className="group flex flex-col gap-3 rounded-2xl border border-border-subtle bg-surface p-6 transition-colors hover:border-border-strong"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-content-muted">0{i + 1}</span>
                    <DifficultyBadge difficulty={p.difficulty} />
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight">{p.title}</h3>
                  <p className="text-sm text-content-muted">{(p.tags || []).slice(0, 2).join(' · ')}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-content-secondary group-hover:text-content-primary">
                    Solve <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sandbox */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Graded like a real judge.</h2>
          <p className="mt-4 max-w-md text-content-secondary">
            Every submission gets its own throwaway container, compiles once, runs against hidden tests
            and is destroyed. Verdicts include Accepted, Wrong Answer, Time, Memory and Output Limit
            Exceeded, Runtime Error and Compilation Error.
          </p>
        </div>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border-subtle bg-border-subtle sm:grid-cols-2">
          {SANDBOX_FACTS.map(([title, body]) => (
            <div key={title} className="bg-surface p-6">
              <p className="font-mono text-sm text-accent">{title}</p>
              <p className="mt-2 text-content-secondary">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="rl-grid border-t border-border-subtle">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-20 sm:px-6 md:flex-row md:items-center md:justify-between">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Your first problem takes ten minutes.</h2>
          <Link to={`/problems/${firstSlug}`} className="cf-btn-primary h-12 px-6 text-base">
            Start practicing <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
