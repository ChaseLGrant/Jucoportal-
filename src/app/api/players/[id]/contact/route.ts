import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { json } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getSession();
  const p = await prisma.player.findUnique({ where: { id }, select: { email: true, phone: true, userId: true } });
  if (!p) return json({ role: null });
  const self = s && p.userId === s.uid;
  if (s && (s.role === "COACH" || s.role === "ADMIN" || self)) return json({ role: self ? "SELF" : s.role, email: p.email, phone: p.phone });
  return json({ role: s?.role || null });
}
