import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { SITE } from "@/lib/site";
import { STATES, stateSlug } from "@/lib/geo";
import { LEVELS } from "@/lib/sports";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => SITE.url + p;
  const now = new Date();
  const [programs, players, states, confs] = await Promise.all([
    prisma.program.findMany({ select: { slug: true, updatedAt: true } }),
    prisma.player.findMany({ where: { published: true }, select: { slug: true, updatedAt: true, photoType: true, id: true } }),
    prisma.program.groupBy({ by: ["state"] }),
    prisma.program.findMany({ where: { conferenceSlug: { not: null } }, distinct: ["conferenceSlug"], select: { conferenceSlug: true } }),
  ]);
  return [
    { url: u("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: u("/players"), lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: u("/programs"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: u("/states"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/conferences"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/for-coaches"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/join"), changeFrequency: "monthly", priority: 0.5 },
    { url: u("/join/player"), changeFrequency: "monthly", priority: 0.7 },
    { url: u("/join/coach"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/about"), changeFrequency: "monthly", priority: 0.3 },
    ...LEVELS.map((l) => ({ url: u(`/levels/${l.toLowerCase().replace(/ /g, "-")}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...states.filter((s) => s.state && STATES[s.state]).map((s) => ({ url: u(`/states/${stateSlug(s.state!)}`), changeFrequency: "daily" as const, priority: 0.8 })),
    ...confs.map((c) => ({ url: u(`/conferences/${c.conferenceSlug}`), changeFrequency: "daily" as const, priority: 0.7 })),
    ...programs.map((p) => ({ url: u(`/programs/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...players.map((p) => ({ url: u(`/players/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8,
      ...(p.photoType ? { images: [u(`/api/photo/${p.id}`)] } : {}) })),
  ];
}
