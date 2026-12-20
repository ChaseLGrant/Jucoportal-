import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { REGIONS } from "./geo";
import { num, isPitcher } from "./sports";

export const programCardSelect = {
  id: true, slug: true, school: true, division: true, conference: true, conferenceSlug: true, region: true, city: true, state: true,
  nickname: true, logoUrl: true, athleticsUrl: true, athleticsPhone: true,
  headCoachName: true, headCoachTitle: true, headCoachEmail: true, headCoachPhone: true, coachSourceUrl: true, coachCheckedAt: true,
} satisfies Prisma.ProgramSelect;

export const publicPlayerSelect = {
  id: true, slug: true, sport: true, firstName: true, lastName: true, photoType: true, photoUpdatedAt: true,
  schoolName: true, primaryPosition: true, positions: true, bats: true, throws: true, heightIn: true, weightLb: true,
  classYear: true, gradYear: true, transferTerm: true, eligibility: true, status: true, committedTo: true,
  hometown: true, homeState: true, highSchool: true, measurables: true, stats: true, statsSeason: true, videos: true,
  gpa: true, units: true, major: true, academicNotes: true, twitter: true, bio: true, featured: true, views: true,
  createdAt: true, updatedAt: true,
  program: { select: programCardSelect },
} satisfies Prisma.PlayerSelect;

export type PublicPlayer = Prisma.PlayerGetPayload<{ select: typeof publicPlayerSelect }>;
export type ProgramCard = Prisma.ProgramGetPayload<{ select: typeof programCardSelect }>;

export const photoUrl = (p: { id: string; photoType: string | null; photoUpdatedAt: Date | null }) =>
  p.photoType ? `/api/photo/${p.id}?v=${p.photoUpdatedAt ? new Date(p.photoUpdatedAt).getTime() : 0}` : null;

