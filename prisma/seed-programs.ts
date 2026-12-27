// Loads the public JUCO program directory: prisma/data/programs.json (baseball) and programs-sports.json (every other sport).
// Inserts new programs; for existing ones fills only empty fields, so admin edits are never overwritten.
// SEED_COACH_MODE=replace: also replaces the head-coach fields (name/title/email/phone/source) with the file's
// values for every program,
// so a corrected crawl can remove a wrong match. Use only when no admin has corrected coach data.
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";

const prisma = new PrismaClient();
type Row = Record<string, string | null>;
const COACH = ["headCoachName", "headCoachTitle", "headCoachEmail", "headCoachPhone", "coachSourceUrl", "coachCheckedAt", "sourceNote"];

async function main() {
  const files = (process.env.SEED_FILES || "programs.json,programs-sports.json").split(",");
  const rows: Row[] = files.flatMap((f) => JSON.parse(readFileSync(new URL(`./data/${f.trim()}`, import.meta.url), "utf8")));
  let created = 0, filled = 0;
  for (const r of rows) {
    // Baseball rows keep the school's slug as their row slug; other sports' rows are "<schoolSlug>-<sport>".
    const sport = r.sport || "baseball";
    const schoolSlug = r.schoolSlug || (sport === "baseball" ? r.slug! : r.slug!.replace(new RegExp(`-${sport}$`), ""));
    const data = { ...r, sport, schoolSlug, coachCheckedAt: r.coachCheckedAt ? new Date(r.coachCheckedAt) : null } as Record<string, unknown>;
    const ex = await prisma.program.findUnique({ where: { slug: r.slug! } });
    if (!ex) { await prisma.program.create({ data: data as never }); created++; continue; }
    const patch: Record<string, unknown> = {};
    if (process.env.SEED_COACH_MODE === "replace") {
      for (const k of COACH) if ((ex as Record<string, unknown>)[k]?.toString() !== data[k]?.toString()) patch[k] = data[k] ?? null;
    }
    for (const [k, v] of Object.entries(data)) if (v !== null && v !== undefined && (ex as Record<string, unknown>)[k] == null && !(k in patch)) patch[k] = v;
    if (Object.keys(patch).length) { await prisma.program.update({ where: { id: ex.id }, data: patch }); filled++; }
  }
  console.log(`programs: ${rows.length} in file, ${created} created, ${filled} filled`);
}
main().finally(() => prisma.$disconnect());
