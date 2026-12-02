import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronLeft, Lock } from 'lucide-react';
import DryRun, { Question } from './DryRun';
import { CodeView, ViewStack } from './Visuals';
import { PenNote } from '../brand/Notebook';
import FormattedText from '../common/FormattedText';
import { LESSON_LANGS, LangContext, pick, pickNotes, readLang, saveLang, useLang } from '../../lessons/lang';

/*
 * A lesson is a list of small steps, one on screen at a time:
 *   story     real-life example with a picture (no code yet)
 *   explain   the idea in code, with an optional picture
 *   dryrun    interactive step-by-step run (see DryRun)
 *   quiz      a quick multiple-choice check
 *   practice  a real problem from the set, opened in the editor
 * Progress is remembered per lesson in this browser.
 */

const KIND_LABEL = { story: 'Real-life example', explain: 'The idea', syntax: 'Syntax', mistake: 'Common mistake', dryrun: 'Dry run', quiz: 'Quick check', practice: 'Practice', practiceList: 'Practice', checkpoint: 'Checkpoint' };

function readSaved(key) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function CheckpointBody({ checkpoint, returnTo }) {
  const { problem, passed } = checkpoint;
  return (
    <div className="grid max-w-3xl grid-cols-1 gap-5">
      <p className="text-[17px] leading-8">
        Time to prove it. Solve this problem <b>on your own</b>, with no dry run this time. When it is
        Accepted, the next concept unlocks.
      </p>
      <div
        className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6 ${
          passed ? 'border-success/40 bg-success-muted' : 'border-accent/40 bg-surface-secondary'
        }`}
      >
        <div>
          <p className="text-sm text-content-muted">{passed ? 'Checkpoint passed' : 'Checkpoint question'}</p>
          <p className="mt-1 flex items-center gap-2 text-xl font-semibold tracking-tight">
            {passed && <CheckCircle2 className="rl-pop h-6 w-6 text-success" />}
            {problem.title}
          </p>
        </div>
        <Link to={`/problems/${problem.slug}?returnTo=${encodeURIComponent(returnTo)}`} className="cf-btn-primary h-11 px-5">
          {passed ? 'Open again' : 'Solve it'} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      {passed ? (
        <PenNote rotate={-2}>nice! next concept unlocked</PenNote>
      ) : (
        <p className="text-sm text-content-muted">Stuck? Go back through the dry runs; everything you need is in this lesson.</p>
      )}
    </div>
  );
}

function StepBody({ step, solved, solvedSet, returnTo, onQuizDone }) {
  const lang = useLang();
  const label = LESSON_LANGS.find((l) => l.id === lang)?.label;
  if (step.type === 'syntax') {
    const lines = pick(step.code, lang);
    const notes = pickNotes(step.notes, lang) || {};
    const noteRows = Object.entries(notes).sort((a, b) => a[0] - b[0]);
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-3">
          {step.body && <FormattedText text={step.body} className="text-[17px] leading-8" />}
          <p className="text-xs text-content-muted">Written in {label}. Switch language at the top of the lesson.</p>
          <CodeView lines={lines} />
        </div>
        {noteRows.length > 0 && (
          <ol className="grid min-w-0 gap-2 rounded-2xl border border-border-subtle bg-surface-secondary p-5">
            {noteRows.map(([line, text]) => (
              <li key={line} className="grid grid-cols-[3.2rem_minmax(0,1fr)] gap-2 text-[15px] leading-6">
                <span className="font-mono text-xs leading-6 text-content-muted">line {Number(line) + 1}</span>
                <FormattedText text={text} />
              </li>
            ))}
          </ol>
        )}
      </div>
    );
  }
  if (step.type === 'practiceList') {
    return (
      <div className="grid max-w-4xl gap-4">
        {step.body && <FormattedText text={step.body} className="text-[17px] leading-8" />}
        <div className="overflow-hidden rounded-2xl border border-border-subtle">
          {step.items.map((item) => {
            const done = solvedSet.has(item.slug);
            return (
              <div key={item.slug} className="grid gap-3 border-b border-border-subtle px-5 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold">
                    {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />}
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-sm text-content-muted">Uses: {item.uses}</p>
                </div>
                <Link to={`/problems/${item.slug}${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ''}`} className={done ? 'cf-btn-secondary h-10' : 'cf-btn-primary h-10'}>
                  {done ? 'Open again' : 'Solve it'} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  if (step.type === 'story' || step.type === 'explain' || step.type === 'mistake') {
    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-4">
          {step.body.map((p) => (
            <FormattedText key={p} text={p} className="text-[17px] leading-8 text-content-primary" />
          ))}
          {step.note && <PenNote rotate={-2}>{step.note}</PenNote>}
        </div>
        <div className={`grid min-w-0 grid-cols-1 gap-4 rounded-2xl border p-5 ${step.type === 'mistake' ? 'border-red-500/30 bg-red-500/5' : 'border-border-subtle bg-surface-secondary'}`}>
          {step.wrong && (
            <div>
              <p className="mb-1.5 text-sm font-medium text-red-600 dark:text-red-400">✗ Wrong</p>
              <CodeView lines={pick(step.wrong, lang)} />
            </div>
          )}
          {step.right && (
            <div>
              <p className="mb-1.5 text-sm font-medium text-success">✓ Right</p>
              <CodeView lines={pick(step.right, lang)} />
            </div>
          )}
          {step.code && <CodeView lines={pick(step.code, lang)} />}
          {step.views && <ViewStack views={step.views} />}
          {step.caption && <p className="text-sm text-content-muted">{step.caption}</p>}
        </div>
      </div>
    );
  }
  if (step.type === 'dryrun') {
    return (
      <div className="grid grid-cols-1 gap-5">
        {step.intro && <FormattedText text={step.intro} className="max-w-3xl text-[17px] leading-8" />}
        {lang !== 'python' && (
          <p className="text-xs text-content-muted">The dry run uses simple Python-style steps so you can focus on the idea; the {label} syntax is in the Syntax boxes.</p>
        )}
        <DryRun code={step.code} simulate={step.simulate} input={step.input} inputLabel={step.inputLabel} parseInput={step.parseInput} formatInput={step.formatInput} />
      </div>
    );
  }
  if (step.type === 'quiz') {
    return (
      <div className="grid max-w-3xl grid-cols-1 gap-4">
        {step.intro && <FormattedText text={step.intro} className="text-[17px] leading-8" />}
        {step.code && <CodeView lines={pick(step.code, lang)} />}
        {step.views && (
          <div className="rounded-2xl border border-border-subtle bg-surface-secondary p-5">
            <ViewStack views={step.views} />
          </div>
        )}
        <Question ask={step.ask} onCorrect={onQuizDone} />
      </div>
    );
  }
  if (step.type === 'practice') {
    return (
      <div className="grid max-w-3xl grid-cols-1 gap-5">
        <FormattedText text={step.body} className="text-[17px] leading-8" />
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface-secondary p-6">
          <div>
            <p className="text-sm text-content-muted">Solve it in the editor</p>
            <p className="mt-1 flex items-center gap-2 text-xl font-semibold tracking-tight">
              {solved && <CheckCircle2 className="h-5 w-5 text-success" />}
              {step.title}
            </p>
          </div>
          <Link to={`/problems/${step.slug}`} className="cf-btn-primary h-11 px-5">
            {solved ? 'Open again' : 'Solve it'} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {step.tip && <p className="text-sm text-content-muted">Tip: {step.tip}</p>}
      </div>
    );
  }
  return null;
}

/** Lessons are written as pages of blocks; older single-step lessons become one block per page. */
function toPages(lesson) {
  if (lesson.pages) return lesson.pages;
  return lesson.steps.map((st) => ({ title: st.title, blocks: [st] }));
}

export default function LessonPlayer({
  lesson,
  storageKey,
  initialStep,
  onStepChange,
  solvedSlugs,
  nextHref,
  nextLabel,
  checkpoint,
  returnTo,
}) {
  // Every lesson ends with the concept's checkpoint question, which gates the next concept.
  const pages = [
    ...toPages(lesson),
    ...(checkpoint ? [{ title: `Checkpoint: ${checkpoint.problem.title}`, checkpoint: true, blocks: [] }] : []),
  ];
  const [at, setAt] = useState(() => {
    const start = initialStep !== undefined && initialStep !== null ? initialStep : readSaved(storageKey);
    return Math.max(0, Math.min(start, pages.length - 1));
  });
  const lastSyncedRef = useRef(initialStep !== undefined && initialStep !== null ? initialStep : null);
  const onStepChangeRef = useRef(onStepChange);
  onStepChangeRef.current = onStepChange;
  const [quizOk, setQuizOk] = useState({});
  const [lang, setLang] = useState(readLang);
  const page = pages[at];
  const isLast = at === pages.length - 1;
  const finishLocked = Boolean(checkpoint) && !checkpoint.passed;
  // Continue unlocks once every quick-check question on this page is answered.
  const pendingQuiz = page.blocks.some((b, k) => b.type === 'quiz' && !quizOk[`${at}-${k}`]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(at));
    } catch {
      // progress is a convenience
    }
    if (onStepChangeRef.current && lastSyncedRef.current !== at) {
      lastSyncedRef.current = at;
      onStepChangeRef.current(at);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [at, storageKey]);

  return (
    <LangContext.Provider value={lang}>
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Language for code in this lesson">
        <span className="mr-1 text-sm text-content-muted">Code in</span>
        {LESSON_LANGS.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={lang === l.id}
            onClick={() => {
              setLang(l.id);
              saveLang(l.id);
            }}
            className={`h-8 rounded-full border px-3.5 text-sm transition-colors ${lang === l.id ? 'border-accent bg-accent-muted font-medium text-content-primary' : 'border-border-subtle text-content-secondary hover:border-border-strong'}`}
          >
            {l.label}
          </button>
        ))}
      </div>
      {/* progress: one segment per page, labelled */}
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${pages.length}, minmax(0, 1fr))` }}>
        {pages.map((pg, k) => (
          <button key={k} type="button" onClick={() => setAt(k)} title={pg.title} className="group grid gap-1.5 text-left">
            <span className={`h-1.5 rounded-full transition-colors ${k < at ? 'bg-success' : k === at ? 'bg-accent' : 'bg-surface-elevated group-hover:bg-border-strong'}`} />
            <span className={`hidden truncate text-xs lg:block ${k === at ? 'text-content-primary' : 'text-content-muted'}`}>{pg.title}</span>
          </button>
        ))}
      </div>

      <div key={at} className="cf-fade-up mt-8">
        <p className="text-sm text-content-muted">Part {at + 1} of {pages.length}</p>
        <h2 className="mt-2 text-[clamp(28px,3.6vw,40px)] font-semibold leading-tight tracking-tight">{page.title}</h2>

        {page.checkpoint ? (
          <div className="mt-8">
            <CheckpointBody checkpoint={checkpoint} returnTo={returnTo} />
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-12">
            {page.blocks.map((block, k) => (
              <section key={k} className={`min-w-0 ${k > 0 ? "border-t border-border-subtle pt-10" : ""}`}>
                <p className="text-sm font-medium text-accent">{KIND_LABEL[block.type]}</p>
                <h3 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">{block.title}</h3>
                <div className="mt-5">
                  <StepBody step={block} solved={solvedSlugs.has(block.slug)} solvedSet={solvedSlugs} returnTo={returnTo} onQuizDone={() => setQuizOk((q) => ({ ...q, [`${at}-${k}`]: true }))} />
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <div className="mt-12 flex items-center justify-between gap-3 border-t border-border-subtle pt-6">
        <button type="button" onClick={() => setAt((n) => Math.max(0, n - 1))} disabled={at === 0} className="cf-btn-secondary disabled:opacity-40">
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        {!isLast && pendingQuiz && <span className="hidden text-sm text-content-muted sm:inline">Answer the quick check on this page to continue</span>}
        {isLast ? (
          finishLocked ? (
            <span className="inline-flex items-center gap-2 rounded-lg border border-border-subtle px-4 py-2 text-sm text-content-muted">
              <Lock className="h-4 w-4" /> Solve the checkpoint to unlock the next concept
            </span>
          ) : nextHref ? (
            <Link to={nextHref} className="cf-btn-primary">
              {nextLabel} <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="text-sm text-success">Lesson complete!</span>
          )
        ) : (
          <button type="button" onClick={() => setAt((n) => n + 1)} disabled={pendingQuiz} className="cf-btn-primary disabled:opacity-40">
            Next: {pages[at + 1].title} <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
    </LangContext.Provider>
  );
}
