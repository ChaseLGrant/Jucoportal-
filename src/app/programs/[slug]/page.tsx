import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, programCardSelect } from "@/lib/data";
import { STATES, stateSlug } from "@/lib/geo";
import { abs } from "@/lib/site";
import { telHref } from "@/components/contact";
import { PlayerCard } from "@/components/player-card";
import { ProgramTable } from "@/components/program-table";
import { ReportChange } from "@/components/report-change";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 3600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }

const getProgram = cache((slug: string) => prisma.program.findUnique({ where: { slug } }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProgram((await params).slug);
  if (!p) return { title: "Program not found", robots: { index: false } };
  const title = `${p.school} Baseball: Head Coach ${p.headCoachName ? p.headCoachName + " " : ""}Contact & Players`;
  const description = `${p.school} (${p.division}${p.conference && !p.conference.startsWith(p.division) ? `, ${p.conference}` : ""}${p.state ? `, ${STATES[p.state] || p.state}` : ""}) JUCO baseball.${p.headCoachName ? ` Head coach ${p.headCoachName}` : ""}${p.headCoachEmail || p.headCoachPhone ? ": direct email and phone" : ""}, plus players available to transfer.`;
  return { title, description, alternates: { canonical: `/programs/${p.slug}` }, openGraph: { title, description, url: abs(`/programs/${p.slug}`) } };
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProgram((await params).slug);
  if (!p) notFound();
  const [players, neighbors] = await Promise.all([
    prisma.player.findMany({ where: { programId: p.id, published: true }, select: publicPlayerSelect, orderBy: { updatedAt: "desc" } }),
    prisma.program.findMany({ where: { id: { not: p.id }, OR: [{ conferenceSlug: p.conferenceSlug || "__" }, { state: p.state || "__" }] }, select: programCardSelect, orderBy: { school: "asc" }, take: 12 }),
  ]);
  const phone = p.headCoachPhone || p.athleticsPhone;
  const checked = p.coachCheckedAt ? new Date(p.coachCheckedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles" }) : null;
  return (
    <article>
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "SportsTeam", name: `${p.school} Baseball`, sport: "Baseball", url: abs(`/programs/${p.slug}`),
          ...(p.logoUrl ? { logo: p.logoUrl } : {}),
          memberOf: [{ "@type": "SportsOrganization", name: p.association }, ...(p.conference ? [{ "@type": "SportsOrganization", name: p.conference }] : [])],
          parentOrganization: { "@type": "CollegeOrUniversity", name: p.school, ...(p.website ? { url: p.website } : {}),
            ...(p.city || p.state ? { address: { "@type": "PostalAddress", addressLocality: p.city || undefined, addressRegion: p.state || undefined, addressCountry: p.state === "BC" ? "CA" : "US" } } : {}) },
          ...(p.headCoachName ? { coach: { "@type": "Person", name: p.headCoachName, jobTitle: p.headCoachTitle || "Head Baseball Coach", ...(p.headCoachEmail ? { email: p.headCoachEmail } : {}), ...(p.headCoachPhone ? { telephone: p.headCoachPhone } : {}) } } : {}),
          ...(players.length ? { athlete: players.map((x) => ({ "@type": "Person", name: `${x.firstName} ${x.lastName}`, url: abs(`/players/${x.slug}`) })) } : {}) },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Programs", item: abs("/programs") },
          ...(p.state ? [{ "@type": "ListItem", position: 2, name: STATES[p.state] || p.state, item: abs(`/states/${stateSlug(p.state)}`) }] : []),
          { "@type": "ListItem", position: p.state ? 3 : 2, name: p.school, item: abs(`/programs/${p.slug}`) }] },
      ]} />
      <header className="border-b border-ink">
        <div className="wrap py-8 md:py-12">
          <nav className="font-mono text-[11px] uppercase tracking-wider text-ink-3" aria-label="Breadcrumb">
            <Link href="/programs" className="hover:text-ink">Programs</Link>
            {p.state && <> / <Link href={`/states/${stateSlug(p.state)}`} className="hover:text-ink">{STATES[p.state] || p.state}</Link></>}
          </nav>
          <div className="mt-6 grid gap-10 md:grid-cols-[1.3fr_1fr]">
            <div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/levels/${p.division.toLowerCase().replace(/ /g, "-")}`} className="chip hover:border-ink">{p.division}</Link>
                {p.conference && p.conferenceSlug && <Link href={`/conferences/${p.conferenceSlug}`} className="chip hover:border-ink">{p.conference}</Link>}
              </div>
              <h1 className="h-display mt-4 text-[clamp(40px,6.5vw,88px)]">{p.school}</h1>
              <p className="mt-3 text-lg text-ink-2">Baseball{p.nickname ? ` · ${p.nickname}` : ""}{p.city || p.state ? ` · ${[p.city, p.state].filter(Boolean).join(", ")}` : ""}</p>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {p.athleticsUrl && <a href={p.athleticsUrl} target="_blank" rel="noopener" className="link">Official athletics site ↗</a>}
                {p.website && <a href={p.website} target="_blank" rel="noopener" className="link">College website ↗</a>}
              </div>
            </div>
            <div className="rounded-2xl bg-field p-6 text-paper md:p-8">
              <p className="eyebrow !text-paper/60">Head baseball coach</p>
              {p.headCoachName ? (
                <>
                  <p className="mt-2 font-serif text-4xl leading-tight">{p.headCoachName}</p>
                  {p.headCoachTitle && <p className="mt-1 text-paper/70">{p.headCoachTitle}</p>}
                  <dl className="mt-5 space-y-1.5 font-mono text-[14px]">
                    {p.headCoachPhone && <div className="flex gap-3"><dt className="w-14 text-paper/50">Phone</dt><dd>{p.headCoachPhone}</dd></div>}
                    {p.headCoachEmail && <div className="flex gap-3"><dt className="w-14 text-paper/50">Email</dt><dd className="break-all">{p.headCoachEmail}</dd></div>}
                    {!p.headCoachPhone && p.athleticsPhone && <div className="flex gap-3"><dt className="w-14 text-paper/50">Office</dt><dd>{p.athleticsPhone}</dd></div>}
                  </dl>
                </>
              ) : <p className="mt-2 font-serif text-2xl leading-snug">Not listed on the official athletics site yet.</p>}
              <div className="mt-6 flex flex-wrap gap-2">
                {phone && <a href={telHref(phone)} className="btn bg-paper text-ink hover:bg-white">Call {p.headCoachPhone ? "coach" : "athletics office"}</a>}
                {p.headCoachEmail && <a href={`mailto:${p.headCoachEmail}`} className="btn border border-paper/50 text-paper hover:bg-paper hover:text-ink">Email coach</a>}
              </div>
              <p className="mt-6 text-[12px] leading-relaxed text-paper/55">
                {p.coachSourceUrl ? <>Source: <a href={p.coachSourceUrl} target="_blank" rel="noopener nofollow" className="underline">official staff page</a>{checked ? `, checked ${checked}` : ""}. </> : null}
                Coaching staffs change.
              </p>
              <div className="mt-2"><ReportChange programId={p.id} /></div>
            </div>
          </div>
        </div>
      </header>

      <section className="wrap py-12">
        <div className="border-t border-ink pt-5">
          <p className="eyebrow">On the portal</p>
          <h2 className="h-display mt-2 text-4xl">{p.school} players</h2>
        </div>
        {players.length ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{players.map((x) => <PlayerCard key={x.id} p={x} />)}</div>
        ) : (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-dashed border-ink/30 p-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-ink-2">No {p.school} players have listed yet. Play here? Get on the board in two minutes.</p>
            <Link href={`/join/player?program=${p.slug}`} className="btn-ink shrink-0">List yourself</Link>
          </div>
        )}
      </section>

      {neighbors.length > 0 && (
        <section className="wrap pb-6">
          <div className="border-t border-ink pt-5">
            <p className="eyebrow">Nearby</p>
            <h2 className="h-display mt-2 text-4xl">More programs {p.conference ? `in ${p.conference}` : p.state ? `in ${STATES[p.state]}` : ""}</h2>
          </div>
          <div className="mt-6"><ProgramTable programs={neighbors} /></div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {p.state && <Link className="link" href={`/states/${stateSlug(p.state)}`}>All JUCO baseball in {STATES[p.state]}</Link>}
            {p.conferenceSlug && <Link className="link" href={`/conferences/${p.conferenceSlug}`}>{p.conference} JUCO baseball</Link>}
            <Link className="link" href={`/levels/${p.division.toLowerCase().replace(/ /g, "-")}`}>{p.division} programs</Link>
          </div>
        </section>
      )}
    </article>
  );
}
