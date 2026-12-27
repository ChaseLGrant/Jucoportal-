import type { Metadata } from "next";
import Link from "next/link";
import { CoachSignup } from "@/components/auth-forms";
import { Photo } from "@/components/photo";
export const metadata: Metadata = { title: "College coaches: free JUCO recruiting account", description: "Four-year college coaches in every sport: search JUCO transfers, build a shortlist, and contact athletes and their JUCO coaches. Free.", alternates: { canonical: "/join/coach" } };
export default async function JoinCoach({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const n = (await searchParams).next;
  return (
    <div className="relative bg-field">
      <div className="absolute inset-0 hidden lg:block" aria-hidden><Photo k="football-team" priority /></div>
      <div className="photo-wash hidden lg:block" />
      <div className="wrap relative grid gap-10 py-10 md:py-14 lg:grid-cols-[1fr_520px] lg:items-start lg:py-20">
        <div className="text-white lg:pt-6">
          <p className="eyebrow-light">For four-year college coaches · free</p>
          <h1 className="h-display mt-3 text-[clamp(44px,6vw,80px)]">Your JUCO board, <span className="italic text-gold">one call away.</span></h1>
          <ul className="mt-6 hidden space-y-3 text-[17px] text-white/85 lg:block">
            <li>One step. No credit card.</li>
            <li>Every listed athlete&rsquo;s numbers, film and grades.</li>
            <li>Athletes&rsquo; direct contact plus their JUCO coach&rsquo;s line.</li>
            <li>A private board with notes, on your phone.</li>
          </ul>
        </div>
        <div className="rounded-xl bg-white p-5 shadow-2xl sm:p-8">
          <CoachSignup next={n && n.startsWith("/") ? n : undefined} />
          <p className="mt-6 border-t border-line pt-4 text-center text-[14px] text-ink-3">Have an account? <Link href="/login" className="link">Sign in</Link> · Athlete? <Link href="/join/player" className="link">List yourself</Link></p>
        </div>
      </div>
    </div>
  );
}
