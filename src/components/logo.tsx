import { LOGO, SITE } from "@/lib/site";

/** The official JUCO Portal logo. `light` is the white-lettered version for navy backgrounds. */
export function Wordmark({ light = false, height = 48, className = "" }: { light?: boolean; height?: number; className?: string }) {
  const width = Math.round((LOGO.w / LOGO.h) * height);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={light ? LOGO.light : LOGO.dark} alt={SITE.name} width={width} height={height} className={`block h-auto ${className}`} style={{ width, height }} decoding="async" fetchPriority={light ? "auto" : "high"} />
  );
}
