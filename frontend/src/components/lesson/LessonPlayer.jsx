import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronLeft } from 'lucide-react';
import DryRun, { Question } from './DryRun';
import { CodeView, ViewStack } from './Visuals';
import { PenNote } from '../brand/Notebook';
import FormattedText from '../common/FormattedText';

/*
 * A lesson is a list of small steps, one on screen at a time:
 *   story     real-life example with a picture (no code yet)
 *   explain   the idea in code, with an optional picture
 *   dryrun    interactive step-by-step run (see DryRun)
 *   quiz      a quick multiple-choice check
 *   practice  a real problem from the set, opened in the editor
 * Progress is remembered per lesson in this browser.
 */

const KIND_LABEL = { story: 'Real-life example', explain: 'The idea', dryrun: 'Dry run', quiz: 'Quick check', practice: 'Practice' };

function readSaved(key) {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function StepBody({ step, solved, onQuizDone }) {
  if (step.type === 'story' || step.type === 'explain') {
    return (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
        <div className="grid gap-4">
          {step.body.map((p) => (
            <FormattedText key={p} text={p} className="text-[17px] leading-8 text-content-primary" />
          ))}
          {step.note && <PenNote rotate={-2}>{step.note}</PenNote>}
        </div>
        <div className="grid gap-4 rounded-2xl border border-border-subtle bg-surface-secondary p-5">
          {step.code && <CodeView lines={step.code} />}
          {step.views && <ViewStack views={step.views} />}
          {step.caption && <p className="text-sm text-content-muted">{step.caption}</p>}
        </div>
      </div>
    );
  }
  if (step.type === 'dryrun') {
    return (
      <div className="grid gap-5">
        {step.intro && <FormattedText text={step.intro} className="max-w-3xl text-[17px] leading-8" />}
        <DryRun code={step.code} simulate={step.simulate} input={step.input} inputLabel={step.inputLabel} parseInput={step.parseInput} formatInput={step.formatInput} />
      </div>
    );
  }
  if (step.type === 'quiz') {
    return (
      <div className="grid max-w-3xl gap-4">
        {step.intro && <FormattedText text={step.intro} className="text-[17px] leading-8" />}
        {step.code && <CodeView lines={step.code} />}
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
      <div className="grid max-w-3xl gap-5">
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

export default function LessonPlayer({ lesson, storageKey, solvedSlugs, nextHref, nextLabel }) {
  const [at, setAt] = useState(() => Math.min(readSaved(storageKey), lesson.steps.length - 1));
  const [quizOk, setQuizOk] = useState({});
  const step = lesson.steps[at];
  const isLast = at === lesson.steps.length - 1;
  const locked = step.type === 'quiz' && !quizOk[at];

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(at));
    } catch {
      // progress is a convenience
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [at, storageKey]);

  return (
    <div>
      {/* progress */}
      <div className="flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={lesson.steps.length} aria-valuenow={at + 1}>
        {lesson.steps.map((s, k) => (
          <button
            key={k}
            type="button"
            title={s.title}
            onClick={() => setAt(k)}
            className={`h-1.5 flex-1 rounded-full transition-colors ${k < at ? 'bg-success' : k === at ? 'bg-accent' : 'bg-surface-elevated hover:bg-border-strong'}`}
          />
        ))}
      </div>

      <div key={at} className="cf-fade-up mt-8">
        <p className="text-sm text-content-muted">
          Step {at + 1} of {lesson.steps.length} · <span className="text-accent">{KIND_LABEL[step.type]}</span>
        </p>
        <h2 className="mt-2 text-[clamp(26px,3.4vw,36px)] font-semibold leading-tight tracking-tight">{step.title}</h2>
        <div className="mt-6">
          <StepBody step={step} solved={solvedSlugs.has(step.slug)} onQuizDone={() => setQuizOk((q) => ({ ...q, [at]: true }))} />
        </div>
      </div>

      <div className="mt-10 flex items-center justify-between gap-3 border-t border-border-subtle pt-6">
        <button type="button" onClick={() => setAt((n) => Math.max(0, n - 1))} disabled={at === 0} className="cf-btn-secondary disabled:opacity-40">
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
        {locked && <span className="hidden text-sm text-content-muted sm:inline">Answer the question to continue</span>}
        {isLast ? (
          nextHref ? (
            <Link to={nextHref} className="cf-btn-primary">
              {nextLabel} <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="text-sm text-success">Lesson complete!</span>
          )
        ) : (
          <button type="button" onClick={() => setAt((n) => n + 1)} disabled={locked} className="cf-btn-primary disabled:opacity-40">
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
