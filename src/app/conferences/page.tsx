import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "JUCO baseball conferences & NJCAA regions",
  description: "Every NJCAA region and CCCAA/NWAC conference in junior college baseball, with programs, players and head coach contacts.",
  alternates: { canonical: "/conferences" },
};
export default async function ConfIndex() {
  const rows = await prisma.program.groupBy({ by: ["association", "conference", "conferenceSlug"], where: { conferenceSlug: { not: null } }, _count: { _all: true }, orderBy: { conference: "asc" } });
  const groups = ["NJCAA", "CCCAA", "NWAC"].map((a) => ({ a, rows: rows.filter((r) => r.association === a).sort((x, y) => (x.conference || "").localeCompare(y.conference || "", undefined, { numeric: true })) }));
  return (
    <div className="wrap py-10 md:py-14">
      <header className="border-b border-ink pb-6">
        <p className="eyebrow">Browse</p>
        <h1 className="h-display mt-3 text-5xl md:text-7xl">Conferences <span className="italic">&amp; regions</span></h1>
      </header>
      <div className="mt-10 grid gap-10 md:grid-cols-3">
        {groups.map((g) => (
          <section key={g.a}>
            <h2 className="border-t border-ink pt-3 font-serif text-2xl">{g.a}</h2>
            <ul className="mt-2 divide-y divide-line">
              {g.rows.map((r) => (
                <li key={r.conferenceSlug}><Link href={`/conferences/${r.conferenceSlug}`} className="flex items-baseline justify-between gap-3 py-2.5 hover:text-field">
                  <span>{r.conference}</span><span className="num shrink-0 text-xs text-ink-3">{r._count._all}</span></Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
