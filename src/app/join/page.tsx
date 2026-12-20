import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Join free: JUCO athletes and college coaches", description: "Create a free JUCO Portal account. JUCO athletes in every sport list in two minutes; four-year college coaches search, shortlist and contact athletes free.", alternates: { canonical: "/join" } };
export default function Join() {
  return (
    <div className="wrap py-14 md:py-20">
      <p className="eyebrow">Join free</p>
      <h1 className="h-display mt-3 text-5xl md:text-7xl">Which side of the call <span className="italic">are you on?</span></h1>
      <div className="mt-12 grid gap-5 md:grid-cols-2">
        <Link href="/join/player" className="group rounded-3xl bg-gold p-8 text-field transition hover:bg-gold-2 md:p-10">
          <p className="eyebrow !text-field/75">JUCO athlete · any sport</p>
          <p className="h-display mt-6 text-5xl">Get on the board.</p>
          <p className="mt-4 max-w-sm text-field/90">Two minutes to list. Add stats, video and grades later. Coaches see your profile and your coach&rsquo;s line.</p>
          <span className="mt-10 inline-block font-display text-[15px] font-semibold uppercase tracking-label">Create my profile →</span>
        </Link>
        <Link href="/join/coach" className="group rounded-3xl bg-field p-8 text-paper transition hover:bg-field-2 md:p-10">
          <p className="eyebrow !text-paper/70">Four-year college coach</p>
          <p className="h-display mt-6 text-5xl">Build your board.</p>
          <p className="mt-4 max-w-sm text-paper/85">Search every listed JUCO athlete in your sport, save a shortlist, and see athletes&rsquo; direct phone and email.</p>
          <span className="mt-10 inline-block font-display text-[15px] font-semibold uppercase tracking-label">Create coach account →</span>
        </Link>
      </div>
      <p className="mt-8 text-center text-sm text-ink-3">Already have an account? <Link href="/login" className="link">Sign in</Link></p>
    </div>
  );
}
