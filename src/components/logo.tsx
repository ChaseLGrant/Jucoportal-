export function Mark({ size = 28, className = "", light = false }: { size?: number; className?: string; light?: boolean }) {
  // A baseball diamond seen from above: home plate at the bottom, the base path drawn as a single stroke.
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden>
      <rect x="1" y="1" width="30" height="30" rx="7" fill={light ? "#F3EFE6" : "#123B2C"} />
      <path d="M16 7.5 24.5 16 16 24.5 7.5 16Z" fill="none" stroke={light ? "#123B2C" : "#F3EFE6"} strokeWidth="1.8" />
      <rect x="14.4" y="22.9" width="3.2" height="3.2" transform="rotate(45 16 24.5)" fill="#B4461C" />
      <circle cx="16" cy="16" r="1.6" fill={light ? "#123B2C" : "#F3EFE6"} />
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark light={light} />
      <span className={`leading-none ${light ? "text-paper" : "text-ink"}`}>
        <span className="block font-mono text-[9px] uppercase tracking-[0.28em] opacity-70">The</span>
        <span className="block font-serif text-[21px] tracking-[-0.02em]">
          JUCO <em className="italic">Portal</em>
        </span>
      </span>
    </span>
  );
}
