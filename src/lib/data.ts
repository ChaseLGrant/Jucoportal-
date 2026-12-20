import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { REGIONS } from "./geo";
import { sportOf, positionMembers, readField, fieldDef, fmtStat, compValue, markValue, isSport, num } from "./sports";

export const programCardSelect = {
  id: true, slug: true, schoolSlug: true, sport: true, school: true, division: true, conference: true, conferenceSlug: true, region: true, city: true, state: true,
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

export type PlayerFilters = Record<string, string | undefined> & {
  q?: string; sport?: string; pos?: string; state?: string; region?: string; level?: string; year?: string; bats?: string; throws?: string;
  minGpa?: string; status?: string; sort?: string; page?: string;
};
/** Filter keys every sport shares; each sport adds its own numeric filters (see sports.ts). */
export const BASE_FILTER_KEYS = ["q", "sport", "pos", "state", "region", "level", "year", "bats", "throws", "minGpa", "status", "sort", "page"];

export const PAGE_SIZE = 24;

export async function searchPlayers(f: PlayerFilters, opts: { limit?: number } = {}) {
  const where: Prisma.PlayerWhereInput = { published: true };
  const sport = isSport(f.sport) ? sportOf(f.sport) : null;
  if (sport) where.sport = sport.slug;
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
  if (f.pos && sport) {
    const members = positionMembers(sport, f.pos);
    and.push({ OR: [{ primaryPosition: { in: members } }, { positions: { hasSome: members } }] });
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

  // Sport stat thresholds live in JSON; filter in memory (fine at JUCO scale).
  if (sport) {
    const active = sport.filters.map((x) => ({ ...x, v: markValue(f[x.param]) })).filter((x) => x.v !== null);
    if (active.length) {
      rows = rows.filter((p) => active.every((x) => {
        const fd = fieldDef(sport, x.field);
        const want = fd?.decimals === 3 && x.v! >= 1 && x.v! <= 1000 ? x.v! / 1000 : x.v!;
        const have = compValue(p, sport, x.field);
        return have !== null && (x.op === "min" ? have >= want : have <= want);
      }));
    }
    const so = sport.sorts?.find((x) => x.key === f.sort);
    if (so) rows.sort((a, b) => {
      const va = compValue(a, sport, so.field), vb = compValue(b, sport, so.field);
      if (va === null) return 1; if (vb === null) return -1;
      return so.dir === "asc" ? va - vb : vb - va;
    });
  }

  const total = rows.length;
  const page = Math.max(1, Number(f.page) || 1);
  const limit = opts.limit ?? PAGE_SIZE;
  return { total, page, pages: Math.max(1, Math.ceil(total / limit)), players: rows.slice((page - 1) * limit, page * limit) };
}

/** The headline numbers for a player's card and share image, per his/her sport. */
export function keyLine(p: Pick<PublicPlayer, "sport" | "primaryPosition" | "measurables" | "stats" | "gpa">): { label: string; value: string }[] {
  const sport = sportOf(p.sport);
  const line = sport.card.find((c) => !c.when || c.when.includes(p.primaryPosition)) || sport.card[sport.card.length - 1];
  const out: { label: string; value: string }[] = [];
  for (const path of line?.fields || []) {
    const v = readField(p, path);
    if (!v || !String(v).trim()) continue;
    const fd = fieldDef(sport, path);
    out.push({ label: fd?.short || path, value: fmtStat(v, fd) + (fd?.unit === "in" && !fd.text ? "″" : "") });
    if (out.length >= (line.firstFilled ? 4 : 5)) break;
  }
  if (p.gpa && out.length < 5) out.push({ label: "GPA", value: p.gpa.toFixed(2) });
  return out.slice(0, 5);
}

export async function siteCounts(sport?: string) {
  const ps: Prisma.ProgramWhereInput = sport ? { sport } : {};
  const [players, programs, schools, coaches, withContacts, sports] = await Promise.all([
    prisma.player.count({ where: { published: true, ...(sport ? { sport } : {}) } }),
    prisma.program.count({ where: ps }),
    prisma.program.findMany({ where: ps, distinct: ["schoolSlug"], select: { schoolSlug: true } }).then((r) => r.length),
    prisma.coachProfile.count(),
    prisma.program.count({ where: { ...ps, OR: [{ headCoachEmail: { not: null } }, { headCoachPhone: { not: null } }] } }),
    prisma.player.groupBy({ by: ["sport"], where: { published: true }, _count: { _all: true } }),
  ]);
  return { players, programs, schools, coaches, withContacts, playersBySport: Object.fromEntries(sports.map((x) => [x.sport, x._count._all])) as Record<string, number> };
}

/** School page (all sports). Pass a sport to jump to that sport's section. */
export const schoolHref = (p: { schoolSlug: string }, sport?: string) => `/programs/${p.schoolSlug}${sport ? `#${sport}` : ""}`;

/**
 * The Program row for a school + sport. `anyProgramId` may point at any sport's row for that school
 * (the school picker returns schools). Creates the sport's row on first use, copying only the
 * school's own facts; the head coach stays empty until it is read from the official site.
 */
export async function ensureProgram(anyProgramId: string, sport: string) {
  const base = await prisma.program.findUnique({ where: { id: anyProgramId } });
  if (!base) return null;
  if (base.sport === sport) return base;
  const ex = await prisma.program.findUnique({ where: { schoolSlug_sport: { schoolSlug: base.schoolSlug, sport } } });
  if (ex) return ex;
  return prisma.program.create({ data: {
    slug: `${base.schoolSlug}-${sport}`, schoolSlug: base.schoolSlug, sport, school: base.school, association: base.association,
    division: base.association === "NJCAA" ? "NJCAA" : base.division, region: base.region, conference: null, conferenceSlug: null,
    city: base.city, state: base.state, website: base.website, athleticsUrl: base.athleticsUrl, logoUrl: base.logoUrl, nickname: base.nickname,
    athleticsPhone: base.athleticsPhone, sourceNote: "Added when a player listed this sport here. Head coach contact not collected yet.",
  } });
}
