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
    <div>
      <header className="bg-field text-white"><div className="wrap py-12 md:py-16">
        <p className="eyebrow-light">Browse by sport</p>
        <h1 className="h-display mt-3 text-[clamp(46px,7vw,92px)]">Every JUCO sport. <span className="italic text-gold">One portal.</span></h1>
        <p className="mt-4 max-w-2xl text-[17px] text-white/80">Pick a sport to see its athletes on the board, the head coaches&rsquo; direct lines, and pages by state, level and conference.</p>
      </div></header>
      <div className="wrap py-12 md:py-16"><ul className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {SPORT_LIST.map((s) => (
          <li key={s.slug} className="bg-white">
            <Link href={`/${s.slug}`} className="group flex h-full flex-col justify-between gap-6 p-6 hover:bg-paper-2">
              <span className="font-display text-3xl font-extrabold uppercase leading-none group-hover:text-field">{s.name}</span>
              <span className="font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">{[n(players, s.slug) ? `${n(players, s.slug)} ${s.athlete}${n(players, s.slug) === 1 ? "" : "s"}` : "Board open", n(programs, s.slug) ? `${n(programs, s.slug)} program${n(programs, s.slug) === 1 ? "" : "s"}` : null].filter(Boolean).join(" · ")}</span>
            </Link>
          </li>
        ))}
      </ul></div>
    </div>
  );
}
