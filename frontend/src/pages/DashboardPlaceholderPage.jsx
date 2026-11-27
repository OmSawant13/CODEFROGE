import { useSelector } from 'react-redux';
import { Award, CheckCircle2, Flame, Shield, Terminal } from 'lucide-react';

export default function DashboardPlaceholderPage() {
  const { user } = useSelector((state) => state.auth);

  const stats = [
    { label: 'Total Solved', value: user?.totalSolved ?? 0, icon: CheckCircle2 },
    { label: 'Total Points', value: user?.totalPoints ?? 0, icon: Award },
    { label: 'Current Streak', value: `${user?.currentStreak ?? 0}d`, icon: Flame },
    { label: 'Account Role', value: user?.role ?? 'student', icon: Shield },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">
            Welcome back, <span className="font-mono text-emerald-500">{user?.username}</span>
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Phase 1 authentication, refresh token rotation, and RBAC session are active.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 self-start rounded-lg border border-border-subtle bg-surface-secondary px-3 py-1.5 font-mono text-xs text-content-secondary">
          <Terminal className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
          <span>Phase 1 Foundation Ready</span>
        </span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-border-subtle bg-surface-secondary p-5"
          >
            <div className="flex items-center justify-between text-content-secondary">
              <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
              <Icon className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-content-primary">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-border-subtle bg-surface-secondary p-6">
        <h2 className="text-base font-semibold text-content-primary">Upcoming Modules</h2>
        <p className="mt-1 text-sm text-content-secondary">
          Next up in Phase 2: Problem CRUD, Problem Explorer with category/difficulty filters, and
          Problem Details view backed by MongoDB.
        </p>
      </div>
    </div>
  );
}
