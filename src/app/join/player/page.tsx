import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PlayerSignup } from "@/components/auth-forms";
import { Photo } from "@/components/photo";
import { isSport } from "@/lib/sports";
export const metadata: Metadata = { title: "List yourself: free JUCO athlete recruiting profile", description: "JUCO athletes in every sport: create a free recruiting profile in two minutes. Four-year coaches search by sport, position, stats, measurables and transfer year.", alternates: { canonical: "/join/player" } };
export default async function JoinPlayer({ searchParams }: { searchParams: Promise<{ program?: string; sport?: string }> }) {
  const sp = await searchParams; const slug = sp.program; const sport = isSport(sp.sport) ? sp.sport : undefined;
  const p = slug ? await prisma.program.findUnique({ where: { slug }, select: { id: true, schoolSlug: true, school: true, state: true, association: true } }) : null;
  return (
    <div className="relative bg-field">
      <div className="absolute inset-0 hidden lg:block" aria-hidden><Photo k="baseball-pitcher" priority /></div>
      <div className="photo-wash hidden lg:block" />
      <div className="wrap relative grid gap-10 py-10 md:py-14 lg:grid-cols-[1fr_520px] lg:items-start lg:py-20">
        <div className="text-white lg:pt-6">
          <p className="eyebrow-light">For JUCO athletes · every sport · free</p>
          <h1 className="h-display mt-3 text-[clamp(44px,6vw,80px)]">Get in front of <span className="italic text-gold">four-year</span> coaches.</h1>
          <ul className="mt-6 hidden space-y-3 text-[17px] text-white/85 lg:block">
            <li>Two steps, about two minutes.</li>
            <li>Coaches search by sport, position and transfer year.</li>
            <li>Only signed-in college coaches see your email.</li>
            <li>Hide or show your profile with one switch.</li>
          </ul>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-2xl sm:p-8">
          <PlayerSignup initialSport={sport} initialSchool={p ? { id: p.id, slug: p.schoolSlug, school: p.school, state: p.state, division: p.association } : null} />
          <p className="mt-6 border-t border-line pt-4 text-center text-[14px] text-ink-3">Already listed? <Link href="/login" className="link">Sign in</Link> · Coach? <Link href="/join/coach" className="link">Coach sign-up</Link></p>
        </div>
      </div>
    </div>
  );
}
