import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Code2, Cpu, ShieldCheck, Trophy } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Code2,
    title: 'Multi-Language Monaco Workspace',
    description:
      'Write and test solutions in Python 3, JavaScript (Node.js), Java, and C++17 with language-aware templates.',
  },
  {
    icon: Cpu,
    title: 'Isolated Judge0 Execution',
    description:
      'Every submission is compiled and verified server-side against hidden test cases with strict time and memory limits.',
  },
  {
    icon: Trophy,
    title: 'Live Contests & Rankings',
    description:
      'Compete in timed algorithmic rounds with real-time Socket.io leaderboards and duplicate-proof scoring.',
  },
  {
    icon: ShieldCheck,
    title: 'Production Security & RBAC',
    description:
      'JWT access tokens, rotating HttpOnly refresh cookies, Zod validation, and backend-enforced role authorization.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-500">
          <span>MERN + Judge0 Online Coding Judge</span>
        </div>
        <h1 className="mt-6 text-4xl font-bold tracking-tight text-content-primary sm:text-5xl">
          Sharpen algorithms. Ship verified code under real constraints.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-content-secondary sm:text-lg">
          CodeForge is a developer-first competitive programming and DSA practice platform featuring
          sandboxed code execution, hidden test-case grading, contest rooms, and detailed coding
          analytics.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to={isAuthenticated ? '/dashboard' : '/register'}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
          >
            <span>{isAuthenticated ? 'Go to Dashboard' : 'Start Solving'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {!isAuthenticated && (
            <Link
              to="/login"
              className="rounded-lg border border-border-subtle bg-surface-secondary px-5 py-2.5 text-sm font-semibold text-content-primary hover:bg-surface-elevated transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      <div className="mt-16 grid gap-5 sm:grid-cols-2">
        {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="rounded-xl border border-border-subtle bg-surface-secondary p-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-content-primary">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-content-secondary">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
