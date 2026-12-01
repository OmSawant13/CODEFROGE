import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Code2, Cpu, ShieldCheck, Terminal, Trophy } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Code2,
    title: 'Split-Pane Monaco IDE',
    description:
      'Solve in Python 3, JavaScript (Node.js), Java, or C++17 with resizable panes, draft persistence, and keyboard shortcuts.',
  },
  {
    icon: Cpu,
    title: 'Sandboxed Execution',
    description:
      'Every submission runs in a throwaway Docker container with no network, a read-only filesystem and hard time, memory and process limits.',
  },
  {
    icon: Trophy,
    title: 'Codeforces-Style Contests',
    description:
      'Compete in timed rounds with penalty scoring, countdown timers, and live Socket.io standings.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Developer Analytics',
    description:
      'Track Easy/Medium/Hard progress, coding streaks, language usage, and deduplicated global rankings.',
  },
];

const SAMPLE_SNIPPET = `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, target;
    cin >> n >> target;
    unordered_map<int, int> seen;
    for (int i = 0; i < n; ++i) {
        int x; cin >> x;
        if (seen.count(target - x)) {
            cout << seen[target - x] << " " << i << "\\n";
            return 0;
        }
        seen[x] = i;
    }
}`;

export default function LandingPage() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="cf-fade-up mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-md border border-border-subtle bg-surface-secondary px-3 py-1 font-mono text-xs text-accent">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ONLINE CODING JUDGE & CONTEST ARENA</span>
          </div>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-content-primary sm:text-5xl">
            Master algorithms. Compete under real constraints.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-content-secondary">
            Practice curated DSA problems, test edge cases in a LeetCode-grade Monaco workspace,
            and climb live contest standings—graded by a self-built Docker sandbox.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={isAuthenticated ? '/problems' : '/register'}
              className="cf-btn-primary px-5 py-2.5"
            >
              <span>{isAuthenticated ? 'Explore Problems' : 'Start Practicing'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/problems" className="cf-btn-secondary px-5 py-2.5">
              Browse Problem Set
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-border-subtle pt-6">
            <div>
              <p className="font-mono text-xl font-bold text-content-primary">4</p>
              <p className="text-xs text-content-muted">Languages</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-accent">Live</p>
              <p className="text-xs text-content-muted">Socket.io Contests</p>
            </div>
            <div>
              <p className="font-mono text-xl font-bold text-content-primary">100%</p>
              <p className="text-xs text-content-muted">Hidden Case Isolation</p>
            </div>
          </div>
        </div>

        {/* Code Editor Preview Card */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-neutral-500/80" />
                <span className="ml-2 font-mono text-xs text-content-secondary">two-sum.cpp</span>
              </div>
              <span className="rounded bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold text-neutral-950">
                Accepted · 12 ms
              </span>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-content-secondary">
              <code>{SAMPLE_SNIPPET}</code>
            </pre>
            <div className="flex items-center justify-between border-t border-border-subtle bg-surface px-4 py-2 font-mono text-[11px] text-content-muted">
              <span>Testcases: 5 / 5 passed</span>
              <span className="text-accent">O(n) Time · O(n) Space</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="cf-card-hover rounded-xl border border-border-subtle bg-surface-secondary p-5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-md border border-border-subtle bg-surface-elevated text-accent">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-sm font-semibold text-content-primary">{title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-content-secondary">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
