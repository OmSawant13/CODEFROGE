import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquareText, Pause, Play, Sparkles } from 'lucide-react';
import { PenArrow, PenNote } from './Notebook';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

const TRACKS = [
  {
    id: '3-lpa',
    label: '3 LPA',
    days: 'Days 1–24',
    concepts: '10 concepts',
    tag: 'Foundation + Core Patterns',
    algo: 'Two Pointers · target = 10',
    values: [1, 2, 4, 6, 8, 11],
    frames: [
      {
        active: [0, 5],
        dim: [],
        hit: [],
        ptrs: { 0: 'l', 5: 'r' },
        en: '1 + 11 = 12 > 10. Sorted order means moving l right only makes it larger, so step r left.',
        hi: '1 + 11 = 12, target se bada hai — r ko piche la bhai.',
        roast: 'Nested loop lagaya hota toh O(n²) me TLE pakka tha.',
      },
      {
        active: [0, 4],
        dim: [5],
        hit: [],
        ptrs: { 0: 'l', 4: 'r' },
        en: '1 + 8 = 9 < 10. Sum is too small now — advance l one step right.',
        hi: 'Ab sum 9 chota pad gaya — l ko ek kadam aage badha.',
        roast: null,
      },
      {
        active: [1, 4],
        dim: [0, 5],
        hit: [1, 4],
        ptrs: { 1: 'l', 4: 'r' },
        en: '2 + 8 = 10 matches target! Pair found in one single O(n) pass.',
        hi: '2 + 8 = 10 mil gaya! Ek hi pass me khatam, extra memory zero.',
        roast: null,
      },
    ],
  },
  {
    id: '6-lpa',
    label: '6 LPA',
    days: 'Days 25–36',
    concepts: '3 concepts',
    tag: 'Binary Search · Heaps · Backtracking',
    algo: 'Binary Search · target = 16',
    values: [2, 5, 8, 12, 16, 23, 38],
    frames: [
      {
        active: [3],
        dim: [],
        hit: [],
        ptrs: { 0: 'l', 3: 'mid', 6: 'r' },
        en: 'mid = 12 < 16. Everything to the left of mid is <= 12, so discard the entire left half.',
        hi: 'mid = 12 chota hai — poora left half waste, seedha l = mid + 1 pe kood.',
        roast: 'l = mid likh deta toh 2-size window pe infinite loop lagta.',
      },
      {
        active: [5],
        dim: [0, 1, 2, 3],
        hit: [],
        ptrs: { 4: 'l', 5: 'mid', 6: 'r' },
        en: 'mid = 23 > 16. Target must lie to the left of index 5 -> shrink r = mid - 1.',
        hi: '23 aage nikal gaya — right ko cut kar, r = mid - 1.',
        roast: null,
      },
      {
        active: [4],
        dim: [0, 1, 2, 3, 5, 6],
        hit: [4],
        ptrs: { 4: 'ans' },
        en: 'mid = 16 locked in 3 comparisons — O(log n) worst-case guaranteed.',
        hi: 'Bas 3 step me 16 lock! Linear search karta toh interview nikal jata haath se.',
        roast: null,
      },
    ],
  },
  {
    id: '12-lpa',
    label: '12 LPA',
    days: 'Days 37–47',
    concepts: '2 concepts',
    tag: 'Trees & BSTs · Graphs',
    algo: 'Graph BFS · wave from node 0',
    values: ['0', '1', '2', '3', '4'],
    frames: [
      {
        active: [0],
        dim: [],
        hit: [],
        ptrs: { 0: 'src' },
        en: 'Enqueue start node 0 and mark seen immediately BEFORE popping neighbors.',
        hi: 'Node 0 queue me daal aur push karte hi seen mark kar.',
        roast: 'Pop pe seen mark kiya toh grid me duplicate flood se TLE aayega.',
      },
      {
        active: [1, 2],
        dim: [],
        hit: [0],
        ptrs: { 1: 'w1', 2: 'w1' },
        en: 'Wave 1 expands all 1-hop neighbors (1, 2) together in FIFO order.',
        hi: 'Pehli wave me 1 aur 2 saath mile — level-by-level chal raha hai.',
        roast: null,
      },
      {
        active: [3, 4],
        dim: [],
        hit: [0, 1, 2, 3, 4],
        ptrs: { 3: 'done', 4: 'done' },
        en: 'Wave 2 settles nodes 3 and 4 — shortest unweighted path locked.',
        hi: 'Wave 2 pe 3 aur 4 touch! Unweighted shortest path bina Dijkstra ke done.',
        roast: null,
      },
    ],
  },
  {
    id: '25-lpa',
    label: '25+ LPA',
    days: 'Days 48–58',
    concepts: '3 concepts',
    tag: 'DP · Bitwise · Mock Rounds',
    algo: '1D DP · Climbing Stairs',
    values: [1, 1, 2, 3, 5, 8],
    frames: [
      {
        active: [0, 1],
        dim: [2, 3, 4, 5],
        hit: [0, 1],
        ptrs: { 0: 'dp0', 1: 'dp1' },
        en: 'Set base cases: 1 way to stand at step 0, 1 way to climb to step 1.',
        hi: 'Ground aur step 1 ke base cases fix: 1 aur 1 tareeke.',
        roast: null,
      },
      {
        active: [2, 3],
        dim: [4, 5],
        hit: [0, 1, 2, 3],
        ptrs: { 3: 'i' },
        en: 'Transition dp[3] = dp[2] + dp[1] = 2 + 1 = 3. Reuse saved subproblems once.',
        hi: 'dp[3] pichle do se bana (2 + 1 = 3) — purana yaad rakh, dubara mehnat mat kar.',
        roast: 'Bina memo ke plain recursion me same subtree 2^n baar chalta.',
      },
      {
        active: [4, 5],
        dim: [],
        hit: [0, 1, 2, 3, 4, 5],
        ptrs: { 5: 'ans' },
        en: 'dp[5] = 5 + 3 = 8 total ways — linear O(n) time, O(1) rolling space.',
        hi: 'dp[5] = 8 ready! Ab same state-transition pattern Knapsack aur Stocks pe chipka de.',
        roast: null,
      },
    ],
  },
];

