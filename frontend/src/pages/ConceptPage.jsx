import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronLeft, Lock } from 'lucide-react';
import { DifficultyBadge, ProblemStatusIcon } from '../components/common/Badges';
import { ConceptStatus, LockedConcept, dayStorageKey, useConcept } from '../components/sprint/conceptShared';
import { LESSONS } from '../lessons';

function readProgress(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : Number(raw) || 0;
  } catch {
    return null;
  }
}

/**
 * A concept, laid out day by day exactly like the plan: each day has its topic, its lesson
 * (if written) and the problems for that day. The checkpoint closes the concept.
 */
export default function ConceptPage() {
  const { id, conceptId } = useParams();
  const { sprint, error, index, concept, isAuthenticated } = useConcept(id, conceptId);
  const status = ConceptStatus({ sprint, error, concept });
  if (status) return status;
  if (!concept.unlocked) {
    return <LockedConcept sprint={sprint} concept={concept} previous={sprint.concepts[index - 1]} isAuthenticated={isAuthenticated} />;
  }

  const lesson = LESSONS[concept.id];
  const nextConcept = sprint.concepts[index + 1];
  const lastDay = concept.schedule[concept.schedule.length - 1]?.day;
  const range = concept.days[0] === concept.days[1] ? `Day ${concept.days[0]}` : `Days ${concept.days[0]}–${concept.days[1]}`;
  const returnTo = `/sprint/${sprint.id}/learn/${concept.id}`;

  return (
    <div className="cf-fade-up mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <Link to={`/sprint/${sprint.id}`} className="inline-flex items-center gap-1 text-sm text-content-muted hover:text-content-primary">
        <ChevronLeft className="h-4 w-4" /> {sprint.label} sprint
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-start">
        <div className="min-w-0">
          <p className="text-sm text-content-muted">Concept {index + 1} of {sprint.concepts.length} · {range}</p>
          <h1 className="mt-2 text-[clamp(32px,4.5vw,48px)] font-semibold leading-[1.05] tracking-tightest">{concept.name}</h1>
        </div>
        <div className="rl-paper min-w-0 rounded-2xl border border-border-subtle py-4 pl-14 pr-5">
          <p className="text-sm font-semibold">What you will learn</p>
          <ul className="mt-2 grid gap-1 pl-5 text-sm">
            {concept.learn.map((l) => (
              <li key={l} className="list-disc text-content-secondary">{l}</li>
            ))}
          </ul>
        </div>
      </div>

      <ol className="mt-10 grid gap-4">
        {concept.schedule.map(({ day, topic }, k) => {
          const pages = lesson?.days?.[day];
          const problems = concept.problems.filter((p) => p.day === day);
          const solved = problems.filter((p) => p.solved).length;
          const href = `/sprint/${sprint.id}/learn/${concept.id}/day/${day}`;
          const total = pages ? pages.length + 1 + (day === lastDay && concept.checkpoint ? 1 : 0) : 0;
          const dbStep = sprint.lessonProgress?.[`${concept.id}_d${day}`];
          const at = pages ? (dbStep !== undefined ? dbStep : readProgress(dayStorageKey(sprint.id, concept.id, day))) : null;
          const finished = at !== null && at >= total - 1 && solved === problems.length;
          return (
            <li key={day} className={`grid gap-5 rounded-2xl border p-5 sm:p-6 md:grid-cols-[7rem_minmax(0,1fr)_minmax(0,18rem)] ${finished ? 'border-success/40' : 'border-border-subtle'}`}>
              <div>
                <p className="font-mono text-xs uppercase text-content-muted">Day</p>
                <p className="flex items-center gap-2 text-4xl font-semibold tracking-tight">
                  {day}
                  {finished && <CheckCircle2 className="h-6 w-6 text-success" />}
                </p>
                <p className="mt-1 text-xs text-content-muted">Step {k + 1} of {concept.schedule.length}</p>
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-semibold tracking-tight">{topic}</h2>
                {pages ? (
                  <p className="mt-2 text-sm leading-6 text-content-secondary">
                    {pages.map((pg) => pg.title.split(':')[0]).join(' · ')}
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-content-muted">Interactive lesson for this day is being written. The problems are ready.</p>
                )}
                {pages ? (
                  <Link to={href} className="cf-btn-primary mt-4 h-10">
                    {at === null ? 'Start the lesson' : finished || at >= total - 1 ? 'Review the lesson' : `Continue · part ${at + 1} of ${total}`}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : null}
              </div>

              <div className="min-w-0">
                <p className="text-xs text-content-muted">Problems · {solved}/{problems.length} solved</p>
                <div className="mt-2 overflow-hidden rounded-xl border border-border-subtle">
                  {problems.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/problems/${p.slug}?returnTo=${encodeURIComponent(returnTo)}`}
                      className="grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-2 border-b border-border-subtle px-3 py-2.5 text-sm last:border-b-0 hover:bg-surface-secondary"
                    >
                      <ProblemStatusIcon status={p.solved ? 'solved' : undefined} />
                      <span className="truncate">
                        {p.title}
                        {concept.checkpoint?.slug === p.slug && <span className="ml-1.5 text-xs text-accent">checkpoint</span>}
                      </span>
                      <DifficultyBadge difficulty={p.difficulty} />
                    </Link>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {concept.checkpoint && (
        <div className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6 ${concept.passed ? 'border-success/40 bg-success-muted' : 'border-accent/40 bg-surface-secondary'}`}>
          <div>
            <p className="text-sm text-content-muted">{concept.passed ? 'Checkpoint passed' : 'Checkpoint: solve this to unlock the next concept'}</p>
            <p className="mt-1 flex items-center gap-2 text-xl font-semibold tracking-tight">
              {concept.passed && <CheckCircle2 className="h-5 w-5 text-success" />}
              {concept.checkpoint.title}
            </p>
          </div>
          {nextConcept &&
            (concept.passed ? (
              <Link to={`/sprint/${sprint.id}/learn/${nextConcept.id}`} className="cf-btn-primary h-11 px-5">
                Next concept: {nextConcept.name} <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link to={`/problems/${concept.checkpoint.slug}?returnTo=${encodeURIComponent(returnTo)}`} className="cf-btn-secondary h-11 px-5">
                <Lock className="h-4 w-4" /> Solve it to unlock {nextConcept.name}
              </Link>
            ))}
        </div>
      )}
    </div>
  );
}
