import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight } from 'lucide-react';
import { sprintApi } from '../api/sprintApi';
import { PenArrow, PenNote } from '../components/brand/Notebook';

const STEP_HEIGHTS = ['md:mt-36', 'md:mt-24', 'md:mt-12', 'md:mt-0'];

export default function SprintsPage() {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [sprints, setSprints] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    sprintApi
      .list()
      .then((res) => setSprints(res.data.sprints))
      .catch(() => setError('Could not load sprints.'));
  }, [isAuthenticated]);

  // Suggest the first level that is not finished yet.
  const nextUp = sprints?.find((s) => s.solvedCount < s.problemCount)?.id;

  return (
    <div className="cf-fade-up mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl">
        <h1 className="text-[clamp(36px,5vw,56px)] font-semibold leading-[1.02] tracking-tightest">
          Pick your target package.
        </h1>
        <p className="mt-4 text-lg text-content-secondary">
          Each level lists the DSA concepts its coding rounds usually test, with problems to practise
          for every concept, following the 60-day placement plan day by day. Levels build on each
          other: 12 LPA includes everything in 3 and 6 LPA.
        </p>
      </div>

      {error && <p className="mt-10 text-content-secondary">{error}</p>}

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-4 md:items-start">
        {(sprints || Array.from({ length: 4 }, (_, i) => ({ id: `s${i}`, loading: true }))).map((s, i) => {
          if (s.loading) {
            return <div key={s.id} className={`h-72 animate-pulse rounded-2xl bg-surface-secondary ${STEP_HEIGHTS[i]}`} />;
          }
          const pct = s.problemCount ? Math.round((s.solvedCount / s.problemCount) * 100) : 0;
          const isNext = isAuthenticated ? s.id === nextUp : i === 0;
          return (
            <div key={s.id} className={`relative ${STEP_HEIGHTS[i]}`}>
              {isNext && (
                <div className="pointer-events-none absolute -top-12 left-4 flex items-end gap-1">
                  <PenNote rotate={-4}>{isAuthenticated ? 'you are here' : 'start here'}</PenNote>
                  <PenArrow direction="down" className="h-8 w-10" />
                </div>
              )}
              <Link
                to={`/sprint/${s.id}`}
                className={`group flex h-full flex-col rounded-2xl border bg-surface p-6 transition-colors hover:border-border-strong ${
                  isNext ? 'border-accent/50 shadow-[0_0_0_1px_rgb(var(--accent-rgb)/0.25)]' : 'border-border-subtle'
                }`}
              >
                <span className="font-mono text-4xl font-semibold tracking-tight">{s.label}</span>
                <span className="mt-3 text-lg font-semibold tracking-tight">{s.title}</span>
                <span className="mt-1 text-sm text-content-muted">{s.audience}</span>
                <span className="mt-6 text-sm text-content-secondary">
                  {s.conceptCount} concepts · {s.problemCount} problems · Days {s.days[0]}–{s.days[1]}
                </span>
                {isAuthenticated && (
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs text-content-muted">
                      <span>{s.solvedCount} / {s.problemCount} solved</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-surface-elevated">
                      <div className="h-full rounded-full bg-success transition-[width] duration-700" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-content-secondary group-hover:text-content-primary">
                  Open sprint <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          );
        })}
      </div>

      <p className="mt-12 max-w-2xl text-sm text-content-muted">
        A rough guide, not a promise. Offers also depend on projects, communication, college,
        the company and the hiring market that year. Strong DSA makes every one of those rounds easier.
      </p>
    </div>
  );
}
