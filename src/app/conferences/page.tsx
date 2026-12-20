import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { SPORT_LIST } from "@/lib/sports";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "JUCO conferences & NJCAA regions by sport",
  description: "NJCAA regions and CCCAA/NWAC conferences in junior college athletics, by sport, with programs, athletes and head coach contacts.",
  alternates: { canonical: "/conferences" },
};
export default async function ConfIndex() {
  const rows = await prisma.program.groupBy({ by: ["sport", "association", "conference", "conferenceSlug"], where: { conferenceSlug: { not: null } }, _count: { _all: true }, orderBy: { conference: "asc" } });
  const sports = SPORT_LIST.filter((s) => rows.some((r) => r.sport === s.slug));
  return (
    <div className="wrap py-10 md:py-14">
      <header className="border-b border-ink pb-6">
        <p className="eyebrow">Browse</p>
        <h1 className="h-display mt-3 text-5xl md:text-7xl">Conferences <span className="italic">&amp; regions</span></h1>
      </header>
      {sports.map((s) => {
        const groups = ["NJCAA", "CCCAA", "NWAC"].map((a) => ({ a, rows: rows.filter((r) => r.sport === s.slug && r.association === a).sort((x, y) => (x.conference || "").localeCompare(y.conference || "", undefined, { numeric: true })) })).filter((g) => g.rows.length);
        return (
          <section key={s.slug} className="mt-12">
            <h2 className="h-display text-4xl"><Link href={`/${s.slug}`} className="hover:text-field">{s.name}</Link></h2>
            <div className="mt-4 grid gap-10 md:grid-cols-3">
              {groups.map((g) => (
                <div key={g.a}>
                  <h3 className="border-t border-ink pt-3 font-display font-bold text-2xl">{g.a}</h3>
                  <ul className="mt-2 divide-y divide-line">
                    {g.rows.map((r) => (
                      <li key={r.conferenceSlug}><Link href={`/${s.slug}/conference/${r.conferenceSlug}`} className="flex items-baseline justify-between gap-3 py-2.5 hover:text-field">
                        <span>{r.conference}</span><span className="num shrink-0 text-xs text-ink-3">{r._count._all}</span></Link></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        );
      })}
      <p className="mt-12 text-sm text-ink-3">Conference pages for more sports appear as their coach directories are added.</p>
    </div>
  );
}
