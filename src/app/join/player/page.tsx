import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { PlayerSignup } from "@/components/auth-forms";
export const metadata: Metadata = { title: "List yourself: JUCO baseball player profile", description: "JUCO baseball players: create a free recruiting profile in two minutes. Four-year coaches search by position, stats, velo and transfer year.", alternates: { canonical: "/join/player" } };
export default async function JoinPlayer({ searchParams }: { searchParams: Promise<{ program?: string }> }) {
  const slug = (await searchParams).program;
  const p = slug ? await prisma.program.findUnique({ where: { slug }, select: { id: true, school: true, state: true, division: true } }) : null;
  return (
    <div className="wrap grid gap-12 py-12 md:grid-cols-[1fr_1.1fr] md:py-16">
      <div>
        <p className="eyebrow">For JUCO players · ~2 minutes</p>
        <h1 className="h-display mt-3 text-5xl md:text-6xl">Put yourself in front of <span className="italic">four-year coaches.</span></h1>
        <ul className="mt-8 space-y-3 border-t border-line pt-6 text-ink-2">
          <li>— Free. No paid tiers for players, ever.</li>
          <li>— Coaches search by position, velo, exit velo, AVG, ERA, GPA and transfer year.</li>
          <li>— Your head coach&rsquo;s contact sits next to your profile, so recruiters can verify fast.</li>
          <li>— Your phone and email are only visible to signed-in college coaches.</li>
        </ul>
      </div>
      <div className="card p-6 md:p-8"><PlayerSignup initialSchool={p ? { id: p.id, school: p.school, state: p.state, division: p.division } : null} /></div>
    </div>
  );
}
