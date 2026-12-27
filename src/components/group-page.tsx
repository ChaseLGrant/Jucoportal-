import Link from "next/link";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, programCardSelect, schoolHref } from "@/lib/data";
import { ProgramTable } from "./program-table";
import { ProgramDirectory } from "./program-directory";
import { PlayerCard } from "./player-card";
import { JsonLd } from "./json-ld";
import { abs } from "@/lib/site";
import type { SportDef } from "@/lib/sports";

export async function GroupPage({ kicker, h1, intro, path, where, crumbs, related, sport }: {
  sport?: SportDef; kicker: string; h1: React.ReactNode; intro: string; path: string; where: Prisma.ProgramWhereInput;
  crumbs: { name: string; href: string }[]; related?: { href: string; label: string }[];
}) {
  const pw: Prisma.ProgramWhereInput = sport ? { ...where, sport: sport.slug } : where;
  const [programs, players] = await Promise.all([
    prisma.program.findMany({ where: pw, select: programCardSelect, orderBy: [{ school: "asc" }, { sport: "asc" }] }),
    prisma.player.findMany({ where: { published: true, ...(sport ? { sport: sport.slug } : {}), program: pw }, select: publicPlayerSelect, orderBy: [{ featured: "desc" }, { updatedAt: "desc" }], take: 30 }),
  ]);
  const noun = sport ? `${sport.noun} ${sport.athlete}s` : "athletes";
  const withC = programs.filter((p) => p.headCoachEmail || p.headCoachPhone).length;
  return (
    <div>
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "CollectionPage", name: typeof h1 === "string" ? h1 : kicker, url: abs(path), description: intro,
          mainEntity: { "@type": "ItemList", numberOfItems: programs.length, itemListElement: programs.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(schoolHref(p, p.sport)), name: `${p.school} ${sport ? sport.name : ""}`.trim() })) } },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [...crumbs, { name: kicker, href: path }].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.href) })) },
      ]} />
      <header className="bg-field text-white"><div className="wrap py-10 md:py-14">
      <nav className="font-display text-[14px] font-semibold uppercase tracking-label text-white/65" aria-label="Breadcrumb">
        {crumbs.map((c, i) => <span key={c.href}>{i > 0 && " / "}<Link href={c.href} className="hover:text-white">{c.name}</Link></span>)}
      </nav>
        <p className="eyebrow-light mt-6">{kicker}</p>
        <h1 className="h-display mt-3 text-[clamp(40px,6.5vw,84px)]">{h1}</h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-white/80">{intro}</p>
        <div className="mt-6 flex flex-wrap gap-8">
          <Stat n={programs.length} l={sport ? "programs" : "sport programs"} /><Stat n={withC} l="with coach contact" /><Stat n={players.length} l={`${sport ? sport.athlete : "athlete"}s listed`} />
        </div>
      </div></header>
      <div className="wrap pb-16">
      <section className="mt-12">
        <h2 className="font-display text-[34px] font-extrabold uppercase leading-none">{sport ? `${sport.name} ${sport.athlete}s` : "Athletes"} available to transfer</h2>
        {players.length ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{players.map((p) => <PlayerCard key={p.id} p={p} showSport={!sport} />)}</div>
        ) : (
          <div className="mt-6 flex flex-col gap-4 rounded-xl bg-paper-2 p-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-ink-2">No {noun} from these programs have listed yet. Coaches: the head coach contacts below are the fastest way to ask who&rsquo;s moving on.</p>
            <Link href={`/join/player${sport ? `?sport=${sport.slug}` : ""}`} className="btn-ink shrink-0">Athletes: list free</Link>
          </div>
        )}
      </section>
      <section className="mt-14">
        <h2 className="font-display text-[34px] font-extrabold uppercase leading-none">Programs &amp; head coach contacts</h2>
        <div className="mt-6">{programs.length ? (sport ? <ProgramTable programs={programs} /> : <ProgramDirectory programs={programs} />) : <p className="rounded-xl bg-paper-2 p-8 text-ink-2">{sport ? `The ${sport.noun} coach directory here is being built from official athletics sites.` : "No programs yet."} Every school is in the <Link href="/programs" className="link">full directory</Link>.</p>}</div>
      </section>
      {related && related.length > 0 && (
        <section className="mt-12 border-t border-line pt-6">
          <p className="eyebrow">Related</p>
          <div className="mt-3 flex flex-wrap gap-2">{related.map((r) => <Link key={r.href} href={r.href} className="chip !text-[12px] hover:border-ink">{r.label}</Link>)}</div>
        </section>
      )}
      </div>
    </div>
  );
}
function Stat({ n, l }: { n: number; l: string }) {
  return <div><p className="num text-4xl text-gold">{n}</p><p className="text-sm text-white/70">{l}</p></div>;
}
