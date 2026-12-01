import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { problemApi } from '../../api/problemApi';
import { DifficultyBadge } from '../common/Badges';

export default function QuickSearchModal({ open, onClose }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 20);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await problemApi.getProblems({
          limit: 7,
          ...(query.trim() ? { search: query.trim() } : {}),
        });
        if (!cancelled) {
          setResults(res.data.problems || []);
          setActiveIndex(0);
        }
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open]);

  if (!open) return null;

  const handleSelect = (slug) => {
    onClose();
    navigate(`/problems/${slug}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex].slug);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick problem search"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-20 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cf-panel-pop w-full max-w-xl overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to problem by title or topic (e.g. Two Sum, Dynamic Programming)..."
            className="w-full bg-transparent text-sm text-content-primary placeholder:text-content-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="rounded p-1 text-content-muted hover:text-content-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {loading ? (
            <p className="px-3 py-6 text-center text-xs text-content-muted">Searching problems...</p>
          ) : results.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-content-muted">
              No matching problems found.
            </p>
          ) : (
            results.map((problem, idx) => (
              <button
                key={problem._id}
                type="button"
                onClick={() => handleSelect(problem.slug)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition-colors ${
                  idx === activeIndex ? 'bg-surface-elevated' : 'hover:bg-surface-elevated/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="font-medium text-content-primary">{problem.title}</span>
                  <div className="hidden gap-1 sm:flex">
                    {(problem.tags || []).slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded border border-border-subtle bg-surface px-1.5 py-0.5 text-[10px] text-content-muted"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <DifficultyBadge difficulty={problem.difficulty} />
                  <ArrowRight className="h-3.5 w-3.5 text-content-muted" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border-subtle bg-surface px-4 py-2 text-[11px] text-content-muted">
          <span>↑↓ Navigate · ↵ Open</span>
          <span>ESC Close</span>
        </div>
      </div>
    </div>
  );
}
