import { CheckCircle2, Circle, Clock } from 'lucide-react';

export function DifficultyBadge({ difficulty }) {
  const styles = {
    Easy: 'text-stone-700 dark:text-amber-200 bg-surface-elevated border-border-subtle',
    Medium: 'text-amber-700 dark:text-accent bg-accent-muted border-accent/30',
    Hard: 'text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/30',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tracking-tight ${
        styles[difficulty] || 'text-content-secondary border-border-subtle'
      }`}
    >
      {difficulty}
    </span>
  );
}

export function VerdictBadge({ verdict }) {
  const styles = {
    Accepted: 'text-neutral-950 bg-accent border-accent font-semibold',
    'Wrong Answer': 'text-red-400 bg-red-500/10 border-red-500/30',
    'Time Limit Exceeded': 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    'Memory Limit Exceeded': 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    'Output Limit Exceeded': 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    'Runtime Error': 'text-orange-400 bg-orange-500/10 border-orange-500/30',
    'Compilation Error': 'text-red-300 bg-red-500/15 border-red-500/40',
    'Internal Error': 'text-content-muted bg-surface-elevated border-border-subtle',
    Pending: 'text-amber-300 bg-surface-elevated border-border-subtle',
    Running: 'text-amber-300 bg-surface-elevated border-border-subtle',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs font-medium ${
        styles[verdict] || 'text-content-secondary border-border-subtle'
      }`}
    >
      {verdict}
    </span>
  );
}

export function ProblemStatusIcon({ status }) {
  if (status === 'solved') {
    return <CheckCircle2 className="h-4 w-4 text-accent" aria-label="Solved" />;
  }
  if (status === 'attempted') {
    return <Clock className="h-4 w-4 text-amber-300/80" aria-label="Attempted" />;
  }
  return <Circle className="h-4 w-4 text-content-muted/35" aria-label="Todo" />;
}
