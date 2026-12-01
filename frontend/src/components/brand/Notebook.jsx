/**
 * The "Dryrun" touch inside Runlane: handwritten red-pen notes and a ruled notebook page
 * that traces a program step by step. Used sparingly so it stays a flavour, not a theme.
 */

/** Hand-drawn curved arrow. `direction` is where the arrow points. */
export function PenArrow({ direction = 'right', className = 'h-8 w-14' }) {
  const paths = {
    right: 'M4 26 C 18 6, 34 4, 52 14 M44 8 L52 14 L44 20',
    left: 'M52 26 C 38 6, 22 4, 4 14 M12 8 L4 14 L12 20',
    up: 'M8 30 C 6 18, 14 8, 30 4 M22 2 L30 4 L24 11',
    down: 'M8 2 C 6 14, 14 24, 30 28 M22 22 L30 28 L22 32',
  };
  return (
    <svg viewBox="0 0 56 34" className={className} fill="none" aria-hidden="true">
      <path
        d={paths[direction]}
        stroke="var(--pen)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A short handwritten note in red pen. */
export function PenNote({ children, className = '', rotate = -3 }) {
  return (
    <span
      className={`inline-block font-hand text-[22px] font-bold leading-tight text-pen sm:text-2xl ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {children}
    </span>
  );
}

const TRACE = [
  { step: 1, i: 0, x: 3, need: 3, seen: '{3:0}' },
  { step: 2, i: 1, x: 2, need: 4, seen: '{3:0, 2:1}' },
  { step: 3, i: 2, x: 4, need: 2, seen: 'found 2 at 1', hit: true },
];

/** Ruled notebook page showing a variable trace with the bug circled. */
export function TraceNotebook() {
  return (
    <div className="relative w-full max-w-xl">
      <div
        className="absolute inset-0 translate-x-2 translate-y-2 rounded-xl border border-border-subtle bg-surface-elevated"
        aria-hidden="true"
      />
      <div className="rl-paper relative overflow-hidden rounded-xl border border-border-subtle pb-4 pl-14 pr-5 pt-[18px] shadow-xl shadow-black/10">
        <p className="flex h-9 flex-wrap items-baseline gap-x-2 text-[15px] font-semibold">
          Two Sum · trace of example 2
          <span className="font-mono text-[13px] font-normal text-content-muted">nums = 3 2 4, target = 6</span>
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[360px] font-mono text-[14px]">
            <thead>
              <tr className="h-9 text-left font-sans text-[13px] text-content-muted">
                <th className="font-medium">step</th>
                <th className="font-medium">i</th>
                <th className="font-medium">x</th>
                <th className="font-medium">need</th>
                <th className="font-medium">seen</th>
              </tr>
            </thead>
            <tbody>
              {TRACE.map((r) => (
                <tr key={r.step} className="h-9">
                  <td>{r.step}</td>
                  <td>{r.i}</td>
                  <td>{r.x}</td>
                  <td>{r.need}</td>
                  <td>{r.hit ? <span className="rl-circle">{r.seen}</span> : r.seen}</td>
                </tr>
              ))}
              <tr className="h-9">
                <td />
                <td colSpan={4}>
                  printed <b>2 1</b>
                  <span className="ml-4">expected <b>1 2</b></span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="flex h-9 items-center justify-end">
          <PenNote rotate={-4}>print the smaller one first!</PenNote>
        </div>
      </div>
    </div>
  );
}
