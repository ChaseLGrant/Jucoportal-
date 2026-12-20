import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { STATES, stateSlug, REGIONS } from "@/lib/geo";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "JUCO athletics by state: programs, athletes & coach contacts",
  description: "Browse junior college programs and athletes in every sport by state. Every state page lists each JUCO program's head coach phone and email.",
  alternates: { canonical: "/states" },
};
export default async function StatesIndex() {
  const rows = await prisma.program.groupBy({ by: ["state"], _count: { _all: true } });
  const players = await prisma.player.findMany({ where: { published: true }, select: { program: { select: { state: true } } } });
  const pc: Record<string, number> = {};
  players.forEach((p) => { const s = p.program?.state; if (s) pc[s] = (pc[s] || 0) + 1; });
  const count = Object.fromEntries(rows.map((r) => [r.state, r._count._all]));
  return (
    <div className="wrap py-10 md:py-14">
      <header className="border-b border-ink pb-6">
        <p className="eyebrow">Browse</p>
        <h1 className="h-display mt-3 text-5xl md:text-7xl">JUCO athletics, <span className="italic">state by state</span></h1>
      </header>
      <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
        {Object.entries(REGIONS).map(([region, states]) => (
          <section key={region}>
            <h2 className="border-t border-ink pt-3 font-display font-bold text-2xl">{region}</h2>
            <ul className="mt-2 divide-y divide-line">
              {states.filter((s) => count[s]).map((s) => (
                <li key={s}><Link href={`/states/${stateSlug(s)}`} className="flex items-baseline justify-between py-2.5 hover:text-field">
                  <span className="text-[16px]">{STATES[s]}</span>
                  <span className="num text-xs text-ink-3">{count[s]} programs{pc[s] ? ` · ${pc[s]} athletes` : ""}</span></Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
