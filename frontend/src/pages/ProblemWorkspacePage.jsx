import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft,
  Award,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Cpu,
  List,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  Terminal,
  Wand2,
  X,
} from 'lucide-react';
import { problemApi } from '../api/problemApi';
import { submissionApi } from '../api/submissionApi';
import { userApi } from '../api/userApi';
import { getSocket } from '../api/socketClient';
import { DEFAULT_TEMPLATES, LANGUAGES } from '../utils/constants';
import { DifficultyBadge, VerdictBadge } from '../components/common/Badges';
import FormattedText from '../components/common/FormattedText';
import ProblemDiscussionsTab from '../components/problem/ProblemDiscussionsTab';
import Spinner from '../components/common/Spinner';

const POINTS_MAP = { Easy: 10, Medium: 25, Hard: 50 };

export default function ProblemWorkspacePage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const contestId = searchParams.get('contestId');
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const { resolved: appTheme } = useSelector((state) => state.theme);

  const [problem, setProblem] = useState(null);
  const [catalogList, setCatalogList] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [leftTab, setLeftTab] = useState('description');
  const [problemSubmissions, setProblemSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const [language, setLanguage] = useState('python');
  const [codeByLang, setCodeByLang] = useState({});
  const [editorTheme, setEditorTheme] = useState(appTheme === 'dark' ? 'vs-dark' : 'light');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedSampleIdx, setCopiedSampleIdx] = useState(null);
  const editorRef = useRef(null);

  const [leftWidthPct, setLeftWidthPct] = useState(46);
  const [consoleHeightPx, setConsoleHeightPx] = useState(235);
  const workspaceRef = useRef(null);

  const [consoleTab, setConsoleTab] = useState('testcase');
  const [inputMode, setInputMode] = useState('samples'); // samples | custom
  const [customInput, setCustomInput] = useState('');
  const [activeSampleIdx, setActiveSampleIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [execError, setExecError] = useState('');

  useEffect(() => {
    setEditorTheme(appTheme === 'dark' ? 'vs-dark' : 'light');
  }, [appTheme]);

  useEffect(() => {
    problemApi
      .getProblems({ limit: 50 })
      .then((res) => setCatalogList(res.data.problems || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadProblem() {
      setLoading(true);
      setError('');
      setRunResult(null);
      setSubmitResult(null);
      setExecError('');
      setActiveSampleIdx(0);
      setInputMode('samples');
      try {
        const res = await problemApi.getProblemBySlug(slug);
        if (cancelled) return;
        const p = res.data.problem;
        setProblem(p);
        setCustomInput(p.sampleTestCases?.[0]?.input || '');

        const initialCode = {};
        for (const lang of LANGUAGES) {
          const draftKey = `codeforge_draft_${slug}_${lang.id}`;
          const savedDraft = localStorage.getItem(draftKey);
          initialCode[lang.id] =
            savedDraft !== null
              ? savedDraft
              : p.starterCode?.[lang.id] || DEFAULT_TEMPLATES[lang.id];
        }
        setCodeByLang(initialCode);
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || 'Failed to load problem.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProblem();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const loadProblemSubmissions = useCallback(async () => {
    if (!isAuthenticated || !problem?._id) return;
    try {
      const res = await submissionApi.getSubmissions({ problemId: problem._id, limit: 20 });
      setProblemSubmissions(res.data.submissions);
    } catch {
      // Ignore
    }
  }, [isAuthenticated, problem?._id]);

  useEffect(() => {
    if (leftTab === 'submissions') {
      loadProblemSubmissions();
    }
  }, [leftTab, loadProblemSubmissions]);

  const currentCode = codeByLang[language] ?? '';

  const handleCodeChange = (val) => {
    const next = val ?? '';
    setCodeByLang((prev) => ({ ...prev, [language]: next }));
    try {
      localStorage.setItem(`codeforge_draft_${slug}_${language}`, next);
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetCode = () => {
    if (!problem) return;
    const starter = problem.starterCode?.[language] || DEFAULT_TEMPLATES[language];
    handleCodeChange(starter);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyExampleInput = async (inputText, idx) => {
    try {
      await navigator.clipboard.writeText(inputText);
      setCopiedSampleIdx(idx);
      setTimeout(() => setCopiedSampleIdx(null), 1200);
    } catch {
      // Ignore
    }
  };

  const handleFormatCode = () => {
    editorRef.current?.getAction('editor.action.formatDocument')?.run();
  };

  const handleToggleBookmark = async () => {
    if (!isAuthenticated || !problem) return;
    if (problem.bookmarked) {
      await userApi.removeBookmark(problem._id);
    } else {
      await userApi.addBookmark(problem._id);
    }
    setProblem((prev) => ({ ...prev, bookmarked: !prev.bookmarked }));
  };

  const handleRun = useCallback(async () => {
    if (!isAuthenticated || !problem || running || submitting) return;
    setRunning(true);
    setExecError('');
    setConsoleTab('result');
    setSubmitResult(null);
    try {
      const res = await submissionApi.runCode({
        problemId: problem._id,
        language,
        sourceCode: currentCode,
        ...(inputMode === 'custom' ? { customInput } : {}),
      });
      setRunResult(res.data);
    } catch (err) {
      setExecError(err?.response?.data?.message || 'Execution failed.');
    } finally {
      setRunning(false);
    }
  }, [isAuthenticated, problem, language, currentCode, inputMode, customInput, running, submitting]);

  const pollSubmissionResult = useCallback(
    async (submissionId) => {
      const socket = getSocket(accessToken);
      if (!socket.connected) socket.connect();

      let finished = false;
      const onUpdate = (payload) => {
        if (payload.submissionId !== submissionId) return;
        setSubmitResult((prev) => ({ ...prev, ...payload }));
        if (payload.verdict !== 'Pending' && payload.verdict !== 'Running') {
          finished = true;
          setSubmitting(false);
          loadProblemSubmissions();
          if (payload.verdict === 'Accepted') {
            setProblem((prev) => (prev ? { ...prev, solved: true } : prev));
          }
          socket.off('submission:update', onUpdate);
        }
      };
      socket.on('submission:update', onUpdate);

      for (let i = 0; i < 25 && !finished; i += 1) {
        await new Promise((r) => setTimeout(r, 1200));
        if (finished) break;
        try {
          const res = await submissionApi.getSubmissionById(submissionId);
          const sub = res.data.submission;
          setSubmitResult(sub);
          if (sub.verdict !== 'Pending' && sub.verdict !== 'Running') {
            finished = true;
            setSubmitting(false);
            loadProblemSubmissions();
            if (sub.verdict === 'Accepted') {
              setProblem((prev) => (prev ? { ...prev, solved: true } : prev));
            }
            socket.off('submission:update', onUpdate);
            break;
          }
        } catch {
          break;
        }
      }

      if (!finished) {
        socket.off('submission:update', onUpdate);
        setSubmitting(false);
      }
    },
    [accessToken, loadProblemSubmissions]
  );

  const handleSubmit = useCallback(async () => {
    if (!isAuthenticated || !problem || running || submitting) return;
    setSubmitting(true);
    setExecError('');
    setConsoleTab('result');
    setRunResult(null);
    try {
      const res = await submissionApi.submitCode({
        problemId: problem._id,
        contestId: contestId || null,
        language,
        sourceCode: currentCode,
      });
      const sub = res.data.submission;
      setSubmitResult(sub);
      pollSubmissionResult(sub._id);
    } catch (err) {
      setExecError(err?.response?.data?.message || 'Submission failed.');
      setSubmitting(false);
    }
  }, [isAuthenticated, problem, contestId, language, currentCode, running, submitting, pollSubmissionResult]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        if (e.shiftKey) handleSubmit();
        else handleRun();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRun, handleSubmit]);

  const startHorizontalResize = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startPct = leftWidthPct;
    const containerWidth = workspaceRef.current?.offsetWidth || 1200;

    const onMouseMove = (moveEvt) => {
      const deltaPct = ((moveEvt.clientX - startX) / containerWidth) * 100;
      setLeftWidthPct(Math.min(68, Math.max(28, startPct + deltaPct)));
    };
    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const startConsoleResize = (e) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = consoleHeightPx;

    const onMouseMove = (moveEvt) => {
      const delta = startY - moveEvt.clientY;
      setConsoleHeightPx(Math.min(460, Math.max(130, startHeight + delta)));
    };
    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  if (loading) return <Spinner label="Loading CodeForge Arena..." />;
  if (error || !problem) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-400">{error || 'Problem not found.'}</p>
        <Link to="/problems" className="mt-4 inline-block text-sm text-accent hover:underline">
          Back to Problems
        </Link>
      </div>
    );
  }

  const monacoLanguage = LANGUAGES.find((l) => l.id === language)?.monacoLang || 'python';
  const currentCatalogIdx = catalogList.findIndex((p) => p.slug === slug);
  const prevProblem = currentCatalogIdx > 0 ? catalogList[currentCatalogIdx - 1] : null;
  const nextProblem =
    currentCatalogIdx >= 0 && currentCatalogIdx < catalogList.length - 1
      ? catalogList[currentCatalogIdx + 1]
      : null;

  return (
    <div
      className={`${
        isFullscreen ? 'fixed inset-0 z-50' : 'h-[calc(100vh-3.5rem)]'
      } flex flex-col bg-surface overflow-hidden`}
    >
      {/* CodeForge Arena Sub-Header Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-border-subtle bg-surface-secondary px-3 text-xs">
        <div className="flex items-center gap-2">
          <Link
            to="/problems"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-content-secondary hover:bg-surface-elevated hover:text-content-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Problems</span>
          </Link>
          <span className="h-4 w-px bg-border-subtle" />
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 font-medium text-content-primary hover:border-accent/50"
          >
            <List className="h-3.5 w-3.5 text-accent" />
            <span>Problem List</span>
          </button>
          <div className="hidden items-center gap-1 sm:flex">
            <Link
              to={prevProblem ? `/problems/${prevProblem.slug}` : '#'}
              aria-disabled={!prevProblem}
              onClick={(e) => !prevProblem && e.preventDefault()}
              title={prevProblem ? `Previous: ${prevProblem.title}` : 'No previous problem'}
              className={`rounded-md border border-border-subtle p-1 ${
                prevProblem
                  ? 'text-content-secondary hover:bg-surface-elevated hover:text-content-primary'
                  : 'opacity-35 cursor-not-allowed'
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
            <Link
              to={nextProblem ? `/problems/${nextProblem.slug}` : '#'}
              aria-disabled={!nextProblem}
              onClick={(e) => !nextProblem && e.preventDefault()}
              title={nextProblem ? `Next: ${nextProblem.title}` : 'No next problem'}
              className={`rounded-md border border-border-subtle p-1 ${
                nextProblem
                  ? 'text-content-secondary hover:bg-surface-elevated hover:text-content-primary'
                  : 'opacity-35 cursor-not-allowed'
              }`}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-content-muted">
          <span className="hidden items-center gap-1 sm:inline-flex">
            <Award className="h-3.5 w-3.5 text-accent" />
            +{POINTS_MAP[problem.difficulty] || 10} pts
          </span>
          <span className="hidden h-3 w-px bg-border-subtle sm:block" />
          <span>{problem.timeLimit}s / {Math.round(problem.memoryLimit / 1000)}MB</span>
        </div>
      </div>

      {/* Main Split-Pane Arena */}
      <div ref={workspaceRef} className="flex min-h-0 flex-1 flex-col gap-1.5 p-1.5 lg:flex-row">
        {/* Left Card: Problem Specification */}
        {!isFullscreen && (
          <section
            style={{ '--left-w': `${leftWidthPct}%` }}
            className="flex h-1/2 w-full flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary lg:h-full lg:w-[var(--left-w)]"
          >
            <div
              role="tablist"
              aria-label="Problem details sections"
              className="flex items-center gap-1 overflow-x-auto border-b border-border-subtle bg-surface-elevated px-3 flex-nowrap"
            >
              {[
                { id: 'description', label: 'Specification' },
                { id: 'editorial', label: 'Editorial' },
                { id: 'discussions', label: 'Discussions' },
                { id: 'submissions', label: 'Submissions' },
              ].map((tab) => {
                const selected = leftTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setLeftTab(tab.id)}
                    className={`relative shrink-0 px-3 py-2.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'border-b-2 border-accent text-content-primary'
                        : 'text-content-secondary hover:text-content-primary'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {leftTab === 'description' && (
                <div role="tabpanel" className="cf-fade-up space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-xl font-bold text-content-primary">{problem.title}</h1>
                        <DifficultyBadge difficulty={problem.difficulty} />
                        {problem.solved && (
                          <span className="rounded bg-accent-muted px-2 py-0.5 text-xs font-semibold text-accent">
                            Solved
                          </span>
                        )}
                      </div>
                    </div>
                    {isAuthenticated && (
                      <button
                        type="button"
                        onClick={handleToggleBookmark}
                        aria-label={problem.bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                        className={`rounded-md border border-border-subtle p-2 transition-colors ${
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
                  </div>

                  {/* Codeforces-style Specification Strip */}
                  <div className="grid grid-cols-3 gap-2 rounded-lg border border-border-subtle bg-surface p-2.5 text-center font-mono text-[11px]">
                    <div>
                      <span className="block text-content-muted">Acceptance</span>
                      <span className="font-semibold text-content-primary">
                        {problem.acceptanceRate || 0}%
                      </span>
                    </div>
                    <div className="border-x border-border-subtle">
                      <span className="block text-content-muted">Time Limit</span>
                      <span className="font-semibold text-content-primary">{problem.timeLimit}s</span>
                    </div>
                    <div>
                      <span className="block text-content-muted">Memory Limit</span>
                      <span className="font-semibold text-content-primary">
                        {Math.round(problem.memoryLimit / 1000)} MB
                      </span>
                    </div>
                  </div>

                  {contestId && (
                    <div className="rounded-lg border border-accent/30 bg-accent-muted px-3.5 py-2 text-xs text-accent">
                      Contest Mode Active — Submissions count toward live contest standings.
                    </div>
                  )}

                  <FormattedText
                    text={problem.description}
                    className="text-sm text-content-primary"
                  />

                  {(problem.inputFormat || problem.outputFormat) && (
                    <div className="grid gap-3 rounded-lg border border-border-subtle bg-surface p-4 text-xs">
                      {problem.inputFormat && (
                        <div>
                          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                            Input Format
                          </h2>
                          <FormattedText
                            text={problem.inputFormat}
                            className="mt-1.5 text-content-secondary"
                          />
                        </div>
                      )}
                      {problem.outputFormat && (
                        <div className="border-t border-border-subtle pt-3">
                          <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                            Output Format
                          </h2>
                          <FormattedText
                            text={problem.outputFormat}
                            className="mt-1.5 text-content-secondary"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Codeforces/CodeChef-style Sample IO Cards with Copy Input */}
                  <div className="space-y-3">
                    {(problem.examples || []).map((ex, idx) => (
                      <div
                        key={idx}
                        className="overflow-hidden rounded-lg border border-border-subtle bg-surface text-xs"
                      >
                        <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated px-3.5 py-2">
                          <span className="font-mono font-semibold text-content-primary">
                            Sample {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyExampleInput(ex.input, idx)}
                            className="inline-flex items-center gap-1 rounded border border-border-subtle bg-surface px-2 py-0.5 text-[11px] text-content-secondary hover:text-content-primary"
                          >
                            {copiedSampleIdx === idx ? (
                              <>
                                <Check className="h-3 w-3 text-accent" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Copy Input</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="grid divide-y divide-border-subtle font-mono sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                          <div className="p-3">
                            <span className="text-[11px] text-content-muted">Input</span>
                            <pre className="mt-1 whitespace-pre-wrap text-content-primary">
                              {ex.input}
                            </pre>
                          </div>
                          <div className="p-3">
                            <span className="text-[11px] text-content-muted">Output</span>
                            <pre className="mt-1 whitespace-pre-wrap text-accent">
                              {ex.output}
                            </pre>
                          </div>
                        </div>
                        {ex.explanation && (
                          <div className="border-t border-border-subtle px-3.5 py-2.5 text-content-secondary">
                            <span className="font-semibold text-content-primary">Explanation: </span>
                            {ex.explanation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {problem.constraints?.length > 0 && (
                    <div>
                      <h2 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                        Constraints
                      </h2>
                      <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-content-secondary">
                        {problem.constraints.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {(problem.expectedTimeComplexity || problem.expectedSpaceComplexity) && (
                    <div className="flex flex-wrap gap-4 border-t border-border-subtle pt-4 text-xs text-content-secondary">
                      {problem.expectedTimeComplexity && (
                        <span>
                          Target Time:{' '}
                          <code className="font-mono text-accent">
                            {problem.expectedTimeComplexity}
                          </code>
                        </span>
                      )}
                      {problem.expectedSpaceComplexity && (
                        <span>
                          Target Space:{' '}
                          <code className="font-mono text-accent">
                            {problem.expectedSpaceComplexity}
                          </code>
                        </span>
                      )}
                    </div>
                  )}

                  {problem.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {problem.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-border-subtle bg-surface px-2.5 py-0.5 text-xs text-content-secondary"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {leftTab === 'editorial' && (
                <div role="tabpanel" className="cf-fade-up space-y-4">
                  <h2 className="text-base font-semibold text-content-primary">Solution Editorial</h2>
                  {problem.editorial ? (
                    <FormattedText
                      text={problem.editorial}
                      className="text-sm text-content-secondary"
                    />
                  ) : (
                    <p className="text-sm text-content-muted">
                      No editorial published for this problem yet.
                    </p>
                  )}
                </div>
              )}

              {leftTab === 'discussions' && (
                <div role="tabpanel" className="cf-fade-up">
                  <ProblemDiscussionsTab problemId={problem._id} />
                </div>
              )}

              {leftTab === 'submissions' && (
                <div role="tabpanel" className="cf-fade-up space-y-3">
                  {!isAuthenticated ? (
                    <p className="text-xs text-content-secondary">
                      <Link to="/login" className="font-medium text-accent hover:underline">
                        Sign in
                      </Link>{' '}
                      to view your submission history for this problem.
                    </p>
                  ) : problemSubmissions.length === 0 ? (
                    <p className="text-xs text-content-muted">No submissions for this problem yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {problemSubmissions.map((sub) => (
                        <button
                          key={sub._id}
                          type="button"
                          onClick={async () => {
                            const res = await submissionApi.getSubmissionById(sub._id);
                            setSelectedSubmission(res.data.submission);
                          }}
                          className="flex w-full items-center justify-between rounded-lg border border-border-subtle bg-surface p-3 text-left text-xs hover:border-accent/50"
                        >
                          <div className="flex items-center gap-3">
                            <VerdictBadge verdict={sub.verdict} />
                            <span className="font-mono text-content-secondary">{sub.language}</span>
                          </div>
                          <div className="flex items-center gap-3 font-mono text-content-muted">
                            <span>{sub.executionTime} ms</span>
                            <span>{new Date(sub.submittedAt).toLocaleTimeString()}</span>
                          </div>
                        </button>
                      ))}
                      {selectedSubmission && (
                        <div className="mt-4 rounded-lg border border-border-subtle bg-surface p-3">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono font-semibold text-content-primary">
                              Submitted Code ({selectedSubmission.language})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCodeChange(selectedSubmission.sourceCode)}
                              className="text-accent hover:underline"
                            >
                              Load into editor
                            </button>
                          </div>
                          <pre className="mt-2 max-h-56 overflow-auto rounded bg-surface-secondary p-2.5 font-mono text-xs text-content-secondary">
                            {selectedSubmission.sourceCode}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Horizontal Resize Handle */}
        {!isFullscreen && (
          <div
            role="separator"
            aria-orientation="vertical"
            onMouseDown={startHorizontalResize}
            className="hidden w-1 cursor-col-resize rounded bg-transparent hover:bg-accent/70 transition-colors lg:block"
          />
        )}

        {/* Right Column: Monaco Editor Card + Console Card */}
        <section className="flex flex-1 flex-col gap-1.5 overflow-hidden">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-surface-elevated px-3 py-1.5">
              <div className="flex items-center gap-2">
                <select
                  aria-label="Select programming language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="rounded-md border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs font-medium text-content-primary focus:border-accent focus:outline-none"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setEditorTheme((t) => (t === 'vs-dark' ? 'light' : 'vs-dark'))}
                  className="rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs text-content-secondary hover:text-content-primary"
                >
                  {editorTheme === 'vs-dark' ? 'Dark Editor' : 'Light Editor'}
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleFormatCode}
                  title="Format code"
                  className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs text-content-secondary hover:text-content-primary"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Format</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  title="Copy code"
                  className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs text-content-secondary hover:text-content-primary"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-accent" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetCode}
                  title="Reset to starter code"
                  className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface px-2.5 py-1 text-xs text-content-secondary hover:text-content-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen((f) => !f)}
                  title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen editor'}
                  className="rounded-md border border-border-subtle bg-surface p-1 text-content-secondary hover:text-content-primary"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1">
              <Editor
                height="100%"
                language={monacoLanguage}
                theme={editorTheme}
                value={currentCode}
                onChange={handleCodeChange}
                onMount={(editor) => {
                  editorRef.current = editor;
                }}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on',
                }}
              />
            </div>

            {/* IDE Status Footer Strip */}
            <div className="flex items-center justify-between border-t border-border-subtle bg-surface px-3 py-1 font-mono text-[11px] text-content-muted">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-3 w-3 text-accent" />
                Judge0 Sandbox · {LANGUAGES.find((l) => l.id === language)?.label}
              </span>
              <span className="hidden sm:inline">⌘↵ Run · ⌘⇧↵ Submit · Auto-saved</span>
            </div>
          </div>

          {/* Vertical Resize Handle */}
          <div
            role="separator"
            aria-orientation="horizontal"
            onMouseDown={startConsoleResize}
            className="h-1 cursor-row-resize rounded bg-transparent hover:bg-accent/70 transition-colors"
          />

          {/* Console Card */}
          <div
            style={{ height: `${consoleHeightPx}px` }}
            className="flex flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary"
          >
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated px-3 py-1.5">
              <div role="tablist" className="flex items-center gap-4">
                <button
                  type="button"
                  role="tab"
                  aria-selected={consoleTab === 'testcase'}
                  onClick={() => setConsoleTab('testcase')}
                  className={`inline-flex items-center gap-1.5 py-1 text-xs font-medium ${
                    consoleTab === 'testcase'
                      ? 'border-b-2 border-accent text-content-primary'
                      : 'text-content-secondary'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5 text-accent" />
                  Testcase &amp; Stdin
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={consoleTab === 'result'}
                  onClick={() => setConsoleTab('result')}
                  className={`inline-flex items-center gap-1.5 py-1 text-xs font-medium ${
                    consoleTab === 'result'
                      ? 'border-b-2 border-accent text-content-primary'
                      : 'text-content-secondary'
                  }`}
                >
                  Output &amp; Verdict
                </button>
              </div>

              <div className="flex items-center gap-2">
                {!isAuthenticated ? (
                  <Link to="/login" className="cf-btn-primary px-3 py-1 text-xs">
                    Sign in to Run / Submit
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={running || submitting}
                      onClick={handleRun}
                      title="Shortcut: Ctrl/Cmd + Enter"
                      className="cf-btn-secondary px-3 py-1 text-xs"
                    >
                      <Play className="h-3.5 w-3.5 text-accent" />
                      {running ? 'Running...' : 'Run'}
                    </button>
                    <button
                      type="button"
                      disabled={running || submitting}
                      onClick={handleSubmit}
                      title="Shortcut: Ctrl/Cmd + Shift + Enter"
                      className="cf-btn-primary px-3.5 py-1 text-xs"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? 'Judging...' : 'Submit'}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 text-xs">
              {consoleTab === 'testcase' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(problem.sampleTestCases || []).map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setInputMode('samples');
                            setActiveSampleIdx(idx);
                          }}
                          className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                            inputMode === 'samples' && activeSampleIdx === idx
                              ? 'border-accent bg-accent text-neutral-950 font-semibold'
                              : 'border-border-subtle bg-surface text-content-secondary'
                          }`}
                        >
                          Case {idx + 1}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setInputMode('custom')}
                        className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                          inputMode === 'custom'
                            ? 'border-accent bg-accent text-neutral-950 font-semibold'
                            : 'border-border-subtle bg-surface text-content-secondary'
                        }`}
                      >
                        Custom Stdin
                      </button>
                    </div>
                  </div>

                  {inputMode === 'custom' ? (
                    <div>
                      <label
                        htmlFor="custom-stdin"
                        className="mb-1 block font-mono text-[11px] text-content-muted"
                      >
                        Custom Standard Input (stdin)
                      </label>
                      <textarea
                        id="custom-stdin"
                        rows={4}
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        placeholder="Enter custom test input..."
                        className="cf-input font-mono text-xs"
                      />
                    </div>
                  ) : (
                    problem.sampleTestCases?.[activeSampleIdx] && (
                      <div className="grid gap-2 font-mono sm:grid-cols-2">
                        <div className="rounded-lg border border-border-subtle bg-surface p-2.5">
                          <span className="text-content-muted">Input:</span>
                          <pre className="mt-1 whitespace-pre-wrap text-content-primary">
                            {problem.sampleTestCases[activeSampleIdx].input}
                          </pre>
                        </div>
                        <div className="rounded-lg border border-border-subtle bg-surface p-2.5">
                          <span className="text-content-muted">Expected Output:</span>
                          <pre className="mt-1 whitespace-pre-wrap text-accent">
                            {problem.sampleTestCases[activeSampleIdx].expectedOutput}
                          </pre>
                        </div>
                      </div>
                    )
                  )}
                </div>
              )}

              {consoleTab === 'result' && (
                <div className="space-y-3">
                  {execError && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-400">
                      {execError}
                    </div>
                  )}

                  {(running ||
                    (submitting &&
                      (!submitResult ||
                        submitResult.verdict === 'Pending' ||
                        submitResult.verdict === 'Running'))) && (
                    <div className="flex items-center gap-2 text-accent">
                      <Clock className="h-4 w-4 animate-spin" />
                      <span>
                        {running
                          ? 'Executing via Judge0...'
                          : `Evaluating hidden test cases (${submitResult?.verdict || 'Pending'})...`}
                      </span>
                    </div>
                  )}

                  {runResult && !running && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <VerdictBadge verdict={runResult.verdict} />
                        <span className="font-mono text-content-secondary">
                          {runResult.passedTestCases} / {runResult.totalTestCases} sample cases passed
                        </span>
                        <span className="font-mono text-content-muted">
                          {runResult.executionTime} ms
                        </span>
                      </div>
                      {runResult.results.map((r) => (
                        <div
                          key={r.caseIndex}
                          className="rounded-lg border border-border-subtle bg-surface p-2.5 font-mono space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-content-primary">
                              Case {r.caseIndex}
                            </span>
                            <VerdictBadge verdict={r.verdict} />
                          </div>
                          <div className="grid gap-2 sm:grid-cols-3">
                            <div>
                              <span className="text-content-muted">Input</span>
                              <pre className="mt-0.5 whitespace-pre-wrap text-content-secondary">
                                {r.input}
                              </pre>
                            </div>
                            <div>
                              <span className="text-content-muted">Output</span>
                              <pre className="mt-0.5 whitespace-pre-wrap text-content-primary">
                                {r.actualOutput ||
                                  r.stderr ||
                                  r.compileOutput ||
                                  r.errorMessage ||
                                  '(empty)'}
                              </pre>
                            </div>
                            {r.expectedOutput !== null && (
                              <div>
                                <span className="text-content-muted">Expected</span>
                                <pre className="mt-0.5 whitespace-pre-wrap text-accent">
                                  {r.expectedOutput}
                                </pre>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {submitResult &&
                    submitResult.verdict !== 'Pending' &&
                    submitResult.verdict !== 'Running' && (
                      <div className="rounded-lg border border-border-subtle bg-surface p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <VerdictBadge verdict={submitResult.verdict} />
                            <span className="font-mono text-content-primary">
                              {submitResult.passedTestCases} / {submitResult.totalTestCases} test
                              cases passed
                            </span>
                          </div>
                          <div className="flex items-center gap-4 font-mono text-content-muted">
                            <span>Runtime: {submitResult.executionTime} ms</span>
                            <span>Memory: {submitResult.memoryUsed} KB</span>
                          </div>
                        </div>
                        {(submitResult.compileOutput || submitResult.errorMessage) && (
                          <pre className="max-h-32 overflow-auto rounded bg-surface-secondary p-2.5 font-mono text-xs text-red-400">
                            {submitResult.compileOutput || submitResult.errorMessage}
                          </pre>
                        )}
                      </div>
                    )}

                  {!running && !submitting && !runResult && !submitResult && !execError && (
                    <p className="text-content-muted">
                      Click <strong>Run</strong> to test sample cases / custom stdin, or{' '}
                      <strong>Submit</strong> to evaluate against hidden test cases.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Problem Switcher Slide-over Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Problem switcher"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cf-panel-pop flex h-full w-80 flex-col border-r border-border-subtle bg-surface-secondary shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated px-4 py-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-content-primary">
                Problem Catalog
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close problem drawer"
                className="text-content-muted hover:text-content-primary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {catalogList.map((item, idx) => (
                <Link
                  key={item._id}
                  to={`/problems/${item.slug}`}
                  onClick={() => setDrawerOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs transition-colors ${
                    item.slug === slug
                      ? 'bg-accent-muted text-content-primary font-semibold'
                      : 'text-content-secondary hover:bg-surface-elevated hover:text-content-primary'
                  }`}
                >
                  <span className="truncate pr-2">
                    <span className="mr-1.5 font-mono text-content-muted">{idx + 1}.</span>
                    {item.title}
                  </span>
                  <DifficultyBadge difficulty={item.difficulty} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
