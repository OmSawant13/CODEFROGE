/**
 * CodeForge brand mark: two-tone folded hexagonal C ribbon with </> inside.
 * Uses --brand-rose (#8B454B family) and --brand-slate so it stays crisp on light & dark themes.
 */
export function LogoMark({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="12 6 76 88" className={`block shrink-0 ${className}`} aria-hidden="true">
      {/* Bottom fold (Slate) */}
      <path
        d="M16 61.5 L35 42.5 V58.5 C35 60 36 61 37.5 62 L51.5 70 C52.8 70.7 54.2 70.7 55.5 70 L68.5 62.5 C69.8 61.8 71.2 61.8 72.3 62.6 L84 71.2 C85.4 72.2 85.2 74.2 83.7 75.1 L56 91 C53.8 92.3 51.1 92.3 48.9 91 L20.5 74.6 C17.6 72.9 16 69.8 16 66.5 Z"
        fill="var(--brand-slate)"
      />
      {/* Top fold (Rosewood #8B454B) */}
      <path
        d="M16 34 C16 30.7 17.7 27.7 20.6 26 L49 9.5 C51.2 8.2 53.9 8.2 56.1 9.5 L83.8 25.5 C85.3 26.4 85.4 28.5 84 29.5 L72.3 38 C71.2 38.8 69.8 38.8 68.5 38 L55.5 30.5 C54.2 29.8 52.8 29.8 51.5 30.5 L37.5 38.5 C36.2 39.2 35.3 40.5 35 42.5 L16 61.5 Z"
        fill="var(--brand-rose)"
      />
      {/* Centered </> code glyph */}
      <g
        fill="none"
        stroke="var(--brand-slate)"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M51 43 L43 50 L51 57" />
        <path d="M62.5 40.5 L56.5 59.5" />
        <path d="M68 43 L76 50 L68 57" />
      </g>
    </svg>
  );
}

export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 leading-none ${className}`}>
      <LogoMark className="h-7 w-7" />
      <span className="translate-y-[0.5px] text-[16px] font-bold leading-none tracking-tight">
        <span className="text-[color:var(--brand-slate)]">CODE</span>
        <span className="text-[color:var(--brand-rose)]">FORGE</span>
      </span>
    </span>
  );
}
