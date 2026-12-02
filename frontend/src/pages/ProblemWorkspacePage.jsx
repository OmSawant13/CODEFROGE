import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Editor from '@monaco-editor/react';
import {
  Activity,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  FileText,
  History,
  Lightbulb,
  Maximize2,
  MessageSquare,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Send,
  Terminal,
  User as UserIcon,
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
import SampleVisualizer from '../components/problem/SampleVisualizer';
import ArgsView from '../components/problem/ArgsView';
import SubmissionResult from '../components/problem/SubmissionResult';
import SideRail from '../components/layout/SideRail';
import QuickSearchModal from '../components/layout/QuickSearchModal';
import Spinner from '../components/common/Spinner';
import { LogoMark } from '../components/brand/Logo';
import { readLang, saveLang } from '../lessons/lang';

function formatStopwatch(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export default function ProblemWorkspacePage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const contestId = searchParams.get('contestId');
  // Set when the problem was opened as a lesson checkpoint; only same-site paths are allowed.
  const returnToParam = searchParams.get('returnTo');
  const returnTo = returnToParam && returnToParam.startsWith('/sprint/') ? returnToParam : null;
  const { user, isAuthenticated, accessToken } = useSelector((state) => state.auth);
  const { resolved: appTheme } = useSelector((state) => state.theme);

  const [problem, setProblem] = useState(null);
  const [catalogList, setCatalogList] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Left pane tabs: description | editorial | discussions | submissions
  const [leftTab, setLeftTab] = useState('description');
  const [problemSubmissions, setProblemSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [linkCopied, setLinkCopied] = useState(false);

  // Focus Stopwatch
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  // Editor state
  const [language, setLanguage] = useState(readLang);
  const [codeByLang, setCodeByLang] = useState({});
  const [cursorPos, setCursorPos] = useState({ line: 1, col: 1 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [layoutMode, setLayoutMode] = useState('split'); // split | spec | editor
  const [copied, setCopied] = useState(false);
  const [copiedSampleIdx, setCopiedSampleIdx] = useState(null);
  const editorRef = useRef(null);

  // Resizable layout state
  const [leftWidthPct, setLeftWidthPct] = useState(46);
  const [consoleHeightPx, setConsoleHeightPx] = useState(235);
  const workspaceRef = useRef(null);

  // Console state
  const [consoleTab, setConsoleTab] = useState('testcase'); // testcase | result | trace
  const [inputMode, setInputMode] = useState('samples'); // samples | custom
  const [customInput, setCustomInput] = useState('');
  const [activeSampleIdx, setActiveSampleIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  // Live judging progress from the socket: one verdict per finished hidden test.
  const [submitProgress, setSubmitProgress] = useState({ total: 0, verdicts: [] });
  const [firstSolvePoints, setFirstSolvePoints] = useState(0);
  const wasSolvedRef = useRef(false);
  const [execError, setExecError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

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
      setHintsShown(0);
      setElapsedSeconds(0);
      try {
        const res = await problemApi.getProblemBySlug(slug);
        if (cancelled) return;
        const p = res.data.problem;
        setProblem(p);
        setCustomInput(p.sampleTestCases?.[0]?.input || '');

        const initialCode = {};
        for (const lang of LANGUAGES) {
          const draftKey = `runlane_draft_v2_${slug}_${lang.id}`;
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
    if (leftTab === 'submissions' || isAuthenticated) {
      loadProblemSubmissions();
    }
  }, [leftTab, isAuthenticated, loadProblemSubmissions]);

  const currentCode = codeByLang[language] ?? '';

  const handleCodeChange = (val) => {
    const next = val ?? '';
    setCodeByLang((prev) => ({ ...prev, [language]: next }));
    try {
      localStorage.setItem(`runlane_draft_v2_${slug}_${language}`, next);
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
      // Ignore
    }
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1500);
    } catch {
      // Ignore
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

  const POINTS = { Easy: 10, Medium: 25, Hard: 50 };

  const pollSubmissionResult = useCallback(
    async (submissionId) => {
      const socket = getSocket(accessToken);
      if (!socket.connected) socket.connect();

      let finished = false;
      const finish = async () => {
        if (finished) return;
        finished = true;
        socket.off('submission:update', onUpdate);
        socket.off('submission:progress', onProgress);
        try {
          // The full submission carries error output and the "beats X%" stats.
          const res = await submissionApi.getSubmissionById(submissionId);
          const sub = res.data.submission;
          setSubmitResult(sub);
          if (sub.verdict === 'Accepted') {
            if (!wasSolvedRef.current) setFirstSolvePoints(POINTS[problem?.difficulty] || 0);
            setProblem((prev) => (prev ? { ...prev, solved: true } : prev));
          }
        } catch {
          // keep whatever the socket told us
        }
        setSubmitting(false);
        loadProblemSubmissions();
      };
      const onProgress = (payload) => {
        if (payload.submissionId !== submissionId) return;
        setSubmitProgress((prev) => {
          const verdicts = prev.verdicts.slice();
          verdicts[payload.done - 1] = payload.verdict;
          return { total: payload.total, verdicts };
        });
      };
      const onUpdate = (payload) => {
        if (payload.submissionId !== submissionId) return;
        if (payload.totalTestCases) setSubmitProgress((prev) => ({ ...prev, total: payload.totalTestCases }));
        if (payload.verdict !== 'Pending' && payload.verdict !== 'Running') finish();
      };
      socket.on('submission:progress', onProgress);
      socket.on('submission:update', onUpdate);

      // Polling fallback in case the socket is not connected.
      for (let i = 0; i < 40 && !finished; i += 1) {
        await new Promise((r) => setTimeout(r, 1500));
        if (finished) break;
        try {
          const res = await submissionApi.getSubmissionById(submissionId);
          if (!['Pending', 'Running'].includes(res.data.submission.verdict)) await finish();
        } catch {
          break;
        }
      }
      if (!finished) {
        socket.off('submission:update', onUpdate);
        socket.off('submission:progress', onProgress);
        setSubmitting(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [accessToken, loadProblemSubmissions, problem?.difficulty]
  );

  const handleSubmit = useCallback(async () => {
    if (!isAuthenticated || !problem || running || submitting) return;
    setSubmitting(true);
    setExecError('');
    setConsoleTab('result');
    setConsoleHeightPx((h) => Math.max(h, 340));
    setRunResult(null);
    setSubmitResult(null);
    setFirstSolvePoints(0);
    wasSolvedRef.current = Boolean(problem.solved);
    try {
      const res = await submissionApi.submitCode({
        problemId: problem._id,
        contestId: contestId || null,
        language,
        sourceCode: currentCode,
      });
      const sub = res.data.submission;
      setSubmitProgress({ total: sub.totalTestCases || 0, verdicts: [] });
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
      } else if ((e.metaKey || e.ctrlKey) && e.key === "'") {
        e.preventDefault();
        setConsoleTab((prev) => (prev === 'testcase' ? 'result' : 'testcase'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRun, handleSubmit]);

  // Runlane editor themes: calm, low-saturation syntax colours that match the panels.
  const handleBeforeMount = (monaco) => {
    monaco.editor.defineTheme('runlane-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', foreground: 'd7dae5' },
        { token: 'comment', foreground: '6b7186', fontStyle: 'italic' },
        { token: 'keyword', foreground: '9aaeff' },
        { token: 'string', foreground: '8fd6a8' },
        { token: 'number', foreground: 'c9b6ff' },
        { token: 'type', foreground: '7dd3fc' },
        { token: 'type.identifier', foreground: '7dd3fc' },
        { token: 'delimiter', foreground: '8a90a6' },
        { token: 'operator', foreground: '8a90a6' },
      ],
      colors: {
        'editor.background': '#0f1118',
        'editor.foreground': '#d7dae5',
        'editor.lineHighlightBackground': '#151824',
        'editor.lineHighlightBorder': '#00000000',
        'editorCursor.foreground': '#7a9cff',
        'editorLineNumber.foreground': '#3c4256',
        'editorLineNumber.activeForeground': '#a3a8ba',
        'editor.selectionBackground': '#5b85ff38',
        'editor.inactiveSelectionBackground': '#5b85ff1f',
        'editorIndentGuide.background1': '#1b1f2c',
        'editorIndentGuide.activeBackground1': '#2c3245',
        'editorBracketMatch.background': '#5b85ff1a',
        'editorBracketMatch.border': '#5b85ff55',
        'editorGutter.background': '#0f1118',
        'editorWidget.background': '#161925',
        'editorWidget.border': '#232736',
        'scrollbarSlider.background': '#ffffff12',
        'scrollbarSlider.hoverBackground': '#ffffff1f',
      },
    });

    monaco.editor.defineTheme('runlane-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: '', foreground: '1f2330' },
        { token: 'comment', foreground: '8b91a5', fontStyle: 'italic' },
        { token: 'keyword', foreground: '3451d1' },
        { token: 'string', foreground: '17724a' },
        { token: 'number', foreground: '7c3aed' },
        { token: 'type', foreground: '0e7490' },
        { token: 'type.identifier', foreground: '0e7490' },
        { token: 'delimiter', foreground: '5b6178' },
        { token: 'operator', foreground: '5b6178' },
      ],
      colors: {
        'editor.background': '#f7f8fa',
        'editor.foreground': '#1f2330',
        'editor.lineHighlightBackground': '#eef0f5',
        'editor.lineHighlightBorder': '#00000000',
        'editorCursor.foreground': '#3461f5',
        'editorLineNumber.foreground': '#b6bbca',
        'editorLineNumber.activeForeground': '#4a5068',
        'editor.selectionBackground': '#3461f52e',
        'editorIndentGuide.background1': '#e6e8ef',
        'editorIndentGuide.activeBackground1': '#cfd3de',
        'editorGutter.background': '#f7f8fa',
      },
    });
  };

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

  if (loading) return <Spinner label="Loading problem..." />;
  if (error || !problem) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-red-500 dark:text-red-400">{error || 'Problem not found.'}</p>
        <Link to="/problems" className="mt-4 inline-block text-sm text-accent hover:underline">
          Back to Problems
        </Link>
      </div>
    );
  }

  const langObj = LANGUAGES.find((l) => l.id === language) || LANGUAGES[0];
  const currentCatalogIdx = catalogList.findIndex((p) => p.slug === slug);
  const problemNumber = currentCatalogIdx >= 0 ? currentCatalogIdx + 1 : 1;
  const prevProblem = currentCatalogIdx > 0 ? catalogList[currentCatalogIdx - 1] : null;
  const nextProblem =
    currentCatalogIdx >= 0 && currentCatalogIdx < catalogList.length - 1
      ? catalogList[currentCatalogIdx + 1]
      : null;

  const showLeftPane = !isFullscreen && layoutMode !== 'editor';
  const showRightPane = layoutMode !== 'spec';
  const lastRuntime =
    runResult?.executionTime ?? submitResult?.executionTime ?? null;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-surface text-content-primary">
      {/* Studio Top Bar */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border-subtle bg-surface-secondary px-3">
        {/* Left: Brand + Problem Switcher Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <LogoMark className="h-7 w-7" />
            <span className="hidden text-[15px] font-bold tracking-tight sm:inline">Runlane</span>
          </Link>

          <span className="h-4 w-px bg-border-subtle" />

          <div className="flex items-center gap-1.5 min-w-0 text-xs">
            <Link to="/problems" className="text-content-muted hover:text-content-primary">
              Problems
            </Link>
            <span className="text-content-muted">/</span>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 truncate rounded-md px-1.5 py-1 font-medium text-content-primary hover:bg-surface-elevated"
            >
              <span className="truncate">
                #{problemNumber} {problem.title}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-content-muted" />
            </button>
            <DifficultyBadge difficulty={problem.difficulty} />
          </div>

          <div className="hidden items-center gap-1 xl:flex">
            <Link
              to={prevProblem ? `/problems/${prevProblem.slug}` : '#'}
              onClick={(e) => !prevProblem && e.preventDefault()}
              title="Previous problem"
              className={`rounded p-1 ${
                prevProblem ? 'text-content-secondary hover:bg-surface-elevated' : 'opacity-30'
              }`}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
            <Link
              to={nextProblem ? `/problems/${nextProblem.slug}` : '#'}
              onClick={(e) => !nextProblem && e.preventDefault()}
              title="Next problem"
              className={`rounded p-1 ${
                nextProblem ? 'text-content-secondary hover:bg-surface-elevated' : 'opacity-30'
              }`}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Center: View Mode Tabs */}
        <div className="hidden items-center gap-1 rounded-lg border border-border-subtle bg-surface p-0.5 lg:flex">
          {[
            { id: 'description', label: 'Problem' },
            { id: 'editorial', label: 'Editorial' },
            {
              id: 'submissions',
              label: `Submissions${problemSubmissions.length ? ` (${problemSubmissions.length})` : ''}`,
            },
            { id: 'discussions', label: 'Discussion' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setLeftTab(t.id);
                if (layoutMode === 'editor') setLayoutMode('split');
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                leftTab === t.id
                  ? 'bg-surface-elevated text-content-primary'
                  : 'text-content-muted hover:text-content-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Right: Focus Stopwatch, Ready Status Pill, Layout Switcher & User */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Focus Stopwatch */}
          <div className="hidden items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs sm:inline-flex">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              title={timerRunning ? 'Pause focus timer' : 'Resume focus timer'}
              className="text-content-secondary hover:text-content-primary"
            >
              {timerRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </button>
            <span className="text-content-primary">{formatStopwatch(elapsedSeconds)}</span>
            <button
              type="button"
              onClick={() => setElapsedSeconds(0)}
              title="Reset timer"
              className="text-content-muted hover:text-content-primary"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </div>

          {/* Ready Status Pill */}
          <span className="hidden items-center gap-1.5 rounded-md border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs xl:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            <span className="text-content-secondary">Ready</span>
            <span className="text-content-muted">· {langObj.label}</span>
          </span>

          {/* Layout Mode Toggle */}
          <div className="hidden items-center rounded-md border border-border-subtle bg-surface p-0.5 md:flex">
            <button
              type="button"
              onClick={() => setLayoutMode('split')}
              className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                layoutMode === 'split' ? 'bg-surface-elevated text-content-primary' : 'text-content-muted'
              }`}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('editor')}
              className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                layoutMode === 'editor' ? 'bg-surface-elevated text-content-primary' : 'text-content-muted'
              }`}
            >
              Focus IDE
            </button>
          </div>

          <Link
            to={isAuthenticated && user ? `/u/${user.username}` : '/login'}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-accent font-mono text-xs font-bold text-accent-ink"
            title={isAuthenticated && user ? user.username : 'Sign in'}
          >
            {isAuthenticated && user ? user.username[0].toUpperCase() : <UserIcon className="h-3.5 w-3.5" />}
          </Link>
        </div>
      </header>

      {/* Main Studio Body: Left Icon Rail + Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <SideRail onOpenSearch={() => setSearchOpen(true)} />

        <div
          ref={workspaceRef}
          className="flex min-w-0 flex-1 flex-col gap-1.5 p-1.5 lg:flex-row overflow-hidden"
        >
          {/* Left Pane: Specification */}
          {showLeftPane && (
            <section
              style={{
                '--left-w': layoutMode === 'spec' ? '100%' : `${leftWidthPct}%`,
              }}
              className="flex h-1/2 w-full flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary lg:h-full lg:w-[var(--left-w)]"
            >
              <div className="flex items-center justify-between border-b border-border-subtle px-3">
                <div
                  role="tablist"
                  aria-label="Problem details sections"
                  className="flex items-center gap-1 overflow-x-auto flex-nowrap"
                >
                  {[
                    { id: 'description', label: 'Description', icon: FileText },
                    { id: 'editorial', label: 'Editorial', icon: Lightbulb },
                    { id: 'discussions', label: 'Discussions', icon: MessageSquare },
                    { id: 'submissions', label: 'Submissions', icon: History },
                  ].map(({ id, label, icon: Icon }) => {
                    const selected = leftTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setLeftTab(id)}
                        className={`inline-flex shrink-0 items-center gap-1.5 px-3 py-2.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-b-2 border-content-primary text-content-primary'
                            : 'text-content-secondary hover:text-content-primary'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 pl-2">
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={handleToggleBookmark}
                      aria-label={problem.bookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                      className={`rounded p-1.5 transition-colors ${
                        problem.bookmarked
                          ? 'text-accent'
                          : 'text-content-muted hover:text-content-primary'
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={problem.bookmarked ? 'currentColor' : 'none'}
                      />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    title="Copy problem link"
                    className="rounded p-1.5 text-content-muted hover:text-content-primary"
                  >
                    {linkCopied ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                {leftTab === 'description' && (
                  <div role="tabpanel" className="cf-fade-up space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <h1 className="text-xl font-bold text-content-primary">
                        {problemNumber}. {problem.title}
                      </h1>
                      <div className="flex items-center gap-3">
                        {problem.leetcodeUrl && (
                          <a
                            href={problem.leetcodeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs text-content-muted hover:text-content-primary"
                          >
                            Original on LeetCode ↗
                          </a>
                        )}
                        {problem.solved && (
                          <span className="rounded bg-success-muted px-2 py-0.5 text-xs font-semibold text-success">
                            Solved
                          </span>
                        )}
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </div>
                    </div>

                    {/* 3-Column Metric Grid */}
                    <div className="grid grid-cols-3 divide-x divide-border-subtle rounded-lg border border-border-subtle bg-surface">
                      <div className="p-3">
                        <span className="block text-xs text-content-muted">
                          Acceptance
                        </span>
                        <span className="mt-1 block font-mono text-sm font-semibold text-content-primary">
                          {problem.acceptanceRate || 0}%
                        </span>
                      </div>
                      <div className="p-3">
                        <span className="block text-xs text-content-muted">
                          Time limit
                        </span>
                        <span className="mt-1 block font-mono text-sm font-semibold text-content-primary">
                          {problem.timeLimit.toFixed(2)}s
                        </span>
                      </div>
                      <div className="p-3">
                        <span className="block text-xs text-content-muted">
                          Memory limit
                        </span>
                        <span className="mt-1 block font-mono text-sm font-semibold text-content-primary">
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
                      className="text-[15px] leading-7 text-content-primary"
                    />

                    {/* Complexity Callout Banner */}
                    {problem.expectedTimeComplexity && (
                      <div className="flex items-center gap-2.5 rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-xs text-content-secondary">
                        <Check className="h-4 w-4 shrink-0 text-content-muted" />
                        <span>
                          Target complexity:{' '}
                          <code className="font-mono font-semibold text-content-primary">
                            {problem.expectedTimeComplexity}
                          </code>{' '}
                          time
                          {problem.expectedSpaceComplexity && (
                            <>
                              {' '}
                              ·{' '}
                              <code className="font-mono font-semibold text-content-primary">
                                {problem.expectedSpaceComplexity}
                              </code>{' '}
                              space
                            </>
                          )}
                        </span>
                      </div>
                    )}

                    {/* Visual Sample State Strip */}
                    {problem.sampleTestCases?.[0] && (
                      <SampleVisualizer
                        sampleInput={problem.sampleTestCases[0].input}
                        expectedOutput={problem.sampleTestCases[0].expectedOutput}
                      />
                    )}

                    {(problem.inputFormat || problem.outputFormat) && (
                      <div className="grid gap-3 rounded-lg border border-border-subtle bg-surface p-4 text-xs">
                        {problem.inputFormat && (
                          <div>
                            <h2 className="text-[13px] font-semibold text-content-primary">
                              Input format
                            </h2>
                            <FormattedText
                              text={problem.inputFormat}
                              className="mt-1 text-content-secondary"
                            />
                          </div>
                        )}
                        {problem.outputFormat && (
                          <div className="border-t border-border-subtle pt-3">
                            <h2 className="text-[13px] font-semibold text-content-primary">
                              Output format
                            </h2>
                            <FormattedText
                              text={problem.outputFormat}
                              className="mt-1 text-content-secondary"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Sample Case Cards */}
                    <div className="space-y-3">
                      {(problem.examples || []).map((ex, idx) => (
                        <div
                          key={idx}
                          className="overflow-hidden rounded-lg border border-border-subtle bg-surface text-xs"
                        >
                          <div className="flex items-center justify-between border-b border-border-subtle px-3.5 py-2">
                            <span className="font-mono font-semibold text-content-primary">
                              Example {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyExampleInput(ex.input, idx)}
                              className="inline-flex items-center gap-1 rounded border border-border-subtle bg-surface px-2 py-0.5 text-[11px] text-content-secondary hover:text-content-primary"
                            >
                              {copiedSampleIdx === idx ? (
                                <>
                                  <Check className="h-3 w-3 text-success" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                          <div className="space-y-2 p-3.5 font-mono">
                            <div>
                              <span className="text-content-muted">Input: </span>
                              <pre className="mt-0.5 whitespace-pre-wrap text-content-primary">
                                {ex.input}
                              </pre>
                            </div>
                            <div>
                              <span className="text-content-muted">Output: </span>
                              <pre className="mt-0.5 whitespace-pre-wrap text-content-primary">
                                {ex.output}
                              </pre>
                            </div>
                          </div>
                          {ex.explanation && (
                            <div className="border-t border-border-subtle px-3.5 py-2.5 text-content-secondary">
                              <span className="font-semibold text-content-primary">
                                Explanation:{' '}
                              </span>
                              {ex.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {problem.constraints?.length > 0 && (
                      <div>
                        <h2 className="text-[13px] font-semibold text-content-primary">
                          Constraints
                        </h2>
                        <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-content-secondary">
                          {problem.constraints.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Hints: revealed one at a time, so the user still does the thinking */}
                    {problem.hints?.length > 0 && (
                      <div className="space-y-2">
                        {problem.hints.slice(0, hintsShown).map((h, i) => (
                          <div key={i} className="rounded-lg border border-border-subtle bg-surface px-3.5 py-3 text-sm">
                            <span className="mb-1 block text-xs text-content-muted">Hint {i + 1}</span>
                            <FormattedText text={h} className="text-content-secondary" />
                          </div>
                        ))}
                        {hintsShown < problem.hints.length && (
                          <button
                            type="button"
                            onClick={() => setHintsShown((n) => n + 1)}
                            className="inline-flex items-center gap-2 rounded-lg border border-border-subtle px-3.5 py-2 text-sm text-content-secondary hover:border-border-strong hover:text-content-primary"
                          >
                            <Lightbulb className="h-4 w-4" />
                            {hintsShown === 0 ? 'Stuck? Show a hint' : 'Show another hint'}
                            <span className="text-content-muted">
                              {hintsShown + 1}/{problem.hints.length}
                            </span>
                          </button>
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
                  <div role="tabpanel" className="cf-fade-up space-y-5">
                    <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                      <div>
                        <span className="text-xs text-content-muted">
                          Editorial
                        </span>
                        <h2 className="mt-0.5 text-base font-bold text-content-primary">
                          {problem.title}
                        </h2>
                      </div>
                      <DifficultyBadge difficulty={problem.difficulty} />
                    </div>

                    {(problem.expectedTimeComplexity || problem.expectedSpaceComplexity) && (
                      <div className="grid grid-cols-2 gap-3 rounded-lg border border-border-subtle bg-surface p-3 text-xs">
                        <div>
                          <span className="block text-xs text-content-muted">
                            Time
                          </span>
                          <span className="mt-0.5 block font-semibold text-content-primary">
                            {problem.expectedTimeComplexity || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-xs text-content-muted">
                            Space
                          </span>
                          <span className="mt-0.5 block font-semibold text-content-primary">
                            {problem.expectedSpaceComplexity || '—'}
                          </span>
                        </div>
                      </div>
                    )}

                    {problem.editorial ? (
                      <div className="rounded-lg border border-border-subtle bg-surface p-4">
                        <FormattedText
                          text={problem.editorial}
                          className="text-sm text-content-secondary"
                        />
                      </div>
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
                      <p className="text-xs text-content-muted">
                        No submissions for this problem yet.
                      </p>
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
                            className="flex w-full items-center justify-between rounded-lg border border-border-subtle bg-surface p-3 text-left text-xs hover:border-border-strong"
                          >
                            <div className="flex items-center gap-3">
                              <VerdictBadge verdict={sub.verdict} />
                              <span className="font-mono text-content-secondary">
                                {sub.language}
                              </span>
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
          {showLeftPane && showRightPane && (
            <div
              role="separator"
              aria-orientation="vertical"
              onMouseDown={startHorizontalResize}
              className="hidden w-1 cursor-col-resize rounded bg-transparent hover:bg-accent/70 transition-colors lg:block"
            />
          )}

          {/* Right Column: Monaco Editor + Telemetry Strip + Console + Bottom Action Bar */}
          {showRightPane && (
            <section className="flex flex-1 flex-col gap-1.5 overflow-hidden">
              <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-3 py-1.5">
                  <div className="flex items-center gap-2.5">
                    <select
                      aria-label="Select programming language"
                      value={language}
                      onChange={(e) => {
                        setLanguage(e.target.value);
                        saveLang(e.target.value);
                      }}
                      className="rounded-md border border-border-subtle bg-surface px-2.5 py-1 font-mono text-xs font-medium text-content-primary focus:border-accent focus:outline-none"
                    >
                      {LANGUAGES.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.label}
                        </option>
                      ))}
                    </select>
                    <span className="hidden font-mono text-[11px] text-content-muted sm:inline">
                      Auto-saved
                    </span>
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
                        <Check className="h-3.5 w-3.5 text-success" />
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
                    language={langObj.monacoLang}
                    theme={appTheme === 'dark' ? 'runlane-dark' : 'runlane-light'}
                    beforeMount={handleBeforeMount}
                    value={currentCode}
                    onChange={handleCodeChange}
                    onMount={(editor) => {
                      editorRef.current = editor;
                      editor.onDidChangeCursorPosition((evt) => {
                        setCursorPos({
                          line: evt.position.lineNumber,
                          col: evt.position.column,
                        });
                      });
                    }}
                    options={{
                      minimap: { enabled: false },
                      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                      fontSize: 14,
                      lineHeight: 22,
                      lineNumbers: 'on',
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      tabSize: 2,
                      wordWrap: 'on',
                      padding: { top: 14, bottom: 14 },
                      bracketPairColorization: { enabled: false },
                      guides: { bracketPairs: false, indentation: true },
                      renderLineHighlight: 'line',
                      cursorBlinking: 'smooth',
                      smoothScrolling: true,
                      overviewRulerBorder: false,
                      hideCursorInOverviewRuler: true,
                      scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
                    }}
                  />
                </div>

                {/* Live Telemetry Strip */}
                <div className="flex items-center justify-between border-t border-border-subtle bg-surface px-3 py-1 font-mono text-[11px] text-content-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    <span className="text-content-secondary">Sandbox</span>
                    <span className="hidden sm:inline">· UTF-8 · Tab Size: 2</span>
                  </span>
                  <span>
                    Ln {cursorPos.line}, Col {cursorPos.col} · Autosaved
                  </span>
                </div>
              </div>

              {/* Vertical Resize Handle */}
              <div
                role="separator"
                aria-orientation="horizontal"
                onMouseDown={startConsoleResize}
                className="h-1 cursor-row-resize rounded bg-transparent hover:bg-accent/70 transition-colors"
              />

              {/* Bottom Console Card */}
              <div
                style={{ height: `${consoleHeightPx}px` }}
                className="flex flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-secondary"
              >
                <div className="flex items-center justify-between border-b border-border-subtle px-3 py-1.5">
                  <div role="tablist" className="flex items-center gap-4">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={consoleTab === 'testcase'}
                      onClick={() => setConsoleTab('testcase')}
                      className={`inline-flex items-center gap-1.5 py-1 text-xs font-medium ${
                        consoleTab === 'testcase'
                          ? 'border-b-2 border-content-primary text-content-primary'
                          : 'text-content-secondary'
                      }`}
                    >
                      <Terminal className="h-3.5 w-3.5" />
                      Test cases
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={consoleTab === 'result'}
                      onClick={() => setConsoleTab('result')}
                      className={`inline-flex items-center gap-1.5 py-1 text-xs font-medium ${
                        consoleTab === 'result'
                          ? 'border-b-2 border-content-primary text-content-primary'
                          : 'text-content-secondary'
                      }`}
                    >
                      Result
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={consoleTab === 'trace'}
                      onClick={() => setConsoleTab('trace')}
                      className={`hidden items-center gap-1.5 py-1 text-xs font-medium sm:inline-flex ${
                        consoleTab === 'trace'
                          ? 'border-b-2 border-content-primary text-content-primary'
                          : 'text-content-secondary'
                      }`}
                    >
                      <Activity className="h-3.5 w-3.5" />
                      Complexity
                    </button>
                  </div>

                  {lastRuntime !== null && (
                    <span className="font-mono text-xs text-content-muted">
                      {lastRuntime} ms
                    </span>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto p-3 text-xs">
                  {consoleTab === 'testcase' && (
                    <div className="space-y-3">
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
                                ? 'border-border-strong bg-surface-elevated text-content-primary'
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
                              ? 'border-border-strong bg-surface-elevated text-content-primary'
                              : 'border-border-subtle bg-surface text-content-secondary'
                          }`}
                        >
                          + Custom input
                        </button>
                      </div>

                      {inputMode === 'custom' ? (
                        <div>
                          <label
                            htmlFor="custom-stdin"
                            className="mb-1 block font-mono text-[11px] text-content-muted"
                          >
                            {problem.signature
                              ? `Custom input: one JSON value per line (${problem.signature.kind === 'design' ? 'operations, arguments' : problem.signature.params.map((p) => p.name).join(', ')})`
                              : 'Custom input'}
                          </label>
                          <textarea
                            id="custom-stdin"
                            rows={Math.max(3, (problem.signature?.params?.length || 2) + 1)}
                            value={customInput}
                            onChange={(e) => setCustomInput(e.target.value)}
                            placeholder={
                              problem.signature
                                ? `One line per parameter, e.g.\n${(problem.sampleTestCases?.[0]?.input || '').split('\n').slice(0, 3).join('\n')}`
                                : 'Enter custom test input...'
                            }
                            className="cf-input font-mono text-xs"
                          />
                        </div>
                      ) : (
                        problem.sampleTestCases?.[activeSampleIdx] && (
                          <div className="grid gap-2 sm:grid-cols-2">
                            <div className="rounded-lg border border-border-subtle bg-surface p-2.5">
                              <span className="text-xs text-content-muted">
                                Input
                              </span>
                              <div className="mt-1">
                                <ArgsView
                                  signature={problem.signature}
                                  input={problem.sampleTestCases[activeSampleIdx].input}
                                />
                              </div>
                            </div>
                            <div className="rounded-lg border border-border-subtle bg-surface p-2.5">
                              <span className="text-xs text-content-muted">
                                Expected output
                              </span>
                              <pre className="mt-1 whitespace-pre-wrap text-content-primary">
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
                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-500 dark:text-red-400">
                          {execError}
                        </div>
                      )}

                      {running && (
                        <div className="flex items-center gap-2 text-content-secondary">
                          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-border-strong border-t-accent" />
                          <span>Running the examples in the sandbox…</span>
                        </div>
                      )}

                      {submitting && <SubmissionResult phase="judging" progress={submitProgress} />}

                      {runResult && !running && (
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <VerdictBadge verdict={runResult.verdict} />
                            <span className="font-mono text-content-secondary">
                              {runResult.passedTestCases} / {runResult.totalTestCases} sample cases
                              passed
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
                              <div className="grid gap-3 font-sans sm:grid-cols-2">
                                <div>
                                  <span className="text-xs text-content-muted">Input</span>
                                  <div className="mt-1">
                                    <ArgsView signature={problem.signature} input={r.input} />
                                  </div>
                                </div>
                                <div className="grid content-start gap-2">
                                  <div>
                                    <span className="text-xs text-content-muted">Output</span>
                                    <pre
                                      className={`mt-0.5 overflow-x-auto whitespace-pre-wrap break-all rounded-md px-2.5 py-1.5 font-mono text-[13px] ${
                                        r.passed || r.expectedOutput === null
                                          ? 'bg-surface-elevated text-content-primary'
                                          : 'bg-red-500/10 text-red-600 dark:text-red-300'
                                      }`}
                                    >
                                      {r.actualOutput ?? '(no output)'}
                                    </pre>
                                  </div>
                                  {r.expectedOutput !== null && (
                                    <div>
                                      <span className="text-xs text-content-muted">Expected</span>
                                      <pre className="mt-0.5 overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-surface-elevated px-2.5 py-1.5 font-mono text-[13px] text-content-primary">
                                        {r.expectedOutput}
                                      </pre>
                                    </div>
                                  )}
                                  {r.stdout && (
                                    <div>
                                      <span className="text-xs text-content-muted">Stdout (your prints)</span>
                                      <pre className="mt-0.5 max-h-32 overflow-auto whitespace-pre-wrap rounded-md bg-surface-elevated px-2.5 py-1.5 font-mono text-[13px] text-content-secondary">
                                        {r.stdout}
                                      </pre>
                                    </div>
                                  )}
                                  {(r.compileOutput || r.stderr) && (
                                    <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-red-500/10 px-2.5 py-1.5 font-mono text-[12.5px] text-red-600 dark:text-red-300">
                                      {r.compileOutput || r.stderr}
                                    </pre>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {!submitting && submitResult && !['Pending', 'Running'].includes(submitResult.verdict) && (
                        <SubmissionResult
                          phase="done"
                          submission={submitResult}
                          progress={submitProgress}
                          firstSolvePoints={firstSolvePoints}
                          returnTo={returnTo}
                        />
                      )}

                      {!running && !submitting && !runResult && !submitResult && !execError && (
                        <p className="text-content-muted">
                          Press <strong>Run</strong> to try the examples, or <strong>Submit</strong> to check hidden tests.
                        </p>
                      )}
                    </div>
                  )}

                  {consoleTab === 'trace' && (
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-lg border border-border-subtle bg-surface p-3">
                        <span className="text-xs text-content-muted">
                          Expected time
                        </span>
                        <p className="mt-1 text-sm font-semibold text-content-primary">
                          {problem.expectedTimeComplexity || '—'}
                        </p>
                      </div>
                      <div className="rounded-lg border border-border-subtle bg-surface p-3">
                        <span className="text-xs text-content-muted">
                          Expected space
                        </span>
                        <p className="mt-1 text-sm font-semibold text-content-primary">
                          {problem.expectedSpaceComplexity || '—'}
                        </p>
                      </div>
                      <div className="rounded-lg border border-border-subtle bg-surface p-3">
                        <span className="text-xs text-content-muted">
                          Last runtime
                        </span>
                        <p className="mt-1 text-sm font-semibold text-content-primary">
                          {lastRuntime !== null ? `${lastRuntime} ms` : 'Run code to measure'}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Dedicated Bottom Action Bar */}
                <div className="flex items-center justify-between border-t border-border-subtle bg-surface px-3 py-2">
                  <div className="hidden items-center gap-3 text-[11px] text-content-muted sm:flex">
                    <span>
                      Shortcuts:{' '}
                      <kbd>
                        Ctrl+&apos;
                      </kbd>{' '}
                      Console
                    </span>
                    <span>
                      <kbd>
                        Ctrl+Enter
                      </kbd>{' '}
                      Run
                    </span>
                    <span>
                      <kbd>
                        Ctrl+Shift+Enter
                      </kbd>{' '}
                      Submit
                    </span>
                  </div>

                  <div className="ml-auto flex items-center gap-2">
                    {!isAuthenticated ? (
                      <Link to="/login" className="cf-btn-primary px-4 py-1.5 text-xs">
                        Sign in to Run / Submit
                      </Link>
                    ) : (
                      <>
                        <button
                          type="button"
                          disabled={running || submitting}
                          onClick={handleRun}
                          className="cf-btn-secondary px-3.5 py-1.5 text-xs"
                        >
                          <Play className="h-3.5 w-3.5" />
                          {running ? 'Running…' : 'Run'}
                        </button>
                        <button
                          type="button"
                          disabled={running || submitting}
                          onClick={handleSubmit}
                          className="cf-btn-primary px-4 py-1.5 text-xs"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {submitting ? 'Judging…' : 'Submit'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Problem Switcher Slide-over Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Problem switcher"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-50 flex bg-black/65 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="cf-panel-pop flex h-full w-80 flex-col border-r border-border-subtle bg-surface-secondary shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
              <span className="text-sm font-semibold text-content-primary">
                Problems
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
                      ? 'bg-surface-elevated text-content-primary font-semibold'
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

      <QuickSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