/**
 * Animated placement comeback showcase pairing live dry runs with side-by-side
 * English and Hinglish explanations across the 3 LPA -> 25+ LPA sprint ladder.
 */
export default function SprintShowcase() {
  const [trackIdx, setTrackIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [paused, setPaused] = useState(() => prefersReducedMotion());

  useEffect(() => {
    if (paused) return undefined;
    const id = setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 < 3) return prev + 1;
        setTrackIdx((t) => (t + 1) % TRACKS.length);
        return 0;
      });
    }, 2400);
    return () => clearInterval(id);
  }, [paused]);

  const track = TRACKS[trackIdx];
  const frame = track.frames[stepIdx];

  const selectTrack = (idx) => {
    setTrackIdx(idx);
    setStepIdx(0);
  };

  return (
    <section className="rl-scroll-reveal border-b border-border-subtle bg-surface-secondary/50">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24">
        {/* Section Manifesto Header */}
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3 py-1 text-xs font-medium text-content-secondary">
              <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Interactive 58-day roadmap · Multi-tone lessons coming soon
            </span>
            <h2 className="mt-4 text-[clamp(30px,4.2vw,50px)] font-semibold leading-[1.06] tracking-tightest">
              Make your comeback —
              <br />
              <span className="text-content-muted">just like your ex did with a new bf.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-content-secondary sm:text-lg">
              One ladder from <span className="rl-highlight text-content-primary">3 LPA to 25+ LPA</span>.
              Watch the dry run step by step on the left, read it in crisp English or unfiltered Hinglish
              side by side on the right.
            </p>
          </div>

          {/* Hand-drawn animated "Practice makes ~~man~~ work perfect" quote */}
          <div className="rounded-2xl border border-border-subtle bg-surface px-5 py-4">
            <PenNote className="rl-float-slow" rotate={-1.5}>
              practice makes{' '}
              <span className="relative mx-1 inline-block text-content-muted/70">
                man
                <svg
                  viewBox="0 0 54 18"
                  className="pointer-events-none absolute -left-1 top-1/2 h-4 w-[115%] -translate-y-1/2"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 12 Q 26 5, 51 8"
                    stroke="var(--pen)"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    className="rl-draw"
                    style={{ '--len': '60' }}
                  />
                </svg>
                <span
                  className="absolute -top-4 left-0 text-base text-pen sm:text-lg"
                  style={{ transform: 'rotate(-7deg)' }}
                >
                  work
                </span>
              </span>{' '}
              perfect
            </PenNote>
          </div>
        </div>

        {/* 4-tier Package Selector */}
        <div className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4" role="tablist" aria-label="Target placement packages">
          {TRACKS.map((t, idx) => {
            const selected = idx === trackIdx;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectTrack(idx)}
                className={`cf-card-hover flex flex-col justify-between rounded-2xl border p-4 text-left transition-colors ${
                  selected
                    ? 'border-border-strong bg-surface shadow-md ring-1 ring-accent/40'
                    : 'border-border-subtle bg-surface/50 hover:bg-surface'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-mono text-xl font-semibold ${selected ? 'text-accent' : 'text-content-primary'}`}>
                    {t.label}
                  </span>
                  <span className="font-mono text-[11px] text-content-muted">{t.days}</span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-content-primary">{t.tag}</p>
                <p className="mt-0.5 text-xs text-content-muted">{t.concepts}</p>
              </button>
            );
          })}
        </div>

        {/* Main Split Showcase: Animated Dry Run (Left) + Side-by-Side English & Hinglish (Right) */}
        <div className="relative mt-5 overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-xl shadow-black/10">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-md bg-accent-muted px-2.5 py-0.5 font-mono text-xs font-semibold text-accent">
                {track.label}
              </span>
              <span className="font-mono text-sm font-semibold text-content-primary">{track.algo}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-content-muted sm:inline">step {stepIdx + 1} / 3</span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle px-2.5 text-xs font-medium text-content-secondary hover:border-border-strong hover:text-content-primary"
              >
                {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                {paused ? 'Play' : 'Pause'}
              </button>
              <Link
                to={`/sprint/${track.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:text-accent-hover sm:text-sm"
              >
                Open {track.label} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Smooth compositor progress bar when playing */}
          {!paused && (
            <div className="h-0.5 w-full bg-surface-elevated overflow-hidden" aria-hidden="true">
              <div key={`${track.id}-${stepIdx}`} className="rl-timer-fill h-full bg-accent" />
            </div>
          )}

          {/* Split Body: Left = Visual Animation, Right = Live English + Hinglish */}
          <div className="grid grid-cols-1 divide-y divide-border-subtle lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:divide-x lg:divide-y-0">
            {/* Left: Animated Algorithm Stage */}
            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div key={`${track.id}-${stepIdx}-viz`} className="cf-panel-pop my-auto py-4">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
                  {track.values.map((val, i) => {
                    const isHit = frame.hit.includes(i);
                    const isActive = frame.active.includes(i);
                    const isDim = frame.dim.includes(i);
                    const ptr = frame.ptrs[i];
                    return (
                      <div key={i} className="flex flex-col items-center gap-1.5">
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-xl border font-mono text-sm font-semibold transition-all duration-300 sm:h-14 sm:w-14 sm:text-base ${
                            isHit
                              ? 'scale-105 border-success bg-success-muted text-success ring-2 ring-success/30'
                              : isActive
                                ? '-translate-y-1.5 scale-105 border-accent bg-accent-muted text-content-primary ring-2 ring-accent/35'
                                : isDim
                                  ? 'scale-95 border-border-subtle text-content-muted opacity-35'
                                  : 'border-border-strong bg-surface-secondary text-content-primary'
                          }`}
                        >
                          {val}
                        </span>
                        <span className="h-4 font-mono text-[11px] font-semibold text-accent">
                          {ptr ? `↑ ${ptr}` : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step dots + manual scrubbing */}
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-border-subtle pt-4">
                <div className="flex items-center gap-2">
                  {[0, 1, 2].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStepIdx(s)}
                      aria-label={`Preview step ${s + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        s === stepIdx ? 'w-8 bg-accent' : 'w-2.5 bg-border-strong hover:bg-content-muted'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <PenArrow direction="left" className="h-5 w-8" />
                  <PenNote className="text-lg sm:text-xl" rotate={-2}>
                    watch every pointer move
                  </PenNote>
                </div>
              </div>
            </div>

            {/* Right: BOTH English & Hinglish running live SIDE BY SIDE */}
            <div className="grid gap-3 bg-surface-secondary/45 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-content-muted">
                <span className="inline-flex items-center gap-1.5 font-medium text-content-secondary">
                  <MessageSquareText className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Dual-tone narration (same step, your vibe)
                </span>
                <span className="rounded-full border border-border-subtle px-2 py-0.5 text-[11px]">
                  Hinglish lessons coming soon
                </span>
              </div>

              {/* English explanation card */}
              <div
                key={`${track.id}-${stepIdx}-en`}
                className="cf-panel-pop rounded-xl border border-border-subtle bg-surface p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-content-muted">
                    English · Crisp &amp; formal
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-content-primary">{frame.en}</p>
              </div>

              {/* Hinglish + situational roast card */}
              <div
                key={`${track.id}-${stepIdx}-hi`}
                className="cf-panel-pop rounded-xl border border-accent/35 bg-surface p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                    Hinglish · Desi &amp; real
                  </span>
                  <span className="text-[11px] text-content-muted">roasts only on traps</span>
                </div>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-content-primary">
                  {frame.hi}
                </p>
                {frame.roast && (
                  <p className="mt-2.5 rounded-lg border border-red-500/25 bg-red-500/5 px-3 py-1.5 text-xs text-content-secondary">
                    <span className="font-semibold text-pen">Reality check:</span> {frame.roast}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer link */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-content-muted">
            18 interactive concept modules across all 4 tiers — zero paywall.
          </p>
          <Link to="/sprint" className="cf-btn-secondary h-10">
            See full 58-day roadmap <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
