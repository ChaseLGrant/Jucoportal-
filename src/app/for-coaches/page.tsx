import type { Metadata } from "next";
import Link from "next/link";
import { siteCounts } from "@/lib/data";
import { Photo } from "@/components/photo";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "For college coaches: recruit JUCO transfers faster",
  description: "Four-year coaches in every sport: search JUCO athletes by sport, position, stats, measurables, GPA and transfer year, shortlist them, and call their JUCO head coach in one tap. Free.",
  alternates: { canonical: "/for-coaches" },
};
export default async function ForCoaches() {
  const c = await siteCounts();
  return (
    <div>
      <section className="relative overflow-hidden bg-field text-white">
        <div className="absolute inset-0" aria-hidden><Photo k="football-team" priority /></div>
        <div className="photo-wash" />
        <div className="wrap relative py-14 md:py-24">
          <p className="eyebrow-light">For four-year coaches</p>
          <h1 className="h-display mt-4 max-w-5xl text-[clamp(48px,7.5vw,104px)]">Spend your time on the phone, <span className="italic text-gold">not on Google.</span></h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-white/85 md:text-[19px]">JUCO Portal puts every listed junior college athlete&rsquo;s numbers, film and grades next to their JUCO head coach&rsquo;s direct line, in baseball, softball, football, basketball, soccer, volleyball, track &amp; field, wrestling and more. Search it from your phone on the road.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/join/coach" className="btn-gold">Create a free coach account <span aria-hidden>→</span></Link><Link href="/players" className="btn-white">Search athletes now</Link></div>
        </div>
      </section>
      <section className="wrap grid gap-10 py-16 md:grid-cols-3 md:gap-8 md:py-24">
        {[["Search the way you scout", "Sport, position, region, state, level, transfer year and the numbers your sport runs on: velo and AVG, 40 time, PPG, kills per set, race times. Filters stack."],
          ["Every coach's direct line", `${c.withContacts} JUCO head coaches with an email or phone from their official athletics site, and more sports being added. One tap to call.`],
          ["Your board, your notes", "Save athletes to a private board, jot what you saw, and see their own phone and email once you're signed in."]].map(([t, d], i) => (
          <div key={t} className="border-t-2 border-field pt-5">
            <p className="font-display text-6xl font-extrabold italic leading-none text-gold-ink">{i + 1}</p>
            <h2 className="mt-3 font-display text-[28px] font-extrabold uppercase leading-none">{t}</h2>
            <p className="mt-2 text-ink-2">{d}</p>
          </div>
        ))}
      </section>
      <section className="bg-gold">
        <div className="wrap flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-14">
          <p className="h-display max-w-[24ch] text-[34px] text-field md:text-[44px]">Free for coaches. No contracts, no seats, no sales call.</p>
          <Link href="/join/coach" className="btn-ink shrink-0">Get started <span aria-hidden>→</span></Link>
        </div>
      </section>
    </div>
  );
}
