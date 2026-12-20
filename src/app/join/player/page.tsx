import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PlayerSignup } from "@/components/auth-forms";
import { isSport } from "@/lib/sports";
export const metadata: Metadata = { title: "List yourself: free JUCO athlete recruiting profile", description: "JUCO athletes in every sport: create a free recruiting profile in two minutes. Four-year coaches search by sport, position, stats, measurables and transfer year.", alternates: { canonical: "/join/player" } };
export default async function JoinPlayer({ searchParams }: { searchParams: Promise<{ program?: string; sport?: string }> }) {
  const sp = await searchParams; const slug = sp.program; const sport = isSport(sp.sport) ? sp.sport : undefined;
  const p = slug ? await prisma.program.findUnique({ where: { slug }, select: { id: true, school: true, state: true, association: true } }) : null;
  return (
    <div className="wrap grid gap-12 py-12 md:grid-cols-[1fr_1.1fr] md:py-16">
      <div>
        <p className="eyebrow">For JUCO athletes · every sport · ~2 minutes</p>
        <h1 className="h-display mt-3 text-5xl md:text-6xl">Put yourself in front of <span className="italic"><span className="whitespace-nowrap">four-year</span> coaches.</span></h1>
        <ul className="mt-8 space-y-3 border-t border-line pt-6 text-ink-2">
          <li>— Free. No paid tiers for players, ever.</li>
          <li>— Coaches search by sport, position, the numbers your sport is judged on, GPA and transfer year.</li>
          <li>— Your head coach&rsquo;s contact sits next to your profile, so recruiters can verify fast.</li>
          <li>— Your phone and email are only visible to signed-in college coaches.</li>
        </ul>
      </div>
      <div className="card p-6 md:p-8"><PlayerSignup initialSport={sport} initialSchool={p ? { id: p.id, school: p.school, state: p.state, division: p.association } : null} /></div>
    </div>
  );
}
