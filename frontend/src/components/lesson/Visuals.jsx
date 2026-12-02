/*
 * Drawing blocks for lessons. A dry-run frame describes what to show as a list of "views":
 *   { type: 'array', label, values, marks: { [index]: 'current' | 'done' | 'new' | 'dim' | 'bad' }, pointers: { name: index } }
 *   { type: 'grid', label, rows, marks: { 'r,c': mark }, rowNotes: [] }
 *   { type: 'list', label, values, pointers: { name: index }, marks, cycleTo }  (cycleTo: the last node points back to that index)
 *   { type: 'vars', vars: { name: value } }
 *   { type: 'text', text }   (a big result line, e.g. "Output: Fizz")
 *   { type: 'tree', label, values, marks: { [index]: mark }, notes: { [index]: text } }
 *       values are heap-indexed: the children of index i are 2i+1 and 2i+2; null = no node
 *   { type: 'graph', label, nodes: [label], edges: [[a, b, weight?]], directed, pos: [[x, y] in 0..1],
 *       marks: { [node]: mark }, notes: { [node]: text }, edgeMarks: { 'a-b': 'current' | 'done' | 'dim' } }
 */
import { useId } from 'react';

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

export function GridView({ label, rows, marks = {}, rowNotes = [], rowLabels, colLabels }) {
  return (
    <div className="min-w-0">
      {label && <p className="mb-2 font-mono text-xs text-content-muted">{label}</p>}
      <div className="grid gap-1.5 overflow-x-auto pb-1">
        {colLabels && (
          <div className="flex items-center gap-1.5">
            {rowLabels && <span className="w-8 shrink-0" />}
            {colLabels.map((c, k) => (
              <span key={k} className="w-11 shrink-0 text-center font-mono text-[11px] text-content-muted">{c}</span>
            ))}
          </div>
        )}
        {rows.map((row, r) => (
          <div key={r} className="flex items-center gap-1.5">
            {rowLabels && <span className="w-8 shrink-0 text-right font-mono text-[11px] text-content-muted">{rowLabels[r]}</span>}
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

export function ListView({ label, values, pointers = {}, marks = {}, cycleTo }) {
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
          {cycleTo === undefined || cycleTo === null ? (
            <span className="font-mono text-xs text-content-muted">null</span>
          ) : (
            <span className="whitespace-nowrap font-mono text-xs font-semibold text-pen">↩ back to node {cycleTo} ({values[cycleTo]})</span>
          )}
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

const SVG_MARKS = {
  current: { fill: 'var(--accent-muted)', stroke: 'rgb(var(--accent-rgb))', width: 2.5 },
  done: { fill: 'var(--success-muted)', stroke: 'rgb(var(--success-rgb) / 0.6)', width: 1.5 },
  new: { fill: 'var(--success-muted)', stroke: 'rgb(var(--success-rgb))', width: 2.5 },
  dim: { fill: 'var(--bg-primary)', stroke: 'var(--border-subtle)', width: 1, opacity: 0.45 },
  bad: { fill: 'rgba(229, 72, 77, 0.12)', stroke: 'rgba(229, 72, 77, 0.8)', width: 2 },
};
const PLAIN = { fill: 'var(--bg-primary)', stroke: 'var(--border-strong)', width: 1.5 };

function SvgNode({ x, y, r, value, mark, note }) {
  const st = SVG_MARKS[mark] || PLAIN;
  return (
    <g opacity={st.opacity ?? 1}>
      <circle cx={x} cy={y} r={r} style={{ fill: st.fill, stroke: st.stroke, strokeWidth: st.width, transition: 'all .3s' }} />
      <text x={x} y={y} dy="0.35em" textAnchor="middle" style={{ fill: 'var(--text-primary)', font: '600 13px ui-monospace, monospace' }}>
        {String(value)}
      </text>
      {note !== undefined && note !== null && (
        <text x={x} y={y + r + 13} textAnchor="middle" style={{ fill: 'var(--pen)', font: '600 11px ui-monospace, monospace', paintOrder: 'stroke', stroke: 'var(--bg-secondary)', strokeWidth: 3 }}>
          {String(note)}
        </text>
      )}
    </g>
  );
}

export function TreeView({ label, values, marks = {}, notes = {} }) {
  const present = values.map((v, i) => (v === null || v === undefined ? -1 : i)).filter((i) => i >= 0);
  if (!present.length) {
    return (
      <div className="min-w-0">
        {label && <p className="mb-2 font-mono text-xs text-content-muted">{label}</p>}
        <span className="font-mono text-sm text-content-muted">empty tree (null)</span>
      </div>
    );
  }
  const depthOf = (i) => Math.floor(Math.log2(i + 1));
  const maxDepth = Math.max(...present.map(depthOf));
  const W = Math.max(4, 2 ** maxDepth) * 46;
  const H = (maxDepth + 1) * 62 + 14;
  const pos = (i) => {
    const d = depthOf(i);
    const p = i - (2 ** d - 1);
    return [((p + 0.5) / 2 ** d) * W, 24 + d * 62];
  };
  return (
    <div className="min-w-0">
      {label && <p className="mb-2 font-mono text-xs text-content-muted">{label}</p>}
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: W * 1.1, minWidth: Math.min(W, 300) }} role="img" aria-label={label || 'tree'}>
          {present.filter((i) => i > 0 && present.includes(Math.floor((i - 1) / 2))).map((i) => {
            const [x1, y1] = pos(Math.floor((i - 1) / 2));
            const [x2, y2] = pos(i);
            return <line key={`e${i}`} x1={x1} y1={y1} x2={x2} y2={y2} style={{ stroke: 'var(--border-strong)', strokeWidth: 1.5 }} />;
          })}
          {present.map((i) => {
            const [x, y] = pos(i);
            return <SvgNode key={i} x={x} y={y} r={17} value={values[i]} mark={marks[i]} note={notes[i]} />;
          })}
        </svg>
      </div>
    </div>
  );
}

const EDGE_STYLE = {
  current: { stroke: 'rgb(var(--accent-rgb))', width: 3 },
  done: { stroke: 'rgb(var(--success-rgb) / 0.7)', width: 2.5 },
  dim: { stroke: 'var(--border-subtle)', width: 1 },
};

export function GraphView({ label, nodes, edges = [], directed = false, pos, marks = {}, notes = {}, edgeMarks = {} }) {
  const id = useId().replace(/:/g, '');
  const W = 340;
  const H = 230;
  const r = 17;
  const at = nodes.map((_, i) => {
    if (pos?.[i]) return [30 + pos[i][0] * (W - 60), 26 + pos[i][1] * (H - 60)];
    const a = (2 * Math.PI * i) / nodes.length - Math.PI / 2;
    return [W / 2 + Math.cos(a) * (W / 2 - 40), H / 2 - 6 + Math.sin(a) * (H / 2 - 36)];
  });
  return (
    <div className="min-w-0">
      {label && <p className="mb-2 font-mono text-xs text-content-muted">{label}</p>}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 460 }} role="img" aria-label={label || 'graph'}>
        <defs>
          {['plain', 'current', 'done', 'dim'].map((k) => (
            <marker key={k} id={`${id}-${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" style={{ fill: (EDGE_STYLE[k] || { stroke: 'var(--border-strong)' }).stroke }} />
            </marker>
          ))}
        </defs>
        {edges.map(([a, b, w], k) => {
          const [x1, y1] = at[a];
          const [x2, y2] = at[b];
          const len = Math.hypot(x2 - x1, y2 - y1) || 1;
          const ux = (x2 - x1) / len;
          const uy = (y2 - y1) / len;
          const mk = edgeMarks[`${a}-${b}`] || (!directed && edgeMarks[`${b}-${a}`]);
          const st = EDGE_STYLE[mk] || { stroke: 'var(--border-strong)', width: 1.5 };
          const sx = x1 + ux * r;
          const sy = y1 + uy * r;
          const ex = x2 - ux * (r + (directed ? 3 : 0));
          const ey = y2 - uy * (r + (directed ? 3 : 0));
          return (
            <g key={k}>
              <line x1={sx} y1={sy} x2={ex} y2={ey} markerEnd={directed ? `url(#${id}-${mk || 'plain'})` : undefined} style={{ stroke: st.stroke, strokeWidth: st.width, transition: 'all .3s' }} />
              {w !== undefined && (
                <text x={(x1 + x2) / 2 - uy * 10} y={(y1 + y2) / 2 + ux * 10} dy="0.35em" textAnchor="middle" style={{ fill: 'var(--text-secondary)', font: '600 11px ui-monospace, monospace', paintOrder: 'stroke', stroke: 'var(--bg-secondary)', strokeWidth: 4 }}>
                  {w}
                </text>
              )}
            </g>
          );
        })}
        {nodes.map((n, i) => (
          <SvgNode key={i} x={at[i][0]} y={at[i][1]} r={r} value={n} mark={marks[i]} note={notes[i]} />
        ))}
      </svg>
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
        if (v.type === 'tree') return <TreeView key={i} {...v} />;
        if (v.type === 'graph') return <GraphView key={i} {...v} />;
        if (v.type === 'vars') return <VarsView key={i} vars={v.vars} />;
        if (v.type === 'text') return <p key={i} className="font-mono text-lg font-semibold">{v.text}</p>;
        return null;
      })}
    </div>
  );
}
