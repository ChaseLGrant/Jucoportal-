import type { Metadata } from "next";
export const metadata: Metadata = { title: "About, data sources & terms", description: "How JUCO Portal builds its JUCO athletics directory, how to correct a listing, and the terms for athletes and coaches.", alternates: { canonical: "/about" } };
export default function About() {
  return (
    <div className="wrap max-w-3xl py-14">
      <p className="eyebrow">About</p>
      <h1 className="h-display mt-3 text-5xl md:text-6xl">How the portal <span className="italic">works</span></h1>
      <div className="mt-10 space-y-10 text-[17px] leading-relaxed text-ink-2">
        <section><h2 className="font-display font-bold text-3xl text-ink">What it is</h2>
          <p className="mt-3">JUCO Portal is a free board where junior college athletes in every sport, from baseball and football to basketball, soccer, volleyball, track &amp; field and wrestling, list themselves for four-year programs, and where college coaches search them. It works like the NCAA transfer portal, built for JUCO.</p></section>
        <section id="sources"><h2 className="font-display font-bold text-3xl text-ink">Where the directory comes from</h2>
          <p className="mt-3">Which sports each college sponsors comes from the public NJCAA 2026-27 team lists for every sport, the 3C2A (CCCAA) and NWAC standings, and each college&rsquo;s own athletics site. A school page only shows the sports that school offers. Head coach names, emails and phone numbers are read from each college&rsquo;s official athletics staff page, and every program page links the page it came from. When we can&rsquo;t find a contact on an official page, we leave it blank rather than guess.</p></section>
        <section id="corrections"><h2 className="font-display font-bold text-3xl text-ink">Corrections</h2>
          <p className="mt-3">Coaching staffs change. If a listing is out of date, use the “Report a change” form on that program’s page. Every report is reviewed by hand before anything changes.</p></section>
        <section id="privacy"><h2 className="font-display font-bold text-3xl text-ink">Player privacy</h2>
          <p className="mt-3">Athletes choose what to share. An athlete&rsquo;s own phone number and email are shown only to signed-in college coaches. Athletes can hide or delete their profile from their dashboard at any time.</p></section>
        <section id="terms"><h2 className="font-display font-bold text-3xl text-ink">Terms</h2>
          <p className="mt-3">Athletes are responsible for the accuracy of what they post, and must follow their association&rsquo;s recruiting and transfer rules. Coaches agree to use contact information only for recruiting and to follow NCAA, NAIA and NJCAA contact rules. We may remove any profile or account that misuses the portal. JUCO Portal is not affiliated with the NJCAA, CCCAA or NWAC.</p></section>
      </div>
    </div>
  );
}
