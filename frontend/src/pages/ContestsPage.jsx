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
      live: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400',
      upcoming: 'border-sky-500/30 bg-sky-500/15 text-sky-400',
      completed: 'border-border-subtle bg-surface text-content-muted',
    };
    return (
      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${map[status]}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-content-primary">
            <Trophy className="h-6 w-6 text-emerald-500" />
            Coding Contests
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Compete in timed algorithmic rounds with live leaderboard rankings.
          </p>
        </div>

        {canCreate && (
          <Link
            to="/admin/contests/new"
            className="inline-flex items-center gap-1.5 self-start rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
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
                ? 'border-b-2 border-emerald-500 text-emerald-500'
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
                className="rounded-xl border border-border-subtle bg-surface-secondary p-5 hover:border-emerald-500/40 transition-colors"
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
                    <span className="font-medium text-emerald-400">Registered</span>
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
