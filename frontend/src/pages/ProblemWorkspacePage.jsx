import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Editor from '@monaco-editor/react';
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  Terminal,
  Wand2,
} from 'lucide-react';
import { problemApi } from '../api/problemApi';
import { submissionApi } from '../api/submissionApi';
import { userApi } from '../api/userApi';
import { getSocket } from '../api/socketClient';
import { DEFAULT_TEMPLATES, LANGUAGES } from '../utils/constants';
import { DifficultyBadge, VerdictBadge } from '../components/common/Badges';
import ProblemDiscussionsTab from '../components/problem/ProblemDiscussionsTab';
import Spinner from '../components/common/Spinner';

export default function ProblemWorkspacePage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const contestId = searchParams.get('contestId');
  const { isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const { resolved: appTheme } = useSelector((state) => state.theme);

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Left pane tabs: description | editorial | discussions | submissions
  const [leftTab, setLeftTab] = useState('description');
  const [problemSubmissions, setProblemSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  // Editor state
  const [language, setLanguage] = useState('python');
  const [codeByLang, setCodeByLang] = useState({});
  const [editorTheme, setEditorTheme] = useState(appTheme === 'dark' ? 'vs-dark' : 'light');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const editorRef = useRef(null);

  // Resizable layout state
  const [leftWidthPct, setLeftWidthPct] = useState(46);
  const [consoleHeightPx, setConsoleHeightPx] = useState(230);
  const workspaceRef = useRef(null);

  // Execution state
  const [consoleTab, setConsoleTab] = useState('testcase'); // testcase | result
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
    let cancelled = false;
    async function loadProblem() {
      setLoading(true);
      setError('');
      try {
        const res = await problemApi.getProblemBySlug(slug);
        if (cancelled) return;
        const p = res.data.problem;
        setProblem(p);

        // Initialize per-language templates preserving any saved local drafts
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
      // Ignore storage quota errors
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
      });
      setRunResult(res.data);
    } catch (err) {
      setExecError(err?.response?.data?.message || 'Execution failed.');
    } finally {
      setRunning(false);
    }
  }, [isAuthenticated, problem, language, currentCode, running, submitting]);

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

      // Polling fallback ensures verdict resolution even if socket misses an event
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

  // Keyboard shortcuts: Ctrl/Cmd+Enter (Run) and Ctrl/Cmd+Shift+Enter (Submit)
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
      setConsoleHeightPx(Math.min(460, Math.max(120, startHeight + delta)));
    };
    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  if (loading) return <Spinner label="Loading workspace..." />;
  if (error || !problem) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-rose-400">{error || 'Problem not found.'}</p>
        <Link to="/problems" className="mt-4 inline-block text-sm text-emerald-500 hover:underline">
          Back to Problems
        </Link>
      </div>
    );
  }

  const monacoLanguage =
    LANGUAGES.find((l) => l.id === language)?.monacoLang || 'python';

  return (
    <div
      ref={workspaceRef}
      className={`${
        isFullscreen ? 'fixed inset-0 z-50 bg-surface' : 'h-[calc(100vh-3.5rem)]'
      } flex flex-col lg:flex-row overflow-hidden`}
    >
      {/* Left Pane: Description / Editorial / Discussions / Submissions */}
      {!isFullscreen && (
        <section
          style={{ '--left-w': `${leftWidthPct}%` }}
          className="flex h-1/2 w-full flex-col border-b border-border-subtle bg-surface-secondary lg:h-full lg:w-[var(--left-w)] lg:border-b-0"
        >
          {/* Tabs Bar */}
          <div
            role="tablist"
            aria-label="Problem details sections"
            className="flex items-center gap-1 overflow-x-auto border-b border-border-subtle px-3 pt-1 flex-nowrap"
          >
            {[
              { id: 'description', label: 'Description' },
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
                      ? 'text-emerald-500 border-b-2 border-emerald-500'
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
              <div role="tabpanel" className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h1 className="text-xl font-bold text-content-primary">{problem.title}</h1>
                      <DifficultyBadge difficulty={problem.difficulty} />
                      {problem.solved && (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
                          Solved
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-content-muted">
                      <span>Acceptance: {problem.acceptanceRate || 0}%</span>
                      <span>•</span>
                      <span>Time Limit: {problem.timeLimit}s</span>
                      <span>•</span>
                      <span>Memory: {Math.round(problem.memoryLimit / 1000)} MB</span>
                    </div>
                  </div>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      aria-label={problem.bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                      className={`rounded-lg border border-border-subtle p-2 ${
                        problem.bookmarked ? 'text-amber-400' : 'text-content-muted hover:text-content-primary'
                      }`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={problem.bookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  )}
                </div>

                {contestId && (
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-400">
                    Contest Mode Active — Submissions count toward live contest leaderboard.
                  </div>
                )}

                <div className="whitespace-pre-wrap text-sm leading-relaxed text-content-primary">
                  {problem.description}
                </div>

                {(problem.inputFormat || problem.outputFormat) && (
                  <div className="grid gap-3 rounded-lg border border-border-subtle bg-surface p-4 text-xs">
                    {problem.inputFormat && (
                      <div>
                        <h2 className="font-semibold text-content-primary">Input Format</h2>
                        <p className="mt-1 whitespace-pre-wrap text-content-secondary">
                          {problem.inputFormat}
                        </p>
                      </div>
                    )}
                    {problem.outputFormat && (
                      <div>
                        <h2 className="font-semibold text-content-primary">Output Format</h2>
                        <p className="mt-1 whitespace-pre-wrap text-content-secondary">
                          {problem.outputFormat}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-3">
                  {(problem.examples || []).map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-border-subtle bg-surface p-3.5 text-xs"
                    >
                      <p className="font-semibold text-content-primary">Example {idx + 1}:</p>
                      <div className="mt-2 space-y-1.5 font-mono">
                        <div>
                          <span className="text-content-muted">Input: </span>
                          <pre className="mt-0.5 whitespace-pre-wrap text-content-primary">
                            {ex.input}
                          </pre>
                        </div>
                        <div>
                          <span className="text-content-muted">Output: </span>
                          <pre className="mt-0.5 whitespace-pre-wrap text-emerald-400">
                            {ex.output}
                          </pre>
                        </div>
                      </div>
                      {ex.explanation && (
                        <p className="mt-2 text-content-secondary">
                          <span className="font-semibold text-content-primary">Explanation: </span>
                          {ex.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {problem.constraints?.length > 0 && (
                  <div>
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-content-muted">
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
                        Expected Time:{' '}
                        <code className="font-mono text-emerald-400">
                          {problem.expectedTimeComplexity}
                        </code>
                      </span>
                    )}
                    {problem.expectedSpaceComplexity && (
                      <span>
                        Expected Space:{' '}
                        <code className="font-mono text-emerald-400">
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
              <div role="tabpanel" className="space-y-4">
                <h2 className="text-base font-semibold text-content-primary">Solution Editorial</h2>
                {problem.editorial ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-content-secondary">
                    {problem.editorial}
                  </p>
                ) : (
                  <p className="text-sm text-content-muted">
                    No editorial published for this problem yet.
                  </p>
                )}
              </div>
            )}

            {leftTab === 'discussions' && (
              <div role="tabpanel">
                <ProblemDiscussionsTab problemId={problem._id} />
              </div>
            )}

            {leftTab === 'submissions' && (
              <div role="tabpanel" className="space-y-3">
                {!isAuthenticated ? (
                  <p className="text-xs text-content-secondary">
                    <Link to="/login" className="text-emerald-500">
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
                        className="flex w-full items-center justify-between rounded-lg border border-border-subtle bg-surface p-3 text-left text-xs hover:border-emerald-500/40"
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
                            className="text-emerald-500 hover:underline"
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
          className="hidden w-1.5 cursor-col-resize bg-border-subtle hover:bg-emerald-500/60 transition-colors lg:block"
        />
      )}

      {/* Right Pane: Monaco Editor + Bottom Console */}
      <section className="flex flex-1 flex-col overflow-hidden bg-surface">
        {/* Editor Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle bg-surface-secondary px-3 py-2">
          <div className="flex items-center gap-2">
            <select
              aria-label="Select programming language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 font-mono text-xs font-medium text-content-primary focus:border-emerald-500 focus:outline-none"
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
              className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-content-secondary hover:text-content-primary"
            >
              {editorTheme === 'vs-dark' ? 'Dark Editor' : 'Light Editor'}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleFormatCode}
              title="Format code"
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-content-secondary hover:text-content-primary"
            >
              <Wand2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Format</span>
            </button>
            <button
              type="button"
              onClick={handleCopyCode}
              title="Copy code"
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-content-secondary hover:text-content-primary"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetCode}
              title="Reset to starter code"
              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-content-secondary hover:text-content-primary"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen((f) => !f)}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen editor'}
              className="rounded-lg border border-border-subtle bg-surface p-1.5 text-content-secondary hover:text-content-primary"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Monaco Editor */}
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

        {/* Console Vertical Resize Handle */}
        <div
          role="separator"
          aria-orientation="horizontal"
          onMouseDown={startConsoleResize}
          className="h-1.5 cursor-row-resize bg-border-subtle hover:bg-emerald-500/60 transition-colors"
        />

        {/* Console / Testcase & Results Panel */}
        <div
          style={{ height: `${consoleHeightPx}px` }}
          className="flex flex-col border-t border-border-subtle bg-surface-secondary"
        >
          <div className="flex items-center justify-between border-b border-border-subtle px-3 py-1.5">
            <div role="tablist" className="flex items-center gap-3">
              <button
                type="button"
                role="tab"
                aria-selected={consoleTab === 'testcase'}
                onClick={() => setConsoleTab('testcase')}
                className={`inline-flex items-center gap-1.5 py-1 text-xs font-medium ${
                  consoleTab === 'testcase'
                    ? 'text-emerald-500 border-b-2 border-emerald-500'
                    : 'text-content-secondary'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                Testcase
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={consoleTab === 'result'}
                onClick={() => setConsoleTab('result')}
                className={`inline-flex items-center gap-1.5 py-1 text-xs font-medium ${
                  consoleTab === 'result'
                    ? 'text-emerald-500 border-b-2 border-emerald-500'
                    : 'text-content-secondary'
                }`}
              >
                Test Result
              </button>
            </div>

            <div className="flex items-center gap-2">
              {!isAuthenticated ? (
                <Link
                  to="/login"
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Sign in to Run / Submit
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={running || submitting}
                    onClick={handleRun}
                    title="Shortcut: Ctrl/Cmd + Enter"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-semibold text-content-primary hover:bg-surface-elevated disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 text-emerald-500" />
                    {running ? 'Running...' : 'Run'}
                  </button>
                  <button
                    type="button"
                    disabled={running || submitting}
                    onClick={handleSubmit}
                    title="Shortcut: Ctrl/Cmd + Shift + Enter"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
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
                <div className="flex flex-wrap gap-2">
                  {(problem.sampleTestCases || []).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSampleIdx(idx)}
                      className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                        activeSampleIdx === idx
                          ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400'
                          : 'border-border-subtle bg-surface text-content-secondary'
                      }`}
                    >
                      Case {idx + 1}
                    </button>
                  ))}
                </div>
                {problem.sampleTestCases?.[activeSampleIdx] && (
                  <div className="grid gap-2 font-mono sm:grid-cols-2">
                    <div className="rounded-lg border border-border-subtle bg-surface p-2.5">
                      <span className="text-content-muted">Input:</span>
                      <pre className="mt-1 whitespace-pre-wrap text-content-primary">
                        {problem.sampleTestCases[activeSampleIdx].input}
                      </pre>
                    </div>
                    <div className="rounded-lg border border-border-subtle bg-surface p-2.5">
                      <span className="text-content-muted">Expected Output:</span>
                      <pre className="mt-1 whitespace-pre-wrap text-emerald-400">
                        {problem.sampleTestCases[activeSampleIdx].expectedOutput}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}

            {consoleTab === 'result' && (
              <div className="space-y-3">
                {execError && (
                  <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-rose-400">
                    {execError}
                  </div>
                )}

                {(running || (submitting && (!submitResult || submitResult.verdict === 'Pending' || submitResult.verdict === 'Running'))) && (
                  <div className="flex items-center gap-2 text-sky-400">
                    <Clock className="h-4 w-4 animate-spin" />
                    <span>
                      {running
                        ? 'Executing sample test cases via Judge0...'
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
                              {r.actualOutput || r.stderr || r.compileOutput || r.errorMessage || '(empty)'}
                            </pre>
                          </div>
                          <div>
                            <span className="text-content-muted">Expected</span>
                            <pre className="mt-0.5 whitespace-pre-wrap text-emerald-400">
                              {r.expectedOutput}
                            </pre>
                          </div>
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
                            {submitResult.passedTestCases} / {submitResult.totalTestCases} test cases passed
                          </span>
                        </div>
                        <div className="flex items-center gap-4 font-mono text-content-muted">
                          <span>Runtime: {submitResult.executionTime} ms</span>
                          <span>Memory: {submitResult.memoryUsed} KB</span>
                        </div>
                      </div>
                      {(submitResult.compileOutput || submitResult.errorMessage) && (
                        <pre className="max-h-32 overflow-auto rounded bg-surface-secondary p-2.5 font-mono text-xs text-rose-400">
                          {submitResult.compileOutput || submitResult.errorMessage}
                        </pre>
                      )}
                    </div>
                  )}

                {!running && !submitting && !runResult && !submitResult && !execError && (
                  <p className="text-content-muted">
                    Click <strong>Run</strong> to test against sample cases or{' '}
                    <strong>Submit</strong> to evaluate against hidden test cases.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
