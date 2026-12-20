import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { json, bad, str } from "@/lib/http";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const s = await getSession();
  const playerId = new URL(req.url).searchParams.get("playerId") || "";
  if (!s) return json({ role: null });
  if (s.role === "PLAYER") return json({ role: "PLAYER" });
  const saved = playerId ? !!(await prisma.shortlist.findUnique({ where: { userId_playerId: { userId: s.uid, playerId } } })) : false;
  return json({ role: s.role, saved });
}
async function auth() { const s = await getSession(); return s && (s.role === "COACH" || s.role === "ADMIN") ? s : null; }
export async function POST(req: Request) {
  const s = await auth(); if (!s) return bad("Sign in as a coach first.", 401);
  const b = await req.json().catch(() => ({}));
  const playerId = str(b.playerId, 40);
  if (!(await prisma.player.findUnique({ where: { id: playerId }, select: { id: true } }))) return bad("Player not found", 404);
  await prisma.shortlist.upsert({ where: { userId_playerId: { userId: s.uid, playerId } }, create: { userId: s.uid, playerId, note: str(b.note, 500) || null }, update: b.note !== undefined ? { note: str(b.note, 500) || null } : {} });
  return json({ ok: true });
}
export async function PATCH(req: Request) { return POST(req); }
export async function DELETE(req: Request) {
  const s = await auth(); if (!s) return bad("Sign in as a coach first.", 401);
  const b = await req.json().catch(() => ({}));
  await prisma.shortlist.deleteMany({ where: { userId: s.uid, playerId: str(b.playerId, 40) } });
  return json({ ok: true });
}
