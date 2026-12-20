import { prisma } from "@/lib/db";
import { json } from "@/lib/http";
export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") || "").trim().slice(0, 60);
  if (q.length < 2) return json({ programs: [] });
  const programs = await prisma.program.findMany({
    where: { OR: [{ school: { contains: q, mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }] },
    select: { id: true, slug: true, school: true, state: true, division: true }, orderBy: { school: "asc" }, take: 12,
  });
  return json({ programs }, 200, { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" });
}
