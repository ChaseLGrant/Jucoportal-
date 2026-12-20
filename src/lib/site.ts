export const SITE = {
  name: "The JUCO Portal",
  short: "JUCO Portal",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://jucoportal.vercel.app").replace(/\/$/, ""),
  tagline: "The transfer portal for junior college baseball.",
  description:
    "Every JUCO baseball player looking to move on, and every JUCO head coach's direct line, in one place. Free for four-year college coaches. Free for players.",
  x: "@jucoportal",
};
export const abs = (p: string) => SITE.url + (p.startsWith("/") ? p : "/" + p);
