import type { Metadata } from "next";
import Link from "next/link";
import { siteCounts } from "@/lib/data";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "For college coaches: recruit JUCO transfers faster",
  description: "Four-year baseball coaches: search JUCO players by position, velo, exit velo, AVG, ERA, GPA and transfer year, shortlist them, and call their JUCO head coach in one tap. Free.",
  alternates: { canonical: "/for-coaches" },
};
export default async function ForCoaches() {
  const c = await siteCounts();
  return (
    <div>
      <section className="border-b border-ink">
        <div className="wrap py-14 md:py-20">
          <p className="eyebrow">For four-year coaches</p>
          <h1 className="h-display mt-4 max-w-5xl text-[clamp(44px,7.5vw,104px)]">Spend your time on the phone, <span className="italic">not on Google.</span></h1>
          <p className="mt-6 max-w-2xl text-lg text-ink-2">The JUCO Portal puts every listed junior college player&rsquo;s numbers, film and grades next to his JUCO head coach&rsquo;s direct line. Search it from your phone between innings.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/join/coach" className="btn-ink">Create a free coach account</Link><Link href="/players" className="btn-line">Search players now</Link></div>
        </div>
      </section>
      <section className="wrap grid gap-px py-14 md:grid-cols-3">
        {[["Search the way you scout", "Position, region, state, level, transfer year, fastball velo, exit velo, AVG, ERA and GPA. Filters stack."],
          ["Every coach's direct line", `${c.withContacts} of ${c.programs} JUCO head coaches with an email or phone from their official athletics site. One tap to call.`],
          ["Your board, your notes", "Save players to a private board, jot what you saw, and see players' own phone and email once you're signed in."]].map(([t, d], i) => (
          <div key={t} className="border-t border-ink pt-5 md:pr-10">
            <p className="font-serif text-5xl italic text-clay">{i + 1}</p>
            <h2 className="mt-3 font-serif text-3xl">{t}</h2>
            <p className="mt-2 text-ink-2">{d}</p>
          </div>
        ))}
      </section>
      <section className="wrap pb-10">
        <div className="rounded-3xl bg-field p-8 text-paper md:p-12">
          <p className="h-display text-4xl md:text-5xl">Free for coaches. No contracts, no seats, no sales call.</p>
          <Link href="/join/coach" className="btn mt-8 bg-paper text-ink hover:bg-white">Get started</Link>
        </div>
      </section>
    </div>
  );
}
