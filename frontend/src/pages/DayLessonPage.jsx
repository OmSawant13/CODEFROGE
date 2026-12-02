import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { sprintApi } from '../api/sprintApi';
import LessonPlayer from '../components/lesson/LessonPlayer';
import { ConceptStatus, LockedConcept, dayStorageKey, useConcept } from '../components/sprint/conceptShared';
import { LESSONS } from '../lessons';

/**
 * One day of a concept: that day's lesson pages, then that day's problems as practice.
 * The last day of the concept ends with the checkpoint, which unlocks the next concept.
 */
export default function DayLessonPage() {
  const { id, conceptId, day: dayParam } = useParams();
  const { sprint, error, index, concept, isAuthenticated } = useConcept(id, conceptId);
  const day = Number(dayParam);
  const entry = concept?.schedule.find((d) => d.day === day);
  const status = ConceptStatus({ sprint, error, concept: entry ? concept : null });
  if (status) return status;
  if (!concept.unlocked) {
    return <LockedConcept sprint={sprint} concept={concept} previous={sprint.concepts[index - 1]} isAuthenticated={isAuthenticated} />;
  }

  const lesson = LESSONS[concept.id];
  const at = concept.schedule.indexOf(entry);
  const nextDay = concept.schedule[at + 1];
  const isLastDay = !nextDay;
  const nextConcept = sprint.concepts[index + 1];
  const conceptHref = `/sprint/${sprint.id}/learn/${concept.id}`;
  const returnTo = `${conceptHref}/day/${day}`;
  const checkpoint = isLastDay && concept.checkpoint ? { problem: concept.checkpoint, passed: concept.passed } : null;

  // Practice: today's problems, except the checkpoint when it gets its own page at the end.
  const items = concept.problems
    .filter((p) => p.day === day && !(checkpoint && p.slug === concept.checkpoint.slug))
    .map((p) => ({ slug: p.slug, title: p.title, uses: lesson?.uses?.[p.slug] || p.difficulty }));
  const pages = [
    ...(lesson?.days?.[day] || []),
    ...(items.length
      ? [{ title: `Practice: Day ${day} problems`, blocks: [{ type: 'practiceList', title: 'Solve today\'s problems', body: 'Each one uses what you just learned. Stuck? Go back to the part named under it and replay its dry run.', items }] }]
      : []),
  ];

  const next = nextDay
    ? { href: `${conceptHref}/day/${nextDay.day}`, label: `Next: Day ${nextDay.day} · ${nextDay.topic}` }
    : nextConcept
      ? { href: `/sprint/${sprint.id}/learn/${nextConcept.id}`, label: `Next concept: ${nextConcept.name}` }
      : { href: `/sprint/${sprint.id}`, label: `Back to ${sprint.label}` };

  return (
    <div className="cf-fade-up mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link to={conceptHref} className="inline-flex items-center gap-1 text-sm text-content-muted hover:text-content-primary">
          <ChevronLeft className="h-4 w-4" /> {concept.name}: all days
        </Link>
        <p className="text-sm text-content-muted">
          Day {day} · <span className="text-content-primary">{entry.topic}</span>
        </p>
      </div>
      <LessonPlayer
        key={day}
        lesson={{ pages }}
        storageKey={dayStorageKey(sprint.id, concept.id, day)}
        initialStep={sprint.lessonProgress?.[`${concept.id}_d${day}`]}
        onStepChange={(step) => {
          if (isAuthenticated) {
            sprintApi.saveProgress(sprint.id, { conceptId: concept.id, day, step }).catch(() => {});
          }
        }}
        solvedSlugs={new Set(concept.problems.filter((p) => p.solved).map((p) => p.slug))}
        nextHref={next.href}
        nextLabel={next.label}
        checkpoint={checkpoint}
        returnTo={returnTo}
      />
    </div>
  );
}
