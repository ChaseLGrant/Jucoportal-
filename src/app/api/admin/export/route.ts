import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const esc = (v: unknown) => { const s = v === null || v === undefined ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export async function GET(req: Request) {
  const s = await getSession();
  if (s?.role !== "ADMIN") return new Response("Forbidden", { status: 403 });
  const what = new URL(req.url).searchParams.get("what");
  let rows: Record<string, unknown>[] = [];
  if (what === "programs") rows = await prisma.program.findMany({ orderBy: { school: "asc" }, select: { school: true, sport: true, association: true, division: true, conference: true, city: true, state: true, headCoachName: true, headCoachTitle: true, headCoachEmail: true, headCoachPhone: true, athleticsPhone: true, coachSourceUrl: true, athleticsUrl: true, schoolSlug: true } });
  else if (what === "coaches") rows = (await prisma.user.findMany({ where: { role: "COACH" }, include: { coach: true }, orderBy: { createdAt: "desc" } })).map((u) => ({ name: u.name, email: u.email, school: u.coach?.school, sport: u.coach?.sport, level: u.coach?.level, title: u.coach?.title, phone: u.coach?.phone, verified: u.coach?.verified, joined: u.createdAt.toISOString(), test: u.isTest }));
  else rows = (await prisma.player.findMany({ include: { program: { select: { school: true, state: true, division: true } } }, orderBy: { createdAt: "desc" } })).map((p) => ({ name: `${p.firstName} ${p.lastName}`, sport: p.sport, position: p.primaryPosition, school: p.program?.school || p.schoolName, state: p.program?.state, level: p.program?.division, transfer: p.transferTerm || p.gradYear, email: p.email, phone: p.phone, gpa: p.gpa, published: p.published, views: p.views, url: `/players/${p.slug}`, joined: p.createdAt.toISOString(), test: p.isTest }));
  const cols = rows.length ? Object.keys(rows[0]) : ["empty"];
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="jucoportal-${what || "players"}.csv"`, "cache-control": "no-store" } });
}
