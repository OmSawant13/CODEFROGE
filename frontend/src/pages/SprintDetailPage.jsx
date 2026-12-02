import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, BookOpen, ChevronLeft, Lock } from 'lucide-react';
import { sprintApi } from '../api/sprintApi';
import { DifficultyBadge, ProblemStatusIcon } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';

function Ring({ value, total }) {
  const pct = total ? value / total : 0;
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="h-24 w-24" role="img" aria-label={`${value} of ${total} solved`}>
      <circle cx="40" cy="40" r={r} fill="none" stroke="var(--border-subtle)" strokeWidth="7" />
      <circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        stroke="rgb(var(--success-rgb))"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        transform="rotate(-90 40 40)"
        style={{ transition: 'stroke-dashoffset 700ms ease' }}
      />
      <text x="40" y="45" textAnchor="middle" className="fill-current font-mono text-[15px] font-semibold">
        {Math.round(pct * 100)}%
      </text>
    </svg>
  );
}

export default function SprintDetailPage() {
  const { id } = useParams();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [sprint, setSprint] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setSprint(null);
    setError('');
    sprintApi
      .get(id)
      .then((res) => setSprint(res.data.sprint))
      .catch((err) => setError(err?.response?.status === 404 ? 'This sprint does not exist.' : 'Could not load the sprint.'));
  }, [id, isAuthenticated]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-content-secondary">{error}</p>
        <Link to="/sprint" className="cf-btn-secondary mt-6">All sprints</Link>
      </div>
    );
  }
  if (!sprint) return <Spinner label="Loading sprint..." />;

  return (
    <div className="cf-fade-up mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <Link to="/sprint" className="inline-flex items-center gap-1 text-sm text-content-muted hover:text-content-primary">
        <ChevronLeft className="h-4 w-4" /> All sprints
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-8">
        <div className="max-w-2xl">
          <p className="font-mono text-5xl font-semibold tracking-tight">{sprint.label}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">{sprint.title}</h1>
          <p className="mt-1 text-content-muted">{sprint.audience}</p>
          <p className="mt-4 text-content-secondary">{sprint.rounds}</p>
          {sprint.previous.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-content-muted">Builds on</span>
              {sprint.previous.map((p) => (
                <Link key={p.id} to={`/sprint/${p.id}`} className="rounded-full border border-border-subtle px-3 py-1 text-content-secondary hover:border-border-strong hover:text-content-primary">
                  {p.label}
                  {isAuthenticated && <span className="ml-1.5 text-content-muted">{p.solvedCount}/{p.problemCount}</span>}
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-border-subtle bg-surface-secondary p-5">
          {isAuthenticated ? (
            <Ring value={sprint.solvedCount} total={sprint.problemCount} />
          ) : null}
          <div className="text-sm">
            <p className="font-semibold">{sprint.conceptCount} concepts · {sprint.problemCount} problems</p>
            <p className="text-content-muted">Days {sprint.days[0]}–{sprint.days[1]} of the plan · 1-3 hours a day</p>
            {isAuthenticated ? (
              <p className="mt-1 text-content-secondary">{sprint.solvedCount} solved so far</p>
            ) : (
              <Link to="/register" className="mt-1 inline-block text-accent hover:text-accent-hover">Sign up to track progress</Link>
            )}
          </div>
        </div>
      </div>

      <ol className="mt-12 grid gap-4">
        {sprint.concepts.map((c, i) => {
          const pct = c.problems.length ? (c.solvedCount / c.problems.length) * 100 : 0;
          const done = c.problems.length > 0 && c.solvedCount === c.problems.length;
          return (
            <li key={c.id} className={`overflow-hidden rounded-2xl border border-border-subtle transition-opacity ${c.unlocked ? '' : 'opacity-60'}`}>
              <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:p-6">
                <div className="self-start sm:sticky sm:top-20">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-sm ${
                        done ? 'border-success bg-success text-surface' : 'border-border-strong text-content-secondary'
                      }`}
                    >
                      {!c.unlocked ? <Lock className="h-3.5 w-3.5" /> : done || c.passed ? '✓' : i + 1}
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight">{c.name}</h2>
                      <p className="text-xs text-content-muted">
                        {c.days[0] === c.days[1] ? `Day ${c.days[0]}` : `Days ${c.days[0]}–${c.days[1]}`}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-4 grid gap-1.5 pl-11 text-sm text-content-secondary">
                    {c.learn.map((l) => (
                      <li key={l} className="list-disc">{l}</li>
                    ))}
                  </ul>
                  <div className="mt-5 pl-11">
                    {c.unlocked ? (
                      <Link to={`/sprint/${sprint.id}/learn/${c.id}`} className="cf-btn-primary h-10">
                        <BookOpen className="h-4 w-4" /> Learn the concept
                      </Link>
                    ) : (
                      <p className="flex items-start gap-2 text-sm text-content-muted">
                        <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                        {isAuthenticated
                          ? `Unlocks when you pass the ${sprint.concepts[i - 1].name} checkpoint${sprint.concepts[i - 1].checkpoint ? ` (${sprint.concepts[i - 1].checkpoint.title})` : ''}.`
                          : 'Sign in to unlock concepts as you pass each checkpoint.'}
                      </p>
                    )}
                    {c.checkpoint && c.unlocked && (
                      <p className="mt-3 text-sm text-content-muted">
                        Checkpoint: <span className={c.passed ? 'text-success' : 'text-content-secondary'}>{c.checkpoint.title}{c.passed ? ' ✓' : ''}</span>
                      </p>
                    )}
                  </div>
                  {isAuthenticated && (
                    <div className="mt-4 pl-11">
                      <div className="mb-1 text-xs text-content-muted">{c.solvedCount} / {c.problems.length} solved</div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-surface-elevated">
                        <div className="h-full rounded-full bg-success transition-[width] duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                </div>
                <div className="overflow-hidden rounded-xl border border-border-subtle">
                  {c.problems.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/problems/${p.slug}`}
                      className="group grid grid-cols-[20px_minmax(0,1fr)_auto_auto_16px] items-center gap-3 border-b border-border-subtle px-4 py-3 text-sm last:border-b-0 hover:bg-surface-secondary"
                    >
                      <ProblemStatusIcon status={p.solved ? 'solved' : undefined} />
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-medium">{p.title}</span>
                        {c.checkpoint?.slug === p.slug && (
                          <span className="shrink-0 rounded-full border border-accent/50 px-2 py-px text-[11px] text-accent">checkpoint</span>
                        )}
                        {p.difficulty === 'Hard' && sprint.id !== '25-lpa' && (
                          <span className="shrink-0 rounded-full border border-border-subtle px-2 py-px text-[11px] text-content-muted" title="Harder than this level needs. Try it after the rest.">
                            stretch
                          </span>
                        )}
                      </span>
                      <span className="hidden font-mono text-xs text-content-muted sm:inline">Day {p.day}</span>
                      <DifficultyBadge difficulty={p.difficulty} />
                      <ArrowRight className="h-4 w-4 text-content-muted opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {sprint.next && (
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-secondary p-6">
          <p className="text-content-secondary">Finished this level? The next one adds harder patterns.</p>
          <Link to={`/sprint/${sprint.next.id}`} className="cf-btn-primary">
            Go to {sprint.next.label} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
