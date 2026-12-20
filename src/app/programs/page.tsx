import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { ProgramDirectory } from "@/components/program-directory";
import { JsonLd } from "@/components/json-ld";
import { abs } from "@/lib/site";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "JUCO baseball program directory: head coach phone & email",
  description: "Every NJCAA, CCCAA and NWAC junior college baseball program with the head coach's name, email and phone, conference and state, read from official athletics sites.",
  alternates: { canonical: "/programs" },
};

export default async function ProgramsPage() {
  const programs = await prisma.program.findMany({ where: { sport: "baseball" }, select: { id: true, slug: true, school: true, city: true, state: true, division: true, conference: true, headCoachName: true, headCoachEmail: true, headCoachPhone: true, athleticsPhone: true }, orderBy: [{ school: "asc" }] });
  const withC = programs.filter((p) => p.headCoachEmail || p.headCoachPhone).length;
  return (
    <div className="wrap py-10 md:py-14">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: "JUCO baseball program directory", url: abs("/programs"),
        mainEntity: { "@type": "ItemList", numberOfItems: programs.length, itemListElement: programs.slice(0, 100).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/programs/${p.slug}`), name: p.school })) } }} />
      <header className="border-b border-ink pb-6">
        <p className="eyebrow">The directory · Baseball</p>
        <h1 className="h-display mt-3 text-5xl md:text-7xl">Every JUCO program. <span className="italic">Every coach&rsquo;s line.</span></h1>
        <p className="mt-4 max-w-2xl text-ink-2">{programs.length} junior college baseball programs across the NJCAA, CCCAA and NWAC; {withC} with the head coach&rsquo;s direct email or phone. Contacts are read from each college&rsquo;s official athletics site, and every program page links its source.</p>
      </header>
      <ProgramDirectory programs={programs} />
    </div>
  );
}
