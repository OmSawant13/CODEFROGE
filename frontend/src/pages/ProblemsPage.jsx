import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Bookmark, ChevronLeft, ChevronRight, Search, Shuffle } from 'lucide-react';
import { problemApi } from '../api/problemApi';
import { userApi } from '../api/userApi';
import { PROBLEM_CATEGORIES } from '../utils/constants';
import { DifficultyBadge, ProblemStatusIcon } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';

const POINTS_MAP = { Easy: 10, Medium: 25, Hard: 50 };

export default function ProblemsPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    async function fetchProblems() {
      setLoading(true);
      setError('');
      try {
        const res = await problemApi.getProblems({
          page,
          limit: 15,
          ...(debouncedSearch ? { search: debouncedSearch } : {}),
          ...(difficulty ? { difficulty } : {}),
          ...(topic ? { topic } : {}),
          ...(status ? { status } : {}),
          ...(sort ? { sort } : {}),
        });
        if (!cancelled) {
          setProblems(res.data.problems);
          setPagination(res.data.pagination);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || 'Failed to load problems.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchProblems();
    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, difficulty, topic, status, sort]);

  const handleToggleBookmark = async (problem) => {
    if (!isAuthenticated) return;
    try {
      if (problem.bookmarked) {
        await userApi.removeBookmark(problem._id);
      } else {
        await userApi.addBookmark(problem._id);
      }
      setProblems((prev) =>
        prev.map((p) => (p._id === problem._id ? { ...p, bookmarked: !p.bookmarked } : p))
      );
    } catch {
      // Ignore transient bookmark errors
    }
  };

  const handlePickRandom = () => {
    if (problems.length === 0) return;
    const picked = problems[Math.floor(Math.random() * problems.length)];
    navigate(`/problems/${picked.slug}`);
  };

  const difficultyCards = [
    { id: '', label: 'All Tracks', sub: 'Full Problem Set' },
    { id: 'Easy', label: 'Easy', sub: '+10 pts · Foundations' },
    { id: 'Medium', label: 'Medium', sub: '+25 pts · Interview Core' },
    { id: 'Hard', label: 'Hard', sub: '+50 pts · Contest Tier' },
  ];

  return (
    <div className="cf-fade-up mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Arena Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-accent">
            CodeForge Practice Arena
          </span>
          <h1 className="mt-1 text-2xl font-bold text-content-primary">
            Algorithm &amp; Data Structure Challenges
          </h1>
          <p className="mt-1 text-sm text-content-secondary">
            Filter by track, master patterns, and earn arena rating points.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-content-muted">
            {pagination.total} problem{pagination.total === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            disabled={problems.length === 0}
            onClick={handlePickRandom}
            className="cf-btn-secondary px-3.5 py-2 text-xs"
          >
            <Shuffle className="h-3.5 w-3.5 text-accent" />
            Pick Random
          </button>
        </div>
      </div>

      {/* Interactive Difficulty Track Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {difficultyCards.map((card) => {
          const active = difficulty === card.id;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => {
                setDifficulty(card.id);
                setPage(1);
              }}
              className={`cf-card-hover rounded-xl border p-3.5 text-left transition-colors ${
                active
                  ? 'border-accent bg-accent-muted'
                  : 'border-border-subtle bg-surface-secondary'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-content-primary">{card.label}</span>
                {active && <span className="h-2 w-2 rounded-full bg-accent" />}
              </div>
              <p className="mt-1 font-mono text-[11px] text-content-muted">{card.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Topic Pills Bar */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => {
            setTopic('');
            setPage(1);
          }}
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
            topic === ''
              ? 'border-accent bg-accent text-neutral-950 font-semibold'
              : 'border-border-subtle bg-surface-secondary text-content-secondary hover:text-content-primary'
          }`}
        >
          All Topics
        </button>
        {PROBLEM_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setTopic(topic === cat ? '' : cat);
              setPage(1);
            }}
            className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
              topic === cat
                ? 'border-accent bg-accent text-neutral-950 font-semibold'
                : 'border-border-subtle bg-surface-secondary text-content-secondary hover:text-content-primary'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative lg:col-span-2">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search problems"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search questions by title or tag..."
            className="cf-input pl-9"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          disabled={!isAuthenticated}
          className="cf-input disabled:opacity-50"
        >
          <option value="">All Status</option>
          <option value="solved">Solved</option>
          <option value="unsolved">Unsolved</option>
        </select>

        <select
          aria-label="Sort problems"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="cf-input"
        >
          <option value="">Default Order</option>
          <option value="difficulty_asc">Difficulty: Easy → Hard</option>
          <option value="difficulty_desc">Difficulty: Hard → Easy</option>
          <option value="acceptance_desc">Acceptance: High → Low</option>
          <option value="acceptance_asc">Acceptance: Low → High</option>
          <option value="newest">Newest First</option>
        </select>
      </div>

      {/* Problem Table */}
      <div className="mt-6 overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary">
        {loading ? (
          <Spinner label="Loading problems..." />
        ) : error ? (
          <div className="p-8 text-center text-sm text-red-400">{error}</div>
        ) : problems.length === 0 ? (
          <div className="p-10 text-center text-sm text-content-secondary">
            No problems match your current filters.
          </div>
        ) : (
          <div tabIndex={0} role="region" aria-label="Coding problems list" className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-border-subtle bg-surface-elevated text-xs uppercase tracking-wider text-content-muted">
                <tr>
                  <th scope="col" className="w-12 px-4 py-3 font-medium">
                    State
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Challenge
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">
                    Topics
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Acceptance
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Tier / Reward
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {problems.map((problem, idx) => (
                  <tr
                    key={problem._id}
                    className="odd:bg-surface-secondary even:bg-surface/40 hover:bg-surface-elevated transition-colors"
                  >
                    <td className="px-4 py-3.5">
                      <ProblemStatusIcon status={problem.userStatus} />
                    </td>
                    <td className="px-4 py-3.5 font-medium">
                      <Link
                        to={`/problems/${problem.slug}`}
                        className="text-content-primary hover:text-accent transition-colors"
                      >
                        <span className="mr-2 font-mono text-xs text-content-muted">
                          #{String((page - 1) * 15 + idx + 1).padStart(2, '0')}
                        </span>
                        {problem.title}
                      </Link>
                    </td>
                    <td className="hidden px-4 py-3.5 md:table-cell">
                      <div className="flex flex-wrap gap-1.5">
                        {(problem.tags || []).slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-border-subtle bg-surface px-2 py-0.5 text-xs text-content-secondary"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-surface sm:block">
                          <div
                            className="h-full bg-accent"
                            style={{ width: `${Math.min(100, problem.acceptanceRate || 0)}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs text-content-secondary">
                          {problem.acceptanceRate ? `${problem.acceptanceRate}%` : '0%'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <DifficultyBadge difficulty={problem.difficulty} />
                        <span className="hidden font-mono text-[11px] text-content-muted sm:inline">
                          +{POINTS_MAP[problem.difficulty] || 10}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {isAuthenticated && (
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(problem)}
                            aria-label={problem.bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                            className={`rounded p-1 transition-colors ${
                              problem.bookmarked
                                ? 'text-accent'
                                : 'text-content-muted hover:text-content-primary'
                            }`}
                          >
                            <Bookmark
                              className="h-4 w-4"
                              fill={problem.bookmarked ? 'currentColor' : 'none'}
                            />
                          </button>
                        )}
                        <Link
                          to={`/problems/${problem.slug}`}
                          className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-content-primary hover:border-accent hover:text-accent transition-colors"
                        >
                          <span>Solve</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-5 flex items-center justify-between text-xs text-content-secondary">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface-secondary px-3 py-1.5 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface-secondary px-3 py-1.5 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
