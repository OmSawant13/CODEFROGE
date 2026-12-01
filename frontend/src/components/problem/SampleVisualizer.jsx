export default function SampleVisualizer({ sampleInput = '', expectedOutput = '' }) {
  const lines = String(sampleInput)
    .trim()
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Render an indexed sequence strip when sample input has a space-separated token line (e.g., array problems)
  const sequenceLine = lines.length >= 2 ? lines[1] : lines[0] || '';
  const tokens = sequenceLine.split(/\s+/).filter(Boolean);

  if (tokens.length < 2 || tokens.length > 12) {
    return null;
  }

  const outTokens = new Set(String(expectedOutput).trim().split(/\s+/));

  return (
    <div className="rounded-lg border border-border-subtle bg-surface p-3.5">
      <div className="flex items-center justify-between text-[11px] font-mono">
        <span className="uppercase tracking-wider text-content-muted">
          Input State Preview (Sample 1)
        </span>
        <span className="text-accent">Output: {String(expectedOutput).trim()}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {tokens.map((val, idx) => {
          const isHighlighted = outTokens.has(String(idx)) || outTokens.has(val);
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <span
                className={`font-mono text-[10px] ${
                  isHighlighted ? 'font-semibold text-accent' : 'text-content-muted'
                }`}
              >
                idx {idx}
              </span>
              <div
                className={`flex h-9 min-w-[2.5rem] items-center justify-center rounded-md border px-2 font-mono text-xs font-semibold transition-colors ${
                  isHighlighted
                    ? 'border-accent bg-accent-muted text-accent'
                    : 'border-border-subtle bg-surface-secondary text-content-primary'
                }`}
              >
                {val}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
