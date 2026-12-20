import { prisma } from "@/lib/db";
import { json } from "@/lib/http";
/** School picker: one result per school (any sport's row id stands for the school). */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const q = (u.searchParams.get("q") || "").trim().slice(0, 60);
  if (q.length < 2) return json({ programs: [] });
  const rows = await prisma.program.findMany({
    where: { OR: [{ school: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }] },
    select: { id: true, slug: true, schoolSlug: true, school: true, state: true, association: true, division: true, sport: true },
    orderBy: [{ school: "asc" }, { sport: "asc" }], take: 60,
  });
  const seen = new Set<string>();
  const programs = rows.filter((r) => (seen.has(r.schoolSlug) ? false : (seen.add(r.schoolSlug), true))).slice(0, 12)
    .map((r) => ({ id: r.id, slug: r.schoolSlug, school: r.school, state: r.state, division: r.association }));
  return json({ programs }, 200, { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" });
}
