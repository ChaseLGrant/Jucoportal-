/** Self-hosted real photos (public/photos, credits in public/photos/CREDITS.md). */
export const PHOTOS = {
  "baseball-pitcher": { pos: "60% 40%", alt: "College baseball pitcher delivering a pitch" },
  "baseball-batter": { pos: "55% 45%", alt: "Batter, catcher and umpire at home plate" },
  "baseball-slide": { pos: "50% 50%", alt: "Runner sliding into a base" },
  "football-team": { pos: "50% 35%", alt: "Football team running onto the field" },
  "football-play": { pos: "50% 45%", alt: "Football play in motion at the line" },
  "softball-swing": { pos: "70% 50%", alt: "Softball batter making contact" },
  "basketball-tipoff": { pos: "50% 30%", alt: "Basketball tip-off" },
  "soccer-run": { pos: "50% 55%", alt: "Soccer players battling for the ball" },
} as const;
export type PhotoKey = keyof typeof PHOTOS;

/** Which photo heads each sport's page. */
export const SPORT_PHOTO: Record<string, PhotoKey> = {
  baseball: "baseball-batter", softball: "softball-swing", football: "football-play",
  "mens-basketball": "basketball-tipoff", "womens-basketball": "basketball-tipoff",
  "mens-soccer": "soccer-run", "womens-soccer": "soccer-run",
};

export function Photo({ k, className = "", sizes = "100vw", priority = false, pos }: { k: PhotoKey; className?: string; sizes?: string; priority?: boolean; pos?: string }) {
  const p = PHOTOS[k];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/photos/${k}.webp`} srcSet={`/photos/${k}-800.webp 800w, /photos/${k}.webp 1600w`} sizes={sizes} alt={p.alt}
      className={`h-full w-full object-cover ${className}`} style={{ objectPosition: pos || p.pos }}
      loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async" />
  );
}
