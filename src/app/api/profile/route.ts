import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { json, bad, str, optStr, optInt, optFloat, emailOk } from "@/lib/http";
import { BASEBALL, CLASS_YEARS } from "@/lib/sports";
import { isUrl } from "@/lib/video";

export const dynamic = "force-dynamic";

async function target(req: Request) {
  const s = await getSession();
  if (!s) return null;
  const pid = new URL(req.url).searchParams.get("playerId");
  if (s.role === "ADMIN" && pid) return prisma.player.findUnique({ where: { id: pid }, include: { program: { select: { slug: true } } } });
  return prisma.player.findUnique({ where: { userId: s.uid }, include: { program: { select: { slug: true } } } });
}

export async function GET(req: Request) {
  const p = await target(req);
  if (!p) return bad("Not signed in as a player.", 401);
  const { photo, ...rest } = p;
  return json({ player: { ...rest, hasPhoto: !!photo } });
}

const pick = (obj: unknown, keys: string[]) => {
  const o = (obj && typeof obj === "object" ? obj : {}) as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const k of keys) { const v = str(o[k], 12); if (v) out[k] = v; }
  return out;
};

export async function PUT(req: Request) {
  const p = await target(req);
  if (!p) return bad("Not signed in as a player.", 401);
  const b = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};
  if ("firstName" in b) { const v = str(b.firstName, 60); if (!v) return bad("First name can't be empty."); data.firstName = v; }
  if ("lastName" in b) { const v = str(b.lastName, 60); if (!v) return bad("Last name can't be empty."); data.lastName = v; }
  if ("primaryPosition" in b) { const v = str(b.primaryPosition, 4); if (!BASEBALL.positions.some((x) => x.code === v)) return bad("Pick a position."); data.primaryPosition = v; }
  if ("positions" in b) data.positions = Array.from(new Set((Array.isArray(b.positions) ? b.positions : []).map((x: unknown) => str(x, 4)).filter((x: string) => BASEBALL.positions.some((y) => y.code === x)))).slice(0, 5);
  if ("programId" in b) {
    const id = optStr(b.programId, 40);
    if (id) { if (!(await prisma.program.findUnique({ where: { id }, select: { id: true } }))) return bad("School not found."); data.programId = id; data.schoolName = null; }
    else { data.programId = null; data.schoolName = optStr(b.schoolName, 120); }
  }
  for (const k of ["bats", "throws"]) if (k in b) { const v = str(b[k], 1).toUpperCase(); data[k] = ["R", "L", "S"].includes(v) ? v : null; }
  if ("heightIn" in b) data.heightIn = optInt(b.heightIn, 48, 90);
  if ("weightLb" in b) data.weightLb = optInt(b.weightLb, 100, 400);
  if ("classYear" in b) data.classYear = CLASS_YEARS.includes(b.classYear) ? b.classYear : null;
  if ("gradYear" in b) data.gradYear = optInt(b.gradYear, 2024, 2035);
  if ("transferTerm" in b) data.transferTerm = optStr(b.transferTerm, 30);
  if ("eligibility" in b) data.eligibility = optInt(b.eligibility, 0, 5);
  if ("status" in b) data.status = b.status === "COMMITTED" ? "COMMITTED" : "AVAILABLE";
  if ("committedTo" in b) data.committedTo = optStr(b.committedTo, 120);
  for (const k of ["hometown", "homeState", "highSchool", "major", "statsSeason"]) if (k in b) data[k] = optStr(b[k], 120);
  if ("academicNotes" in b) data.academicNotes = optStr(b.academicNotes, 600);
  if ("bio" in b) data.bio = optStr(b.bio, 1200);
  if ("gpa" in b) data.gpa = optFloat(b.gpa, 0, 4.5);
  if ("units" in b) data.units = optInt(b.units, 0, 200);
  if ("email" in b) { const e = optStr(b.email, 200); if (e && !emailOk(e)) return bad("Contact email doesn't look right."); data.email = e; }
  if ("phone" in b) data.phone = optStr(b.phone, 30);
  if ("twitter" in b) data.twitter = optStr(String(b.twitter || "").replace(/^https?:\/\/(x|twitter)\.com\//, "").replace(/^@/, ""), 40);
  if ("videos" in b) {
    const v = (Array.isArray(b.videos) ? b.videos : []).map((x: unknown) => str(x, 400)).filter(Boolean);
    const badOne = v.find((x: string) => !isUrl(x));
    if (badOne) return bad(`"${badOne.slice(0, 40)}" isn't a full link. Paste the whole URL starting with https://`);
    data.videos = v.slice(0, 8);
  }
  if ("measurables" in b) data.measurables = pick(b.measurables, BASEBALL.measurables.map((f) => f.key));
  if ("stats" in b) data.stats = { hitting: pick(b.stats?.hitting, BASEBALL.hitting.map((f) => f.key)), pitching: pick(b.stats?.pitching, BASEBALL.pitching.map((f) => f.key)) };
  if ("published" in b) data.published = !!b.published;

  const u = await prisma.player.update({ where: { id: p.id }, data, include: { program: { select: { slug: true } } } });
  revalidatePath(`/players/${u.slug}`); revalidatePath("/");
  if (u.program) revalidatePath(`/programs/${u.program.slug}`);
  if (p.program && p.program.slug !== u.program?.slug) revalidatePath(`/programs/${p.program.slug}`);
  return json({ ok: true, slug: u.slug, updatedAt: u.updatedAt });
}

export async function DELETE(req: Request) {
  const s = await getSession();
  const p = await target(req);
  if (!s || !p) return bad("Not signed in.", 401);
  if (p.userId) await prisma.user.delete({ where: { id: p.userId } }); else await prisma.player.delete({ where: { id: p.id } });
  revalidatePath("/"); revalidatePath(`/players/${p.slug}`);
  return json({ ok: true });
}
