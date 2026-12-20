import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { SPORT_LIST } from "@/lib/sports";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "JUCO recruiting by sport: every junior college sport",
  description: "Browse JUCO athletes and coach contacts by sport: baseball, softball, football, men's and women's basketball and soccer, volleyball, track & field, wrestling and more.",
  alternates: { canonical: "/sports" },
};
export default async function SportsIndex() {
  const [players, programs] = await Promise.all([
    prisma.player.groupBy({ by: ["sport"], where: { published: true }, _count: { _all: true } }),
    prisma.program.groupBy({ by: ["sport"], _count: { _all: true } }),
  ]);
  const n = (rows: { sport: string; _count: { _all: number } }[], s: string) => rows.find((r) => r.sport === s)?._count._all || 0;
  return (
    <div className="wrap py-10 md:py-14">
      <header className="border-b border-ink pb-6">
        <p className="eyebrow">Browse by sport</p>
        <h1 className="h-display mt-3 text-5xl md:text-7xl">Every JUCO sport. <span className="italic">One portal.</span></h1>
        <p className="mt-4 max-w-2xl text-ink-2">Pick a sport to see its athletes on the board, the head coaches&rsquo; direct lines, and pages by state, level and conference.</p>
      </header>
      <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {SPORT_LIST.map((s) => (
          <li key={s.slug} className="bg-[#FBF9F4]">
            <Link href={`/${s.slug}`} className="group flex h-full flex-col justify-between gap-6 p-6 hover:bg-paper">
              <span className="font-display font-bold text-3xl leading-tight group-hover:text-field">{s.name}</span>
              <span className="font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">{[n(players, s.slug) ? `${n(players, s.slug)} ${s.athlete}${n(players, s.slug) === 1 ? "" : "s"}` : "Board open", n(programs, s.slug) ? `${n(programs, s.slug)} program${n(programs, s.slug) === 1 ? "" : "s"}` : null].filter(Boolean).join(" · ")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
