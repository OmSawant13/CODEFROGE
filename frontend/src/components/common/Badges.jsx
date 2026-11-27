import { CheckCircle2, Circle, Clock } from 'lucide-react';

export function DifficultyBadge({ difficulty }) {
  const styles = {
    Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    Hard: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[difficulty] || 'text-content-secondary border-border-subtle'
      }`}
    >
      {difficulty}
    </span>
  );
}

export function VerdictBadge({ verdict }) {
  const styles = {
    Accepted: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    'Wrong Answer': 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    'Time Limit Exceeded': 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    'Runtime Error': 'text-orange-400 bg-orange-500/10 border-orange-500/30',
    'Compilation Error': 'text-red-400 bg-red-500/10 border-red-500/30',
    'Internal Error': 'text-slate-400 bg-slate-500/10 border-slate-500/30',
    Pending: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
    Running: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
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
    return <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-label="Solved" />;
  }
  if (status === 'attempted') {
    return <Clock className="h-4 w-4 text-amber-400" aria-label="Attempted" />;
  }
  return <Circle className="h-4 w-4 text-content-muted/40" aria-label="Todo" />;
}
