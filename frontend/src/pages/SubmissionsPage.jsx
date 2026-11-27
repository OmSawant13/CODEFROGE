import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code, X } from 'lucide-react';
import { submissionApi } from '../api/submissionApi';
import { LANGUAGES, VERDICT_OPTIONS } from '../utils/constants';
import { DifficultyBadge, VerdictBadge } from '../components/common/Badges';
import Spinner from '../components/common/Spinner';

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('');
  const [verdict, setVerdict] = useState('');
  const [page, setPage] = useState(1);
  const [activeCodeModal, setActiveCodeModal] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await submissionApi.getSubmissions({
          page,
          limit: 15,
          ...(language ? { language } : {}),
          ...(verdict ? { verdict } : {}),
        });
        if (!cancelled) {
          setSubmissions(res.data.submissions);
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
  }, [page, language, verdict]);

  const openCode = async (id) => {
    const res = await submissionApi.getSubmissionById(id);
    setActiveCodeModal(res.data.submission);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-content-primary">Submission History</h1>
          <p className="mt-1 text-sm text-content-secondary">
            Review past attempts, runtime metrics, and submitted source code.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by language"
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setPage(1);
            }}
            className="cf-input w-auto"
          >
            <option value="">All Languages</option>
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by verdict"
            value={verdict}
            onChange={(e) => {
              setVerdict(e.target.value);
              setPage(1);
            }}
            className="cf-input w-auto"
          >
            <option value="">All Verdicts</option>
            {VERDICT_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-border-subtle bg-surface-secondary">
        {loading ? (
          <Spinner label="Loading submissions..." />
        ) : submissions.length === 0 ? (
          <div className="p-10 text-center text-sm text-content-secondary">
            No submissions found.
          </div>
        ) : (
          <div tabIndex={0} role="region" aria-label="Submissions table" className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-surface-elevated text-xs uppercase text-content-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Problem</th>
                  <th className="px-4 py-3 font-medium">Verdict</th>
                  <th className="px-4 py-3 font-medium">Language</th>
                  <th className="px-4 py-3 font-medium">Runtime</th>
                  <th className="px-4 py-3 font-medium">Memory</th>
                  <th className="px-4 py-3 font-medium">Submitted</th>
                  <th className="px-4 py-3 text-right font-medium">Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {submissions.map((sub) => (
                  <tr key={sub._id} className="odd:bg-surface-secondary even:bg-surface/40 hover:bg-surface-elevated">
                    <td className="px-4 py-3">
                      {sub.problemId ? (
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/problems/${sub.problemId.slug}`}
                            className="font-medium text-content-primary hover:text-accent"
                          >
                            {sub.problemId.title}
                          </Link>
                          <DifficultyBadge difficulty={sub.problemId.difficulty} />
                        </div>
                      ) : (
                        <span className="text-content-muted">Deleted Problem</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <VerdictBadge verdict={sub.verdict} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-content-secondary">
                      {sub.language}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-content-secondary">
                      {sub.executionTime} ms
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-content-secondary">
                      {sub.memoryUsed} KB
                    </td>
                    <td className="px-4 py-3 text-xs text-content-muted">
                      {new Date(sub.submittedAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openCode(sub._id)}
                        className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs text-content-secondary hover:text-content-primary"
                      >
                        <Code className="h-3.5 w-3.5" />
                        View
                      </button>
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

      {activeCodeModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submitted source code"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-xl border border-border-subtle bg-surface-secondary">
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated px-4 py-3">
              <div className="flex items-center gap-3">
                <VerdictBadge verdict={activeCodeModal.verdict} />
                <span className="font-mono text-xs text-content-secondary">
                  {activeCodeModal.language} · {activeCodeModal.passedTestCases}/
                  {activeCodeModal.totalTestCases} cases
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveCodeModal(null)}
                aria-label="Close modal"
                className="text-content-muted hover:text-content-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <pre className="max-h-[70vh] overflow-auto p-4 font-mono text-xs text-content-primary">
              {activeCodeModal.sourceCode}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
