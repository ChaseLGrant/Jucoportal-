export const SITE = {
  name: "The JUCO Portal",
  short: "JUCO Portal",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://jucoportal.vercel.app").replace(/\/$/, ""),
  tagline: "The transfer portal for junior college athletes.",
  description:
    "JUCO athletes in every sport looking to move on, and every JUCO head coach's direct line, in one place. Free for four-year college coaches. Free for athletes.",
  x: "@jucoportal",
};
export const abs = (p: string) => SITE.url + (p.startsWith("/") ? p : "/" + p);
