import { LOGOS } from "@/lib/logos";

const SKIP = new Set(["college", "community", "junior", "state", "of", "the", "and", "at", "technical", "institute", "university", "county", "district", "-"]);

/** Two letters for a school with no logo on file: "Palomar College" -> "PC", "College of Southern Idaho" -> "SI". */
export function schoolInitials(name: string) {
  const words = name.replace(/[^A-Za-z&\s-]/g, " ").split(/\s+/).filter(Boolean);
  const keep = words.filter((w) => !SKIP.has(w.toLowerCase()));
  if (keep.length >= 2) return (keep[0][0] + keep[1][0]).toUpperCase();
  if (keep.length === 1) { const next = words[words.indexOf(keep[0]) + 1]; return (keep[0][0] + (next ? next[0] : keep[0][1] || "")).toUpperCase(); }
  const two = (words[0] || "J").slice(0, 2);
  return two.toUpperCase();
}

export const hasLogo = (slug?: string | null) => !!slug && slug in LOGOS;

/**
 * A college's own athletics logo, small, as an identifier beside its name (never as an endorsement).
 * Falls back to a navy initials mark. Light/white logos sit on a navy tile so they stay visible.
 */
export function SchoolLogo({ slug, name, size = 40, className = "", tile = true }: { slug?: string | null; name: string; size?: number; className?: string; tile?: boolean }) {
  const light = slug ? LOGOS[slug] === 1 : false;
  const radius = Math.max(6, Math.round(size / 6));
  if (slug && slug in LOGOS) {
    return (
      <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${tile ? (light ? "bg-field" : "border border-line bg-white") : ""} ${className}`}
        style={{ width: size, height: size, borderRadius: tile ? radius : 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/logos/${slug}.webp`} alt={`${name} logo`} width={size} height={size} loading="lazy" decoding="async"
          style={{ width: tile ? size - Math.round(size / 6) : size, height: tile ? size - Math.round(size / 6) : size, objectFit: "contain" }} />
      </span>
    );
  }
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center bg-field font-display font-extrabold italic text-gold ${className}`}
      style={{ width: size, height: size, borderRadius: radius, fontSize: Math.round(size * 0.4) }}>
      {schoolInitials(name)}
    </span>
  );
}
