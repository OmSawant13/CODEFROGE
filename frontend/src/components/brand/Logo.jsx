/**
 * Runlane logo: a terminal prompt (">") followed by a blue cursor block.
 * The mark adapts to the theme: light glyph on dark, dark glyph on light.
 */
export function LogoMark({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--solid-bg)" />
      <path
        d="M8.5 10.5 14 16l-5.5 5.5"
        fill="none"
        stroke="var(--solid-ink)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="16.5" y="19" width="8" height="3.2" rx="1.2" fill="rgb(var(--accent-rgb))" />
    </svg>
  );
}

export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="text-[17px] font-bold tracking-tight text-content-primary">Runlane</span>
    </span>
  );
}
