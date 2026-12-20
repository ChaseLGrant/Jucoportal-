import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ProgramDirectory } from "@/components/program-directory";
import { JsonLd } from "@/components/json-ld";
import { abs } from "@/lib/site";
import { SPORT_LIST } from "@/lib/sports";
import { schoolHref } from "@/lib/data";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "JUCO athletics directory: head coach phone & email by sport",
  description: "Junior college programs across the NJCAA, CCCAA and NWAC with each sport's head coach name, email and phone, conference and state, read from official athletics sites.",
  alternates: { canonical: "/programs" },
};

export default async function ProgramsPage() {
  const programs = await prisma.program.findMany({ select: { id: true, slug: true, schoolSlug: true, sport: true, school: true, city: true, state: true, division: true, conference: true, headCoachName: true, headCoachEmail: true, headCoachPhone: true, athleticsPhone: true }, orderBy: [{ school: "asc" }, { sport: "asc" }] });
  const withC = programs.filter((p) => p.headCoachEmail || p.headCoachPhone).length;
  const schools = new Set(programs.map((p) => p.schoolSlug)).size;
  const bySport = SPORT_LIST.map((s) => ({ s, n: programs.filter((p) => p.sport === s.slug).length })).filter((x) => x.n);
  return (
    <div className="wrap py-10 md:py-14">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "JUCO athletics program directory", url: abs("/programs"),
        mainEntity: { "@type": "ItemList", numberOfItems: schools, itemListElement: programs.slice(0, 100).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(schoolHref(p)), name: p.school })) } }} />
      <header className="border-b border-ink pb-6">
        <p className="eyebrow">The directory · All sports</p>
        <h1 className="h-display mt-3 text-5xl md:text-7xl">Every JUCO program. <span className="italic">Every coach&rsquo;s line.</span></h1>
        <p className="mt-4 max-w-2xl text-ink-2">{schools} junior colleges and {programs.length} sport programs across the NJCAA, CCCAA and NWAC; {withC} with the head coach&rsquo;s direct email or phone. Contacts are read from each college&rsquo;s official athletics site, and every program page links its source. More sports&rsquo; coaching staffs are being added.</p>
        <div className="mt-5 flex flex-wrap gap-2">{bySport.map(({ s, n }) => <Link key={s.slug} href={`/${s.slug}`} className="chip hover:border-ink">{s.name} <span className="num ml-1 text-ink-3">{n}</span></Link>)}</div>
      </header>
      <ProgramDirectory programs={programs} />
    </div>
  );
}