export const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`;
export const schoolOf = (p: { program: { school: string } | null; schoolName: string | null }) => p.program?.school || p.schoolName || "JUCO";

export function heightStr(inches?: number | null) {
  if (!inches) return null;
  return `${Math.floor(inches / 12)}′${inches % 12}″`;
}

export type PlayerFilters = {
  q?: string; pos?: string; state?: string; region?: string; level?: string; year?: string; bats?: string; throws?: string;
  minAvg?: string; maxEra?: string; minFb?: string; minEv?: string; minGpa?: string; status?: string; sort?: string; page?: string;
};

export const PAGE_SIZE = 24;

export async function searchPlayers(f: PlayerFilters, opts: { limit?: number } = {}) {
  const where: Prisma.PlayerWhereInput = { published: true, sport: "baseball" };
  const and: Prisma.PlayerWhereInput[] = [];
  if (f.q) {
    const q = f.q.trim();
    and.push({ OR: [
      { firstName: { contains: q, mode: "insensitive" } }, { lastName: { contains: q, mode: "insensitive" } },
      { schoolName: { contains: q, mode: "insensitive" } }, { program: { school: { contains: q, mode: "insensitive" } } },
      { hometown: { contains: q, mode: "insensitive" } },
      ...(q.includes(" ") ? [{ AND: [{ firstName: { contains: q.split(" ")[0], mode: "insensitive" as const } }, { lastName: { contains: q.split(" ").slice(1).join(" "), mode: "insensitive" as const } }] }] : []),
    ] });
  }
  if (f.pos) {
    if (f.pos === "P") and.push({ OR: [{ primaryPosition: { in: ["RHP", "LHP"] } }, { positions: { hasSome: ["RHP", "LHP"] } }] });
    else and.push({ OR: [{ primaryPosition: f.pos }, { positions: { has: f.pos } }] });
  }
  if (f.state) and.push({ program: { state: f.state } });
  if (f.region && REGIONS[f.region]) and.push({ program: { state: { in: REGIONS[f.region] } } });
  if (f.level) and.push({ program: { division: f.level } });
  if (f.year) and.push({ gradYear: Number(f.year) || undefined });
  if (f.bats) and.push({ bats: f.bats });
  if (f.throws) and.push({ throws: f.throws });
  if (f.minGpa && num(f.minGpa)) and.push({ gpa: { gte: num(f.minGpa)! } });
  if (f.status === "available") and.push({ status: "AVAILABLE" });
  if (and.length) where.AND = and;

  const orderBy: Prisma.PlayerOrderByWithRelationInput[] =
    f.sort === "name" ? [{ lastName: "asc" }] : f.sort === "gpa" ? [{ gpa: { sort: "desc", nulls: "last" } }] : [{ featured: "desc" }, { updatedAt: "desc" }];

  let rows = await prisma.player.findMany({ where, select: publicPlayerSelect, orderBy, take: 2000 });

  // Stat thresholds live in JSON; filter in memory (fine at JUCO scale).
  const minAvg = num(f.minAvg), maxEra = num(f.maxEra), minFb = num(f.minFb), minEv = num(f.minEv);
  if (minAvg || maxEra || minFb || minEv) {
    rows = rows.filter((p) => {
      const s = (p.stats || {}) as { hitting?: Record<string, string>; pitching?: Record<string, string> };
      const m = (p.measurables || {}) as Record<string, string>;
      if (minAvg) { const v = num(s.hitting?.avg); if (v === null || (v >= 1 ? v / 1000 : v) < (minAvg >= 1 ? minAvg / 1000 : minAvg)) return false; }
      if (maxEra) { const v = num(s.pitching?.era); if (v === null || v > maxEra) return false; }
      if (minFb) { const v = num(m.fbMax); if (v === null || v < minFb) return false; }
      if (minEv) { const v = num(m.exitVelo); if (v === null || v < minEv) return false; }
      return true;
    });
  }
  if (f.sort === "velo") rows.sort((a, b) => (num((b.measurables as Record<string, string>)?.fbMax) ?? 0) - (num((a.measurables as Record<string, string>)?.fbMax) ?? 0));
  if (f.sort === "avg") rows.sort((a, b) => (num((b.stats as { hitting?: Record<string, string> })?.hitting?.avg) ?? 0) - (num((a.stats as { hitting?: Record<string, string> })?.hitting?.avg) ?? 0));

  const total = rows.length;
  const page = Math.max(1, Number(f.page) || 1);
  const limit = opts.limit ?? PAGE_SIZE;
  return { total, page, pages: Math.max(1, Math.ceil(total / limit)), players: rows.slice((page - 1) * limit, page * limit) };
}

export function keyLine(p: PublicPlayer): { label: string; value: string }[] {
  const s = (p.stats || {}) as { hitting?: Record<string, string>; pitching?: Record<string, string> };
  const m = (p.measurables || {}) as Record<string, string>;
  const out: { label: string; value: string }[] = [];
  const add = (label: string, v?: string, suffix = "") => { if (v && String(v).trim()) out.push({ label, value: String(v).trim() + suffix }); };
  if (isPitcher(p.primaryPosition)) {
    add("FB", m.fbMax); add("ERA", s.pitching?.era); add("IP", s.pitching?.ip); add("K", s.pitching?.so); add("WHIP", s.pitching?.whip);
  } else {
    add("AVG", s.hitting?.avg); add("OPS", ops(s.hitting)); add("HR", s.hitting?.hr); add("EV", m.exitVelo); add("60", m.sixty); add("Pop", m.popTime);
  }
  if (p.gpa) add("GPA", p.gpa.toFixed(2));
  return out.slice(0, 5);
}

function ops(h?: Record<string, string>) {
  const o = num(h?.obp), s = num(h?.slg);
  if (o === null || s === null) return undefined;
  const norm = (x: number) => (x >= 1 && x <= 1000 && String(x).length >= 3 && x > 1.5 ? x / 1000 : x);
  return (norm(o) + norm(s)).toFixed(3).replace(/^0/, "");
}

export async function siteCounts() {
  const [players, programs, coaches, withContacts] = await Promise.all([
    prisma.player.count({ where: { published: true } }),
    prisma.program.count(),
    prisma.coachProfile.count(),
    prisma.program.count({ where: { OR: [{ headCoachEmail: { not: null } }, { headCoachPhone: { not: null } }] } }),
  ]);
  return { players, programs, coaches, withContacts };
}
