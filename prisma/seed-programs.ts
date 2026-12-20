// Loads the public JUCO baseball program directory (prisma/data/programs.json).
// Inserts new programs; for existing ones fills only empty fields, so admin edits are never overwritten.
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";

const prisma = new PrismaClient();
type Row = Record<string, string | null>;

async function main() {
  const rows: Row[] = JSON.parse(readFileSync(new URL("./data/programs.json", import.meta.url), "utf8"));
  let created = 0, filled = 0;
  for (const r of rows) {
    const data = { ...r, coachCheckedAt: r.coachCheckedAt ? new Date(r.coachCheckedAt) : null } as Record<string, unknown>;
    const ex = await prisma.program.findUnique({ where: { slug: r.slug! } });
    if (!ex) { await prisma.program.create({ data: data as never }); created++; continue; }
    const patch: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(data)) if (v !== null && v !== undefined && (ex as Record<string, unknown>)[k] == null) patch[k] = v;
    if (Object.keys(patch).length) { await prisma.program.update({ where: { id: ex.id }, data: patch }); filled++; }
  }
  console.log(`programs: ${rows.length} in file, ${created} created, ${filled} filled`);
}
main().finally(() => prisma.$disconnect());
