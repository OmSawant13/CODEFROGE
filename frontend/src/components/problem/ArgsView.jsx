/**
 * Shows a test input the way LeetCode does for function problems:
 *   nums =
 *   [2,7,11,15]
 *   target =
 *   9
 * Classic stdin problems (no signature) just show the raw input.
 */
export default function ArgsView({ signature, input }) {
  // Design problems take LeetCode's two lines: the operations, then their arguments.
  const labels = signature?.kind === 'design' ? ['operations', 'arguments'] : signature?.params?.map((p) => p.name);
  if (!labels) {
    return <pre className="whitespace-pre-wrap font-mono text-[13px] text-content-primary">{input}</pre>;
  }
  const lines = String(input ?? '').split('\n');
  return (
    <div className="grid gap-2">
      {labels.map((name, i) => (
        <div key={name}>
          <span className="text-xs text-content-muted">{name} =</span>
          <pre className="mt-0.5 overflow-x-auto whitespace-pre-wrap break-all rounded-md bg-surface-elevated px-2.5 py-1.5 font-mono text-[13px] text-content-primary">
            {lines[i] ?? ''}
          </pre>
        </div>
      ))}
    </div>
  );
}
