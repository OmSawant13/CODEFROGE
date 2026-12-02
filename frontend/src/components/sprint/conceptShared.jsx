import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Lock } from 'lucide-react';
import { sprintApi } from '../../api/sprintApi';
import Spinner from '../common/Spinner';

/** Loads a sprint (with the user's progress) and finds one concept in it. */
export function useConcept(sprintId, conceptId) {
  const { isAuthenticated } = useSelector((s) => s.auth);
  const [sprint, setSprint] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    sprintApi
      .get(sprintId)
      .then((res) => setSprint(res.data.sprint))
      .catch(() => setError('Could not load this concept.'));
  }, [sprintId, isAuthenticated]);

  const index = sprint ? sprint.concepts.findIndex((c) => c.id === conceptId) : -1;
  return { sprint, error, index, concept: sprint ? sprint.concepts[index] : null, isAuthenticated };
}

/** Lesson progress key for one day of a concept (LessonPlayer stores the page reached). */
export const dayStorageKey = (sprintId, conceptId, day) => `runlane_lesson_v3_${sprintId}_${conceptId}_d${day}`;

export function ConceptStatus({ sprint, error, concept }) {
  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-content-secondary">{error}</p>
        <Link to="/sprint" className="cf-btn-secondary mt-6">All sprints</Link>
      </div>
    );
  }
  if (!sprint) return <Spinner label="Loading..." />;
  if (!concept) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-content-secondary">This page does not exist.</p>
        <Link to={`/sprint/${sprint.id}`} className="cf-btn-secondary mt-6">Back to {sprint.label}</Link>
      </div>
    );
  }
  return null;
}

export function LockedConcept({ sprint, concept, previous, isAuthenticated }) {
  return (
    <div className="cf-fade-up mx-auto max-w-2xl px-4 py-20 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-border-strong">
        <Lock className="h-6 w-6 text-content-muted" />
      </span>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">{concept.name} is locked</h1>
      {isAuthenticated ? (
        <>
          <p className="mt-3 text-content-secondary">
            Finish <b>{previous.name}</b> first: solve its checkpoint question
            {previous.checkpoint ? <> <b>{previous.checkpoint.title}</b></> : null} to unlock this concept.
          </p>
          <Link to={`/sprint/${sprint.id}/learn/${previous.id}`} className="cf-btn-primary mt-8">
            Go to {previous.name} <ArrowRight className="h-4 w-4" />
          </Link>
        </>
      ) : (
        <>
          <p className="mt-3 text-content-secondary">
            Concepts unlock one by one as you solve each checkpoint, so we need an account to remember your progress.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/register" className="cf-btn-primary">Create free account</Link>
            <Link to="/login" className="cf-btn-secondary">Sign in</Link>
          </div>
        </>
      )}
    </div>
  );
}
