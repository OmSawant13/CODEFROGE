import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, ChevronLeft } from 'lucide-react';
import { sprintApi } from '../api/sprintApi';
import { PenNote } from '../components/brand/Notebook';
import { DifficultyBadge, ProblemStatusIcon } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';
import LessonPlayer from '../components/lesson/LessonPlayer';
import { LESSONS } from '../lessons';

/**
 * Lesson page for one concept of a sprint. The interactive lesson (real-life example,
 * step-by-step dry run, "predict the next step" pauses) will live here; until a concept has
 * one, the page gives an honest overview and points to the first problem to practise.
 */
export default function ConceptLessonPage() {
  const { id, conceptId } = useParams();
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [sprint, setSprint] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    sprintApi
      .get(id)
      .then((res) => setSprint(res.data.sprint))
      .catch(() => setError('Could not load this lesson.'));
  }, [id, isAuthenticated]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-content-secondary">{error}</p>
        <Link to="/sprint" className="cf-btn-secondary mt-6">All sprints</Link>
      </div>
    );
  }
  if (!sprint) return <Spinner label="Loading lesson..." />;

  const index = sprint.concepts.findIndex((c) => c.id === conceptId);
  const concept = sprint.concepts[index];
  if (!concept) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-content-secondary">This concept does not exist.</p>
        <Link to={`/sprint/${sprint.id}`} className="cf-btn-secondary mt-6">Back to {sprint.label}</Link>
      </div>
    );
  }
  const firstUp = concept.problems.find((p) => !p.solved) || concept.problems[0];
  const nextConcept = sprint.concepts[index + 1];
  const lesson = LESSONS[concept.id];

  if (lesson) {
    return (
      <div className="cf-fade-up mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to={`/sprint/${sprint.id}`} className="inline-flex items-center gap-1 text-sm text-content-muted hover:text-content-primary">
            <ChevronLeft className="h-4 w-4" /> {sprint.label} sprint
          </Link>
          <p className="text-sm text-content-muted">
            Concept {index + 1} of {sprint.concepts.length} · <span className="text-content-primary">{concept.name}</span>
          </p>
        </div>
        <LessonPlayer
          lesson={lesson}
          storageKey={`runlane_lesson_${sprint.id}_${concept.id}`}
          solvedSlugs={new Set(concept.problems.filter((p) => p.solved).map((p) => p.slug))}
          nextHref={nextConcept ? `/sprint/${sprint.id}/learn/${nextConcept.id}` : `/sprint/${sprint.id}`}
          nextLabel={nextConcept ? `Next concept: ${nextConcept.name}` : `Back to ${sprint.label}`}
        />
      </div>
    );
  }

  return (
    <div className="cf-fade-up mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <Link to={`/sprint/${sprint.id}`} className="inline-flex items-center gap-1 text-sm text-content-muted hover:text-content-primary">
        <ChevronLeft className="h-4 w-4" /> {sprint.label} sprint
      </Link>

      <p className="mt-6 text-sm text-content-muted">
        Concept {index + 1} of {sprint.concepts.length} ·{' '}
        {concept.days[0] === concept.days[1] ? `Day ${concept.days[0]}` : `Days ${concept.days[0]}–${concept.days[1]}`}
      </p>
      <h1 className="mt-2 text-[clamp(32px,4.5vw,48px)] font-semibold leading-[1.05] tracking-tightest">{concept.name}</h1>

      <div className="rl-paper mt-8 rounded-2xl border border-border-subtle py-6 pl-16 pr-6">
        <p className="text-sm font-semibold">What you will learn</p>
        <ul className="mt-3 grid gap-2 pl-5">
          {concept.learn.map((l) => (
            <li key={l} className="list-disc text-content-secondary">{l}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-content-muted">
            Interactive lesson with real-life examples, step-by-step dry runs and “predict the next step” questions is coming soon.
          </span>
          <PenNote rotate={-3}>being built!</PenNote>
        </div>
      </div>

      {firstUp && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-secondary p-6">
          <div>
            <p className="text-sm text-content-muted">Start practising with</p>
            <p className="mt-1 text-xl font-semibold tracking-tight">{firstUp.title}</p>
          </div>
          <Link to={`/problems/${firstUp.slug}`} className="cf-btn-primary h-11 px-5">
            Solve it <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <h2 className="mt-12 text-lg font-semibold tracking-tight">All problems for this concept</h2>
      <div className="mt-4 overflow-hidden rounded-xl border border-border-subtle">
        {concept.problems.map((p) => (
          <Link
            key={p.slug}
            to={`/problems/${p.slug}`}
            className="group grid grid-cols-[20px_minmax(0,1fr)_auto_auto] items-center gap-3 border-b border-border-subtle px-4 py-3 text-sm last:border-b-0 hover:bg-surface-secondary"
          >
            <ProblemStatusIcon status={p.solved ? 'solved' : undefined} />
            <span className="truncate font-medium">{p.title}</span>
            <span className="hidden font-mono text-xs text-content-muted sm:inline">Day {p.day}</span>
            <DifficultyBadge difficulty={p.difficulty} />
          </Link>
        ))}
      </div>

      {nextConcept && (
        <div className="mt-10 flex justify-end">
          <Link to={`/sprint/${sprint.id}/learn/${nextConcept.id}`} className="cf-btn-secondary">
            Next concept: {nextConcept.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
