import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { SITE } from "@/lib/site";
import { STATES, stateSlug, levelSlug } from "@/lib/geo";
import { SPORT_LIST, LEVELS, isSport } from "@/lib/sports";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => SITE.url + p;
  const now = new Date();
  const [schools, players, states, sportStates, playerStates, sportConfs, sportLevels] = await Promise.all([
    prisma.program.groupBy({ by: ["schoolSlug"], _max: { updatedAt: true } }),
    // TEST accounts never go in the sitemap.
    prisma.player.findMany({ where: { published: true, isTest: false }, select: { slug: true, updatedAt: true, photoType: true, id: true } }),
    prisma.program.groupBy({ by: ["state"] }),
    prisma.program.groupBy({ by: ["sport", "state"] }),
    prisma.player.findMany({ where: { published: true, isTest: false, program: { state: { not: null } } }, distinct: ["sport", "programId"], select: { sport: true, program: { select: { state: true } } } }),
    prisma.program.groupBy({ by: ["sport", "conferenceSlug"], where: { conferenceSlug: { not: null } } }),
    prisma.program.groupBy({ by: ["sport", "division"] }),
  ]);
  const ss = new Set<string>();
  sportStates.forEach((x) => x.state && STATES[x.state] && ss.add(`${x.sport}|${x.state}`));
  playerStates.forEach((x) => x.program?.state && STATES[x.program.state] && ss.add(`${x.sport}|${x.program.state}`));
  return [
    { url: u("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: u("/players"), lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: u("/programs"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: u("/sports"), changeFrequency: "weekly", priority: 0.8 },
    { url: u("/states"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/conferences"), changeFrequency: "weekly", priority: 0.6 },
    { url: u("/for-coaches"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/join"), changeFrequency: "monthly", priority: 0.5 },
    { url: u("/join/player"), changeFrequency: "monthly", priority: 0.7 },
    { url: u("/join/coach"), changeFrequency: "monthly", priority: 0.6 },
    { url: u("/about"), changeFrequency: "monthly", priority: 0.3 },
    ...SPORT_LIST.map((s) => ({ url: u(`/${s.slug}`), lastModified: now, changeFrequency: "daily" as const, priority: s.core ? 0.9 : 0.6 })),
    ...[...ss].map((k) => { const [s, st] = k.split("|"); return { url: u(`/${s}/state/${stateSlug(st)}`), changeFrequency: "daily" as const, priority: 0.8 }; }),
    ...sportConfs.filter((c) => isSport(c.sport)).map((c) => ({ url: u(`/${c.sport}/conference/${c.conferenceSlug}`), changeFrequency: "daily" as const, priority: 0.7 })),
    ...sportLevels.filter((l) => isSport(l.sport) && (LEVELS as readonly string[]).includes(l.division)).map((l) => ({ url: u(`/${l.sport}/level/${levelSlug(l.division)}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...states.filter((s) => s.state && STATES[s.state]).map((s) => ({ url: u(`/states/${stateSlug(s.state!)}`), changeFrequency: "daily" as const, priority: 0.7 })),
    ...schools.map((p) => ({ url: u(`/programs/${p.schoolSlug}`), lastModified: p._max.updatedAt || undefined, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...players.map((p) => ({ url: u(`/players/${p.slug}`), lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8,
      ...(p.photoType ? { images: [u(`/api/photo/${p.id}`)] } : {}) })),
  ];
}
