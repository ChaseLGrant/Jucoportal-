import { prisma } from "@/lib/db";
import { createSession, hashPassword, isAdminEmail, type Role } from "@/lib/auth";
import { json, bad, limited, ipOf, str, optStr, optInt, emailOk } from "@/lib/http";
import { uniquePlayerSlug } from "@/lib/slug";
import { sportOf, isSport, COACH_LEVELS } from "@/lib/sports";
import { ensureProgram, schoolHref } from "@/lib/data";
import { revalidatePath } from "next/cache";

export async function POST(req: Request) {
  if (limited("signup:" + ipOf(req), 8)) return bad("Too many sign-ups from this connection. Try again in a minute.", 429);
  const b = await req.json().catch(() => ({}));
  const kind = b.kind === "coach" ? "coach" : "player";
  const email = str(b.email, 200).toLowerCase();
  const password = str(b.password, 200);
  const full = str(b.name, 120);
  const first = str(b.firstName, 60) || full.split(/\s+/)[0] || "", last = str(b.lastName, 60) || full.split(/\s+/).slice(1).join(" ").slice(0, 60);
  if (!first || !last) return bad("Add your first and last name.");
  if (!emailOk(email)) return bad("That email doesn't look right.");
  if (password.length < 8) return bad("Use at least 8 characters for your password.");
  if (await prisma.user.findUnique({ where: { email } })) return bad("There's already an account with that email. Sign in instead.", 409);
  const isTest = /^test[+.-]/i.test(email) || /@example\.(com|org)$/i.test(email);
  let role: Role = kind === "coach" ? "COACH" : "PLAYER";
  if (isAdminEmail(email)) role = "ADMIN";

  if (kind === "coach") {
    const school = str(b.school, 120), level = str(b.level, 20);
    const sport = isSport(b.sport) ? b.sport : null;
    if (!sport) return bad("Which sport do you coach?");
    if (!school) return bad("Which school do you coach at?");
    if (!COACH_LEVELS.includes(level as (typeof COACH_LEVELS)[number])) return bad("Pick your level.");
    const u = await prisma.user.create({ data: { email, name: `${first} ${last}`, passwordHash: await hashPassword(password), role, isTest,
      coach: { create: { school, sport, level, title: optStr(b.title, 80), phone: optStr(b.phone, 30) } } } });
    await createSession({ uid: u.id, role, name: u.name, email });
    return json({ ok: true, redirect: str(b.next, 200).startsWith("/") ? str(b.next, 200) : "/dashboard" });
  }

  if (!isSport(b.sport)) return bad("Pick your sport.");
  const sport = sportOf(b.sport);
  const pos = str(b.position, 8);
  if (!sport.positions.some((p) => p.code === pos)) return bad(`Pick your ${sport.positionLabel.toLowerCase()}.`);
  const programId = optStr(b.programId, 40);
  const program = programId ? await ensureProgram(programId, sport.slug) : null;
  const schoolName = program ? null : optStr(b.schoolName, 120);
  if (!program && !schoolName) return bad("Pick your JUCO from the list, or type it in.");
  const gradYear = optInt(b.gradYear, 2025, 2035);
  const u = await prisma.user.create({ data: { email, name: `${first} ${last}`, passwordHash: await hashPassword(password), role, isTest } });
  const player = await prisma.player.create({ data: {
    userId: u.id, sport: sport.slug, firstName: first, lastName: last, slug: await uniquePlayerSlug(first, last, program?.school || schoolName),
    primaryPosition: pos, positions: [pos], programId: program?.id, schoolName, gradYear, transferTerm: gradYear ? `Fall ${gradYear}` : null,
    email, isTest,
  } });
  await createSession({ uid: u.id, role, name: u.name, email });
  revalidatePath("/"); revalidatePath(`/${sport.slug}`); revalidatePath("/sitemap.xml"); if (program) revalidatePath(schoolHref(program));
  return json({ ok: true, redirect: "/dashboard?welcome=1", slug: player.slug });
}
