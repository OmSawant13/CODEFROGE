import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Flame, TrendingUp, Trophy } from 'lucide-react';
import { userApi } from '../api/userApi';
import { DifficultyBadge, VerdictBadge } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await userApi.getDashboard();
        if (!cancelled) setData(res.data);
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'Failed to load dashboard.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error || !data) {
    return <div className="p-10 text-center text-sm text-red-400">{error}</div>;
  }

  const { user, stats, sprints = [], recentSubmissions, recommendedProblems, upcomingContests } = data;
  const { difficultyBreakdown } = stats;
  const completedSprints = sprints.filter((s) => s.completed).length;

  const cards = [
    { label: 'Solved Problems', value: user.totalSolved, icon: CheckCircle2 },
    { label: 'Sprints Done', value: `${completedSprints} / ${sprints.length || 4}`, icon: Award },
    { label: 'Current Streak', value: `${user.currentStreak}d`, icon: Flame },
    { label: 'Global Rank', value: `#${stats.globalRank}`, icon: Trophy },
  ];

  const diffRows = [
    {
      label: 'Easy',
      solved: difficultyBreakdown.easy.solved,
      total: difficultyBreakdown.easy.total,
      barColor: 'bg-stone-500 dark:bg-neutral-300',
      textColor: 'text-stone-700 dark:text-amber-200',
    },
    {
      label: 'Medium',
      solved: difficultyBreakdown.medium.solved,
      total: difficultyBreakdown.medium.total,
      barColor: 'bg-accent',
      textColor: 'text-accent',
    },
    {
      label: 'Hard',
      solved: difficultyBreakdown.hard.solved,
      total: difficultyBreakdown.hard.total,
      barColor: 'bg-red-500',
      textColor: 'text-red-400',
    },
  ];

  return (
    <div className="cf-fade-up mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">
            Dashboard — <span className="font-mono text-accent">{user.username}</span>
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Real-time progress, submission streaks, and upcoming contests.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-secondary px-3 py-1.5 font-mono text-xs text-content-primary">
            <Award className="h-4 w-4 text-accent" />
            {user.totalPoints} pts
          </span>
          <Link to="/problems" className="cf-btn-primary px-4 py-2 text-xs">
            Solve Problems
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
            <div className="flex items-center justify-between text-content-secondary">
              <span className="text-xs font-medium uppercase tracking-wider">{label}</span>
              <Icon className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-3 font-mono text-2xl font-bold text-content-primary">{value}</p>
          </div>
        ))}
      </div>

      {/* Difficulty Breakdown & Daily Activity Chart */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5 space-y-4">
          <h2 className="text-sm font-semibold text-content-primary">Difficulty Progress</h2>
          <div className="space-y-4">
            {diffRows.map((row) => {
              const pct = row.total > 0 ? Math.min(100, (row.solved / row.total) * 100) : 0;
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className={`font-medium ${row.textColor}`}>{row.label}</span>
                    <span className="font-mono text-content-secondary">
                      {row.solved} / {row.total}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface">
                    <div
                      className={`h-full transition-all duration-500 ease-out ${row.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-content-primary">
            Daily Coding Activity (Last 30 Days)
          </h2>
          {stats.dailyChart?.length > 0 ? (
            <div className="mt-4 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.dailyChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#a1a1aa' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1a1a',
                      border: '1px solid #2e2e2e',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#eff1f6',
                    }}
                  />
                  <Bar dataKey="submissions" name="Total" fill="#52525b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="accepted" name="Accepted" fill="rgb(var(--accent-rgb))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-12 text-center text-xs text-content-muted">
              Submit solutions to track your daily coding activity.
            </p>
          )}
        </div>
      </div>

      {/* Placement Sprints Progress */}
      {sprints.length > 0 && (
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-content-primary">Placement Sprints</h2>
              <p className="mt-0.5 text-xs text-content-muted">
                {completedSprints} of {sprints.length} target package tracks completed · Acceptance {stats.acceptanceRate}%
              </p>
            </div>
            <Link to="/sprint" className="text-xs text-accent hover:underline">
              Open roadmap
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {sprints.map((s) => {
              const pct = s.problemCount > 0 ? Math.min(100, (s.solvedCount / s.problemCount) * 100) : 0;
              return (
                <Link
                  key={s.id}
                  to={`/sprint/${s.id}`}
                  className={`rounded-xl border p-4 transition-colors hover:border-border-strong ${
                    s.completed ? 'border-success/40 bg-success-muted/40' : 'border-border-subtle bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-base font-semibold text-content-primary">{s.label}</span>
                    {s.completed ? (
                      <span className="rounded-full bg-success-muted px-2 py-0.5 font-mono text-[11px] font-medium text-success">
                        Completed
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-content-muted">
                        {s.solvedCount}/{s.problemCount}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 truncate text-xs text-content-secondary">{s.title}</p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-elevated">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${s.completed ? 'bg-success' : 'bg-accent'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Recommended Problems, Upcoming Contests & Recent Submissions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <h2 className="text-sm font-semibold text-content-primary">Recommended Next</h2>
          <div className="mt-3 space-y-2.5">
            {recommendedProblems.length === 0 ? (
              <p className="text-xs text-content-muted">You solved all published problems!</p>
            ) : (
              recommendedProblems.map((p) => (
                <Link
                  key={p._id}
                  to={`/problems/${p.slug}`}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs hover:border-accent/50"
                >
                  <span className="font-medium text-content-primary">{p.title}</span>
                  <DifficultyBadge difficulty={p.difficulty} />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-content-primary">Upcoming Contests</h2>
            <Link to="/contests" className="text-xs text-accent hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {upcomingContests.length === 0 ? (
              <p className="text-xs text-content-muted">No upcoming contests scheduled.</p>
            ) : (
              upcomingContests.map((c) => (
                <Link
                  key={c._id}
                  to={`/contests/${c._id}`}
                  className="block rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs hover:border-accent/50"
                >
                  <p className="font-medium text-content-primary">{c.title}</p>
                  <p className="mt-0.5 text-content-muted">
                    Starts {new Date(c.startTime).toLocaleString()}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-secondary p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-content-primary">Recent Submissions</h2>
            <Link to="/submissions" className="text-xs text-accent hover:underline">
              History
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {recentSubmissions.length === 0 ? (
              <p className="text-xs text-content-muted">No submissions yet.</p>
            ) : (
              recentSubmissions.slice(0, 5).map((s) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between rounded-lg border border-border-subtle bg-surface px-3 py-2 text-xs"
                >
                  <Link
                    to={s.problemId ? `/problems/${s.problemId.slug}` : '#'}
                    className="truncate font-medium text-content-primary hover:text-accent"
                  >
                    {s.problemId?.title || 'Problem'}
                  </Link>
                  <VerdictBadge verdict={s.verdict} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
