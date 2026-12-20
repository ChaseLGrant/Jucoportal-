import { prisma } from "./db";
import { slugify } from "./geo";

export async function uniquePlayerSlug(first: string, last: string, school?: string | null) {
  const short = (school || "").replace(/\b(community|college|junior|technical|state|of|the|and)\b/gi, " ").trim().split(/\s+/).slice(0, 2).join(" ");
  const base = slugify(`${first} ${last} ${short}`).slice(0, 60) || "player";
  let s = base;
  for (let i = 0; i < 6; i++) {
    if (!(await prisma.player.findUnique({ where: { slug: s }, select: { id: true } }))) return s;
    s = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}
