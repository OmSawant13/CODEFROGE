/*
 * Drawing blocks for lessons. A dry-run frame describes what to show as a list of "views":
 *   { type: 'array', label, values, marks: { [index]: 'current' | 'done' | 'new' | 'dim' | 'bad' }, pointers: { name: index } }
 *   { type: 'grid', label, rows, marks: { 'r,c': mark }, rowNotes: [] }
 *   { type: 'list', label, values, pointers: { name: index } }
 *   { type: 'vars', vars: { name: value } }
 *   { type: 'text', text }   (a big result line, e.g. "Output: Fizz")
 */

const MARK_STYLES = {
  current: 'border-accent bg-accent-muted text-content-primary ring-2 ring-accent/40',
  done: 'border-success/50 bg-success-muted text-content-primary',
  new: 'border-success bg-success-muted text-success ring-2 ring-success/40',
  dim: 'border-border-subtle text-content-muted opacity-50',
  bad: 'border-red-500/60 bg-red-500/10 text-red-600 dark:text-red-300 line-through',
};

const POINTER_COLORS = ['text-accent', 'text-amber-500', 'text-pen', 'text-success'];

function Pointers({ count, pointers, width }) {
  const names = Object.keys(pointers || {});
  if (!names.length) return null;
  return (
    <div className="mt-1 flex gap-1.5">
      {Array.from({ length: count }, (_, i) => {
        const here = names.filter((n) => pointers[n] === i);
        return (
          <div key={i} className={`flex ${width} flex-col items-center font-mono text-xs font-semibold`}>
            {here.map((n) => (
              <span key={n} className={`${POINTER_COLORS[names.indexOf(n) % POINTER_COLORS.length]} leading-tight`}>
                ↑ {n}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function ArrayView({ label, values, marks = {}, pointers = {}, showIndex = true }) {
  return (
    <div className="min-w-0">
      {label && <p className="mb-2 font-mono text-xs text-content-muted">{label}</p>}
      <div className="overflow-x-auto pb-1">
        {showIndex && (
          <div className="flex gap-1.5">
            {values.map((_, i) => (
              <span key={i} className="w-12 text-center font-mono text-[11px] text-content-muted">{i}</span>
            ))}
          </div>
        )}
        <div className="flex gap-1.5">
          {values.length === 0 && <span className="font-mono text-sm text-content-muted">[ ] empty</span>}
          {values.map((v, i) => (
            <span
              key={i}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border font-mono text-sm font-semibold transition-all duration-300 ${
                MARK_STYLES[marks[i]] || 'border-border-strong bg-surface text-content-primary'
              }`}
            >
              {v === null || v === undefined ? '' : String(v)}
            </span>
          ))}
        </div>
        <Pointers count={values.length} pointers={pointers} width="w-12" />
      </div>
    </div>
  );
}

export function GridView({ label, rows, marks = {}, rowNotes = [] }) {
  return (
    <div className="min-w-0">
      {label && <p className="mb-2 font-mono text-xs text-content-muted">{label}</p>}
      <div className="grid gap-1.5 overflow-x-auto">
        {rows.map((row, r) => (
          <div key={r} className="flex items-center gap-1.5">
            {row.map((v, c) => (
              <span
                key={c}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border font-mono text-sm font-semibold transition-all duration-300 ${
                  MARK_STYLES[marks[`${r},${c}`]] || 'border-border-strong bg-surface'
                }`}
              >
                {v}
              </span>
            ))}
            {rowNotes[r] !== undefined && rowNotes[r] !== null && (
              <span className="ml-2 whitespace-nowrap font-mono text-sm text-content-secondary">{rowNotes[r]}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ListView({ label, values, pointers = {}, marks = {} }) {
  const names = Object.keys(pointers);
  return (
    <div className="min-w-0">
      {label && <p className="mb-2 font-mono text-xs text-content-muted">{label}</p>}
      <div className="overflow-x-auto pb-1">
        <div className="flex items-center">
          {values.map((v, i) => (
            <div key={i} className="flex items-center">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 font-mono text-sm font-semibold transition-all duration-300 ${
                  MARK_STYLES[marks[i]] || 'border-border-strong bg-surface'
                }`}
              >
                {v}
              </span>
              <span className="px-1.5 font-mono text-content-muted" aria-hidden="true">→</span>
            </div>
          ))}
          <span className="font-mono text-xs text-content-muted">null</span>
        </div>
        {names.length > 0 && (
          <div className="mt-1 flex">
            {values.map((_, i) => (
              <div key={i} className="flex w-[4.4rem] shrink-0 flex-col items-start pl-1 font-mono text-xs font-semibold">
                {names
                  .filter((n) => pointers[n] === i)
                  .map((n) => (
                    <span key={n} className={POINTER_COLORS[names.indexOf(n) % POINTER_COLORS.length]}>↑ {n}</span>
                  ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function VarsView({ vars }) {
  const entries = Object.entries(vars || {});
  if (!entries.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {entries.map(([k, v]) => (
        <span key={k} className="rounded-lg border border-border-subtle bg-surface px-3 py-1.5 font-mono text-sm">
          <span className="text-content-muted">{k} = </span>
          <span className="font-semibold text-content-primary">{Array.isArray(v) ? JSON.stringify(v) : String(v)}</span>
        </span>
      ))}
    </div>
  );
}

export function CodeView({ lines, active }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-border-subtle bg-surface p-3 font-mono text-[13px] leading-6">
      {lines.map((l, i) => (
        <div
          key={i}
          className={`-mx-3 flex px-3 transition-colors ${i === active ? 'bg-accent-muted text-content-primary' : 'text-content-secondary'}`}
        >
          <span className="mr-4 w-4 shrink-0 select-none text-right text-content-muted">{i + 1}</span>
          <span className="whitespace-pre">{l}</span>
          {i === active && <span className="ml-auto pl-3 text-accent">◀</span>}
        </div>
      ))}
    </pre>
  );
}

export function ViewStack({ views }) {
  return (
    <div className="grid gap-5">
      {(views || []).map((v, i) => {
        if (v.type === 'array') return <ArrayView key={i} {...v} />;
        if (v.type === 'grid') return <GridView key={i} {...v} />;
        if (v.type === 'list') return <ListView key={i} {...v} />;
        if (v.type === 'vars') return <VarsView key={i} vars={v.vars} />;
        if (v.type === 'text') return <p key={i} className="font-mono text-lg font-semibold">{v.text}</p>;
        return null;
      })}
    </div>
  );
}
