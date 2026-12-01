import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Calendar, Clock, Plus, Trophy } from 'lucide-react';
import { contestApi } from '../api/contestApi';
import Spinner from '../components/common/Spinner';

export default function ContestsPage() {
  const { user } = useSelector((state) => state.auth);
  const [contests, setContests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const canCreate =
    user?.role === 'admin' || (user?.role === 'contest_manager' && user?.contestManagerApproved);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await contestApi.getContests(statusFilter ? { status: statusFilter } : {});
        if (!cancelled) setContests(res.data.contests);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const statusBadge = (status) => {
    const map = {
      live: 'border-accent bg-accent text-neutral-950 font-semibold',
      upcoming: 'border-amber-500/30 bg-accent-muted text-accent',
      completed: 'border-border-subtle bg-surface text-content-muted',
    };
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium capitalize ${map[status]}`}>
        {status === 'live' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-neutral-950" />}
        {status}
      </span>
    );
  };

  return (
    <div className="cf-fade-up mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-content-primary">
            <Trophy className="h-6 w-6 text-accent" />
            Coding Contests
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Compete in timed algorithmic rounds with live leaderboard standings.
          </p>
        </div>

        {canCreate && (
          <Link to="/admin/contests/new" className="cf-btn-primary self-start px-4 py-2 text-xs">
            <Plus className="h-4 w-4" />
            Create Contest
          </Link>
        )}
      </div>

      <div
        role="tablist"
        aria-label="Contest status filter"
        className="mt-6 flex items-center gap-2 border-b border-border-subtle"
      >
        {[
          { id: '', label: 'All Contests' },
          { id: 'live', label: 'Live Now' },
          { id: 'upcoming', label: 'Upcoming' },
          { id: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={statusFilter === tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium ${
              statusFilter === tab.id
                ? 'border-b-2 border-accent text-content-primary'
                : 'text-content-secondary hover:text-content-primary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <Spinner label="Loading contests..." />
        ) : contests.length === 0 ? (
          <div className="rounded-xl border border-border-subtle bg-surface-secondary p-10 text-center text-sm text-content-secondary">
            No contests found in this category.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {contests.map((c) => (
              <Link
                key={c._id}
                to={`/contests/${c._id}`}
                className="cf-card-hover rounded-xl border border-border-subtle bg-surface-secondary p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold text-content-primary">{c.title}</h2>
                  {statusBadge(c.status)}
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-content-secondary">{c.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-content-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(c.startTime).toLocaleString()}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {c.durationMinutes} min
                  </span>
                  <span>{c.problemCount} problems</span>
                  {c.isRegistered && (
                    <span className="font-medium text-accent">Registered</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
