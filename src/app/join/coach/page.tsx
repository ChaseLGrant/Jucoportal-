import type { Metadata } from "next";
import Link from "next/link";
import { CoachSignup } from "@/components/auth-forms";
export const metadata: Metadata = { title: "College coaches: free JUCO recruiting account", description: "Four-year college coaches in every sport: search JUCO transfers, build a shortlist, and contact athletes and their JUCO coaches. Free.", alternates: { canonical: "/join/coach" } };
export default async function JoinCoach({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const n = (await searchParams).next;
  return (
    <div className="wrap grid gap-12 py-12 md:grid-cols-[1fr_1.1fr] md:py-16">
      <div>
        <p className="eyebrow">For four-year coaches · free</p>
        <h1 className="h-display mt-3 text-5xl md:text-6xl">Your JUCO board, <span className="italic">one call away.</span></h1>
        <ul className="mt-8 space-y-3 border-t border-line pt-6 text-ink-2">
          <li>— Every listed player&rsquo;s stats, measurables, video and grades.</li>
          <li>— Players&rsquo; direct phone and email, plus their JUCO head coach&rsquo;s line.</li>
          <li>— Save a shortlist with notes. Works on your phone from the sideline.</li>
        </ul>
        <p className="mt-6 text-sm text-ink-3">Already have an account? <Link href="/login" className="link">Sign in</Link></p>
      </div>
      <div className="card p-6 md:p-8"><CoachSignup next={n && n.startsWith("/") ? n : undefined} /></div>
    </div>
  );
}
