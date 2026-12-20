import { prisma } from "@/lib/db";
import { createSession, verifyPassword, isAdminEmail, type Role } from "@/lib/auth";
import { json, bad, limited, ipOf, str } from "@/lib/http";

export async function POST(req: Request) {
  if (limited("login:" + ipOf(req), 12)) return bad("Too many attempts. Wait a minute and try again.", 429);
  const b = await req.json().catch(() => ({}));
  const email = str(b.email, 200).toLowerCase(), password = str(b.password, 200);
  const u = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (!u || !(await verifyPassword(password, u.passwordHash))) return bad("That email and password don't match.", 401);
  let role = u.role as Role;
  if (isAdminEmail(email) && role !== "ADMIN") { role = "ADMIN"; await prisma.user.update({ where: { id: u.id }, data: { role } }); }
  await prisma.user.update({ where: { id: u.id }, data: { lastLoginAt: new Date() } });
  await createSession({ uid: u.id, role, name: u.name, email: u.email });
  return json({ ok: true, role, redirect: role === "ADMIN" ? "/admin" : "/dashboard" });
}
