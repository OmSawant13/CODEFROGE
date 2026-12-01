import { CheckCircle2, Circle, CircleDot } from 'lucide-react';

/*
 * Colour language used everywhere in Runlane:
 *   green  = passed / solved / easy
 *   amber  = limits hit (time, memory, output) / medium
 *   red    = wrong or broken / hard
 *   blue   = in progress / brand
 */

const DIFFICULTY_STYLES = {
  Easy: 'text-success',
  Medium: 'text-amber-600 dark:text-amber-400',
  Hard: 'text-red-600 dark:text-red-400',
};

export function DifficultyBadge({ difficulty }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        DIFFICULTY_STYLES[difficulty] || 'text-content-secondary'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {difficulty}
    </span>
  );
}

const VERDICT_STYLES = {
  Accepted: 'text-success bg-success-muted border-success/30',
  'Wrong Answer': 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25',
  'Runtime Error': 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25',
  'Compilation Error': 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/25',
  'Time Limit Exceeded': 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
  'Memory Limit Exceeded': 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
  'Output Limit Exceeded': 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
  'Internal Error': 'text-content-muted bg-surface-elevated border-border-subtle',
  Pending: 'text-accent bg-accent-muted border-accent/25',
  Running: 'text-accent bg-accent-muted border-accent/25',
};

export function VerdictBadge({ verdict }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium ${
        VERDICT_STYLES[verdict] || 'text-content-secondary border-border-subtle'
      }`}
    >
      {verdict}
    </span>
  );
}

export function ProblemStatusIcon({ status }) {
  if (status === 'solved') {
    return <CheckCircle2 className="h-4 w-4 text-success" aria-label="Solved" />;
  }
  if (status === 'attempted') {
    return <CircleDot className="h-4 w-4 text-accent" aria-label="Attempted" />;
  }
  return <Circle className="h-4 w-4 text-content-muted/40" aria-label="Not started" />;
}
