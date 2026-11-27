import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trophy } from 'lucide-react';
import { leaderboardApi } from '../api/leaderboardApi';
import Spinner from '../components/common/Spinner';

export default function LeaderboardPage() {
  const [tab, setTab] = useState('global'); // global | weekly | monthly
  const [rankings, setRankings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const fn =
          tab === 'weekly'
            ? leaderboardApi.getWeekly
            : tab === 'monthly'
              ? leaderboardApi.getMonthly
              : leaderboardApi.getGlobal;
        const res = await fn({
          page,
          limit: 20,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
        });
        if (!cancelled) {
          setRankings(res.data.rankings);
          setPagination(res.data.pagination);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [tab, page, debouncedSearch]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-content-primary">
            <Trophy className="h-6 w-6 text-amber-400" />
            Leaderboard
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Rankings computed from deduplicated solved problems and earned points.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
          <input
            type="search"
            aria-label="Search user"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search username..."
            className="cf-input pl-9"
          />
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Leaderboard timeframe"
        className="mt-6 flex items-center gap-2 border-b border-border-subtle"
      >
        {[
          { id: 'global', label: 'Global All-Time' },
          { id: 'weekly', label: 'Weekly' },
          { id: 'monthly', label: 'Monthly' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => {
              setTab(item.id);
              setPage(1);
            }}
            className={`px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === item.id
                ? 'border-b-2 border-emerald-500 text-emerald-500'
                : 'text-content-secondary hover:text-content-primary'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-border-subtle bg-surface-secondary">
        {loading ? (
          <Spinner label="Loading rankings..." />
        ) : rankings.length === 0 ? (
          <div className="p-10 text-center text-sm text-content-secondary">
            No ranked developers found for this period.
          </div>
        ) : (
          <div tabIndex={0} role="region" aria-label="Leaderboard table" className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-surface-elevated text-xs uppercase text-content-muted">
                <tr>
                  <th className="w-20 px-4 py-3 font-medium">Rank</th>
                  <th className="px-4 py-3 font-medium">Developer</th>
                  <th className="px-4 py-3 font-medium">Solved</th>
                  <th className="px-4 py-3 font-medium">Streak</th>
                  <th className="px-4 py-3 text-right font-medium">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {rankings.map((row) => (
                  <tr key={row.userId} className="hover:bg-surface-elevated/50">
                    <td className="px-4 py-3 font-mono font-bold text-content-primary">
                      #{row.rank}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to={`/u/${row.username}`}
                        className="font-mono font-medium text-emerald-500 hover:underline"
                      >
                        {row.username}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-content-secondary">
                      {row.solvedCount}
                    </td>
                    <td className="px-4 py-3 font-mono text-content-muted">
                      {row.currentStreak || 0}d
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-amber-400">
                      {row.points}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="mt-4 flex justify-between text-xs text-content-secondary">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border border-border-subtle px-3 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-border-subtle px-3 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
