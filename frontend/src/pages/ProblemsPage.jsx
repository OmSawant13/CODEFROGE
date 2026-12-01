import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowRight, Bookmark, ChevronLeft, ChevronRight, Search, Shuffle } from 'lucide-react';
import { problemApi } from '../api/problemApi';
import { userApi } from '../api/userApi';
import { PROBLEM_CATEGORIES } from '../utils/constants';
import { DifficultyBadge, ProblemStatusIcon } from '../components/common/Badges';

const DIFFICULTIES = ['', 'Easy', 'Medium', 'Hard'];
const PAGE_SIZE = 20;

const selectClass =
  'h-10 rounded-lg border border-border-subtle bg-surface px-3 text-sm text-content-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';

function RowSkeleton() {
  return (
    <div className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-4 border-b border-border-subtle px-4 py-4">
      <span className="h-4 w-4 rounded-full bg-surface-elevated" />
      <span className="h-4 w-1/3 rounded bg-surface-elevated" />
      <span className="h-4 w-16 rounded bg-surface-elevated" />
    </div>
  );
}

export default function ProblemsPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state) => state.auth);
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
    setLoading(true);
    setError('');
    problemApi
      .getProblems({
        page,
        limit: PAGE_SIZE,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
        ...(difficulty ? { difficulty } : {}),
        ...(topic ? { topic } : {}),
        ...(status ? { status } : {}),
        ...(sort ? { sort } : {}),
      })
      .then((res) => {
        if (cancelled) return;
        setProblems(res.data.problems);
        setPagination(res.data.pagination);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.response?.data?.message || 'Could not load problems.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [page, debouncedSearch, difficulty, topic, status, sort]);

  const toggleBookmark = async (e, problem) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    try {
      if (problem.bookmarked) await userApi.removeBookmark(problem._id);
      else await userApi.addBookmark(problem._id);
      setProblems((prev) =>
        prev.map((p) => (p._id === problem._id ? { ...p, bookmarked: !p.bookmarked } : p))
      );
    } catch {
      // Ignore transient bookmark errors
    }
  };

  const pickRandom = () => {
    if (problems.length === 0) return;
    navigate(`/problems/${problems[Math.floor(Math.random() * problems.length)].slug}`);
  };

  const resetFilters = () => {
    setSearchInput('');
    setDifficulty('');
    setTopic('');
    setStatus('');
    setSort('');
    setPage(1);
  };

  const hasFilters = searchInput || difficulty || topic || status || sort;

  return (
    <div className="cf-fade-up mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-semibold tracking-tightest sm:text-5xl">Problems</h1>
          <p className="mt-3 text-content-secondary">
            {isAuthenticated && user
              ? `${user.totalSolved ?? 0} solved so far. Pick up where you left off.`
              : 'Pick any problem to start. Easy ones are a good warm-up.'}
          </p>
        </div>
        <button type="button" onClick={pickRandom} className="cf-btn-secondary h-10">
          <Shuffle className="h-4 w-4" /> Surprise me
        </button>
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search problems</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
          <input
            id="problem-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title or topic"
            className="h-10 w-full rounded-lg border border-border-subtle bg-surface pl-9 pr-3 text-sm text-content-primary placeholder:text-content-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
          />
        </label>

        <div className="inline-flex h-10 rounded-lg border border-border-subtle p-0.5" role="group" aria-label="Difficulty">
          {DIFFICULTIES.map((d) => (
            <button
              key={d || 'all'}
              type="button"
              onClick={() => {
                setDifficulty(d);
                setPage(1);
              }}
              aria-pressed={difficulty === d}
              className={`rounded-md px-3 text-sm font-medium transition-colors ${
                difficulty === d
                  ? 'bg-surface-elevated text-content-primary'
                  : 'text-content-muted hover:text-content-primary'
              }`}
            >
              {d || 'All'}
            </button>
          ))}
        </div>

        <select
          id="problem-topic"
          aria-label="Topic"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="">All topics</option>
          {PROBLEM_CATEGORIES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {isAuthenticated && (
          <select
            id="problem-status"
            aria-label="Status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className={selectClass}
          >
            <option value="">Any status</option>
            <option value="solved">Solved</option>
            <option value="unsolved">Not solved</option>
          </select>
        )}

        <select
          id="problem-sort"
          aria-label="Sort"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className={selectClass}
        >
          <option value="">Recommended order</option>
          <option value="difficulty_asc">Easiest first</option>
          <option value="difficulty_desc">Hardest first</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      {/* List */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-border-subtle">
        <div className="hidden grid-cols-[28px_44px_minmax(0,1fr)_160px_96px_32px] gap-4 border-b border-border-subtle bg-surface-secondary px-4 py-2.5 text-xs font-medium text-content-muted md:grid">
          <span />
          <span>#</span>
          <span>Title</span>
          <span>Topics</span>
          <span>Difficulty</span>
          <span />
        </div>

        {loading ? (
          Array.from({ length: 6 }, (_, i) => <RowSkeleton key={i} />)
        ) : error ? (
          <div className="px-4 py-16 text-center">
            <p className="text-content-secondary">{error}</p>
            <button type="button" onClick={() => setPage((p) => p)} className="cf-btn-secondary mt-4">
              Try again
            </button>
          </div>
        ) : problems.length === 0 ? (
          <div className="px-4 py-16 text-center">
            <p className="font-medium">No problems match these filters.</p>
            {hasFilters && (
              <button type="button" onClick={resetFilters} className="cf-btn-secondary mt-4">
                Clear filters
              </button>
            )}
          </div>
        ) : (
          problems.map((p, idx) => {
            const number = (pagination.page - 1) * PAGE_SIZE + idx + 1;
            return (
              <Link
                key={p._id}
                to={`/problems/${p.slug}`}
                className="group grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-4 border-b border-border-subtle px-4 py-3.5 transition-colors last:border-b-0 hover:bg-surface-secondary md:grid-cols-[28px_44px_minmax(0,1fr)_160px_96px_32px]"
              >
                <ProblemStatusIcon status={p.userStatus} />
                <span className="hidden font-mono text-sm text-content-muted md:block">{number}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-content-primary">{p.title}</span>
                  <span className="block truncate text-xs text-content-muted md:hidden">
                    {(p.tags || []).slice(0, 2).join(' · ')}
                  </span>
                </span>
                <span className="hidden truncate text-sm text-content-muted md:block">
                  {(p.tags || []).slice(0, 2).join(' · ')}
                </span>
                <DifficultyBadge difficulty={p.difficulty} />
                <span className="hidden items-center justify-end md:flex">
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={(e) => toggleBookmark(e, p)}
                      aria-label={p.bookmarked ? 'Remove bookmark' : 'Bookmark'}
                      className={`rounded-md p-1 transition-colors ${
                        p.bookmarked ? 'text-accent' : 'text-content-muted opacity-0 hover:text-content-primary group-hover:opacity-100'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={p.bookmarked ? 'currentColor' : 'none'} />
                    </button>
                  ) : (
                    <ArrowRight className="h-4 w-4 text-content-muted opacity-0 transition-opacity group-hover:opacity-100" />
                  )}
                </span>
              </Link>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between text-sm text-content-muted">
          <span>
            Page {pagination.page} of {pagination.totalPages} · {pagination.total} problems
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="cf-btn-secondary h-9 px-3"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page >= pagination.totalPages}
              className="cf-btn-secondary h-9 px-3"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
