import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, programCardSelect, schoolHref } from "@/lib/data";
import { STATES, stateSlug } from "@/lib/geo";
import { abs } from "@/lib/site";
import { SPORT_LIST, sportOf } from "@/lib/sports";
import { telHref } from "@/components/contact";
import { PlayerCard } from "@/components/player-card";
import { ProgramTable } from "@/components/program-table";
import { ReportChange } from "@/components/report-change";
import { JsonLd } from "@/components/json-ld";
import { SchoolLogo, hasLogo } from "@/components/school-logo";

export const revalidate = 3600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }

const ORDER = Object.fromEntries(SPORT_LIST.map((s, i) => [s.slug, i]));
/** All sport programs at one school (the URL slug is the school's slug). */
const getSchool = cache(async (slug: string) => {
  const rows = await prisma.program.findMany({ where: { schoolSlug: slug } });
  return rows.sort((a, b) => (ORDER[a.sport] ?? 99) - (ORDER[b.sport] ?? 99));
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const rows = await getSchool((await params).slug);
  if (!rows.length) return { title: "Program not found", robots: { index: false } };
  const p = rows[0];
  const sports = rows.map((r) => sportOf(r.sport).name);
  const one = rows.length === 1;
  const title = one
    ? `${p.school} ${sports[0]}: Head Coach ${p.headCoachName ? p.headCoachName + " " : ""}Contact & Players`
    : `${p.school} Athletics: ${sports.slice(0, 3).join(", ")}${sports.length > 3 ? " & more" : ""} Head Coach Contacts`;
  const description = `${p.school} (${p.association}${p.state ? `, ${STATES[p.state] || p.state}` : ""}) JUCO ${sports.join(", ").toLowerCase()}. Head coach names, direct email and phone from the official athletics site, plus athletes available to transfer.`;
  return { title, description, alternates: { canonical: `/programs/${p.schoolSlug}` }, openGraph: { title, description, url: abs(`/programs/${p.schoolSlug}`) } };
}

export default async function SchoolPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const rows = await getSchool(slug);
  if (!rows.length) {
    const row = await prisma.program.findUnique({ where: { slug }, select: { schoolSlug: true, sport: true } });
    if (row) permanentRedirect(schoolHref(row, row.sport));
    notFound();
  }
  const p = rows[0];
  const [players, neighbors] = await Promise.all([
    prisma.player.findMany({ where: { programId: { in: rows.map((r) => r.id) }, published: true }, select: publicPlayerSelect, orderBy: { updatedAt: "desc" } }),
    prisma.program.findMany({ where: { schoolSlug: { not: p.schoolSlug }, sport: p.sport, OR: [{ conferenceSlug: p.conferenceSlug || "__" }, { state: p.state || "__" }] }, select: programCardSelect, orderBy: { school: "asc" }, take: 12 }),
  ]);
  return (
    <article>
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "CollegeOrUniversity", name: p.school, url: abs(`/programs/${p.schoolSlug}`), ...(p.website ? { sameAs: p.website } : {}),
          ...(hasLogo(p.schoolSlug) ? { logo: abs(`/logos/${p.schoolSlug}.webp`) } : {}),
          ...(p.city || p.state ? { address: { "@type": "PostalAddress", addressLocality: p.city || undefined, addressRegion: p.state || undefined, addressCountry: p.state === "BC" ? "CA" : "US" } } : {}),
          subOrganization: rows.map((r) => { const s = sportOf(r.sport); return {
            "@type": "SportsTeam", name: `${r.school} ${s.name}`, sport: s.name, url: abs(schoolHref(r, r.sport)),
            memberOf: [{ "@type": "SportsOrganization", name: r.association }, ...(r.conference ? [{ "@type": "SportsOrganization", name: r.conference }] : [])],
            ...(r.headCoachName ? { coach: { "@type": "Person", name: r.headCoachName, jobTitle: r.headCoachTitle || `Head ${s.name} Coach`, ...(r.headCoachEmail ? { email: r.headCoachEmail } : {}), ...(r.headCoachPhone ? { telephone: r.headCoachPhone } : {}) } } : {}),
            ...(players.some((x) => x.sport === r.sport) ? { athlete: players.filter((x) => x.sport === r.sport).map((x) => ({ "@type": "Person", name: `${x.firstName} ${x.lastName}`, url: abs(`/players/${x.slug}`) })) } : {}),
          }; }) },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: "Programs", item: abs("/programs") },
          ...(p.state ? [{ "@type": "ListItem", position: 2, name: STATES[p.state] || p.state, item: abs(`/states/${stateSlug(p.state)}`) }] : []),
          { "@type": "ListItem", position: p.state ? 3 : 2, name: p.school, item: abs(`/programs/${p.schoolSlug}`) }] },
      ]} />
      <header className="bg-field text-white">
        <div className="wrap py-8 md:py-12">
          <nav className="font-display text-[14px] font-semibold uppercase tracking-label text-white/65" aria-label="Breadcrumb">
            <Link href="/programs" className="hover:text-white">JUCO directory</Link>
            {p.state && <> / <Link href={`/states/${stateSlug(p.state)}`} className="hover:text-white">{STATES[p.state] || p.state}</Link></>}
          </nav>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center md:gap-8">
            <SchoolLogo slug={p.schoolSlug} name={p.school} size={112} className="!rounded-2xl" />
            <div className="min-w-0">
              <p className="eyebrow-light">{p.association}{p.nickname ? ` · ${p.nickname}` : ""}{p.city || p.state ? ` · ${[p.city, p.state].filter(Boolean).join(", ")}` : ""}</p>
              <h1 className="h-display mt-3 text-[clamp(40px,6.5vw,84px)]">{p.school}</h1>
              <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-white/80">
                {p.school} is {/^[AEIOU]/.test(p.association) ? "an" : "a"} {p.association} junior college{p.city ? ` in ${p.city}` : ""}{p.state ? `, ${STATES[p.state] || p.state}` : ""}{p.conference ? `, competing in the ${p.conference}` : ""}.
                {" "}{rows.filter((r) => r.headCoachName).length ? `Head coach contacts for ${rows.filter((r) => r.headCoachName).map((r) => sportOf(r.sport).noun).join(", ")} come from the college's official athletics site.` : "Head coach contacts are being added from the college's official athletics site."}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {rows.map((r) => <a key={r.sport} href={`#${r.sport}`} className="chip !border-white/25 !bg-white/10 !text-white hover:!bg-white/20">{sportOf(r.sport).name}</a>)}
                {p.athleticsUrl && <a href={p.athleticsUrl} target="_blank" rel="noopener" className="chip !border-white/25 !bg-transparent !text-white/85 hover:!text-white">Official athletics site ↗</a>}
                {p.website && <a href={p.website} target="_blank" rel="noopener" className="chip !border-white/25 !bg-transparent !text-white/85 hover:!text-white">College website ↗</a>}
              </div>
            </div>
          </div>
        </div>
      </header>

      {rows.map((r) => {
        const s = sportOf(r.sport);
        const list = players.filter((x) => x.program?.id === r.id);
        const phone = r.headCoachPhone || r.athleticsPhone;
        const checked = r.coachCheckedAt ? new Date(r.coachCheckedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles" }) : null;
        return (
          <section key={r.id} id={r.sport} className="wrap scroll-mt-20 py-12 md:py-16">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow">{[r.division, r.conference && !r.conference.startsWith(r.division) ? r.conference : null].filter(Boolean).join(" · ")}</p>
                <h2 className="h-section mt-2">{p.school.replace(/ (Community |Junior )?College$/, "")} {s.name}</h2>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                <Link href={`/${s.slug}`} className="chip hover:border-ink">JUCO {s.noun}</Link>
                {r.state && <Link href={`/${s.slug}/state/${stateSlug(r.state)}`} className="chip hover:border-ink">{STATES[r.state] || r.state}</Link>}
                {r.conference && r.conferenceSlug && <Link href={`/${s.slug}/conference/${r.conferenceSlug}`} className="chip hover:border-ink">{r.conference}</Link>}
              </div>
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">
              <div className="self-start rounded-xl border-t-4 border-gold bg-field p-6 text-white md:p-7">
                <p className="eyebrow-light">Head {s.name.toLowerCase()} coach</p>
                {r.headCoachName ? (
                  <>
                    <p className="mt-2 font-display text-[36px] font-extrabold uppercase leading-none">{r.headCoachName}</p>
                    {r.headCoachTitle && <p className="mt-1 text-white/70">{r.headCoachTitle}</p>}
                    <dl className="mt-5 space-y-1.5 font-sans text-[15px] font-medium tabular-nums">
                      {r.headCoachPhone && <div className="flex gap-3"><dt className="w-14 text-white/50">Phone</dt><dd>{r.headCoachPhone}</dd></div>}
                      {r.headCoachEmail && <div className="flex gap-3"><dt className="w-14 text-white/50">Email</dt><dd className="break-all">{r.headCoachEmail}</dd></div>}
                      {!r.headCoachPhone && r.athleticsPhone && <div className="flex gap-3"><dt className="w-14 text-white/50">Office</dt><dd>{r.athleticsPhone}</dd></div>}
                    </dl>
                  </>
                ) : <p className="mt-2 font-display font-bold text-2xl leading-snug">Not listed on the portal yet.{r.athleticsPhone ? " The athletics office can connect you." : ""}</p>}
                <div className="mt-6 flex flex-wrap gap-2">
                  {phone && <a href={telHref(phone)} className="btn-gold">Call {r.headCoachPhone ? "coach" : "athletics office"}</a>}
                  {r.headCoachEmail && <a href={`mailto:${r.headCoachEmail}`} className="btn-ghost-light">Email coach</a>}
                </div>
                <p className="mt-6 text-[12px] leading-relaxed text-white/55">
                  {r.coachSourceUrl ? <>Source: <a href={r.coachSourceUrl} target="_blank" rel="noopener nofollow" className="underline">official staff page</a>{checked ? `, checked ${checked}` : ""}. </> : null}
                  Coaching staffs change.
                </p>
                <div className="mt-2"><ReportChange programId={r.id} /></div>
              </div>
              <div className="min-w-0">
                {list.length ? (
                  <div className="grid gap-4 md:grid-cols-2">{list.map((x) => <PlayerCard key={x.id} p={x} />)}</div>
                ) : rows.length > 3 ? (
                  <div className="flex flex-col gap-3 rounded-xl bg-paper-2 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
                    <p className="text-ink-2">No {s.noun} {s.athlete}s from {p.school} have listed yet.</p>
                    <Link href={`/join/player?program=${r.slug}&sport=${s.slug}`} className="btn-gold shrink-0 self-start sm:self-auto">List yourself free <span aria-hidden>→</span></Link>
                  </div>
                ) : (
                  <div className="flex h-full flex-col justify-center gap-4 rounded-xl bg-paper-2 p-7 md:p-10">
                    <p className="font-display text-[26px] font-extrabold uppercase leading-[1.05] md:text-[30px]">Play {s.noun} at {p.school}?</p>
                    <p className="max-w-xl text-ink-2">No {p.school} {s.noun} {s.athlete}s have listed yet. Compete here? Get in front of four-year coaches in two minutes.</p>
                    <Link href={`/join/player?program=${r.slug}&sport=${s.slug}`} className="btn-gold self-start">List yourself free <span aria-hidden>→</span></Link>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      <section className="wrap pb-12">
        <div className="rounded-xl border border-line bg-white p-6 md:p-8">
          <p className="eyebrow">{rows.length} sport{rows.length === 1 ? "" : "s"} at {p.school}</p>
          <p className="mt-2 max-w-2xl text-ink-2">This page lists the sports {p.school} sponsors, from the {p.association} team lists and the college&rsquo;s athletics site. Compete in a sport that&rsquo;s missing? <Link href={`/join/player?program=${p.slug}`} className="link">List yourself</Link> and it appears here. Coaches: know a head coach who changed? <span className="whitespace-nowrap">Use &ldquo;Report a change&rdquo; above.</span></p>
        </div>
      </section>

      {neighbors.length > 0 && (
        <section className="wrap pb-16">
          <div>
            <p className="eyebrow">Nearby · {sportOf(p.sport).name}</p>
            <h2 className="h-section mt-2">More programs {p.conference ? `in ${p.conference}` : p.state ? `in ${STATES[p.state]}` : ""}</h2>
          </div>
          <div className="mt-6"><ProgramTable programs={neighbors} /></div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {p.state && <Link className="link" href={`/${p.sport}/state/${stateSlug(p.state)}`}>All JUCO {sportOf(p.sport).noun} in {STATES[p.state]}</Link>}
            {p.conferenceSlug && <Link className="link" href={`/${p.sport}/conference/${p.conferenceSlug}`}>{p.conference}</Link>}
            {p.state && <Link className="link" href={`/states/${stateSlug(p.state)}`}>Every JUCO sport in {STATES[p.state]}</Link>}
          </div>
        </section>
      )}
    </article>
  );
}
