import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, schoolOf, heightStr, photoUrl, keyLine, schoolHref } from "@/lib/data";
import { sportOf, positionLabel, groupsFor, fmtStat, type StatBlock } from "@/lib/sports";
import { STATES, stateSlug } from "@/lib/geo";
import { videoEmbed } from "@/lib/video";
import { SITE, abs } from "@/lib/site";
import { SchoolLogo } from "@/components/school-logo";
import { Avatar } from "@/components/avatar";
import { CoachLine } from "@/components/contact";
import { PlayerCard } from "@/components/player-card";
import { JsonLd } from "@/components/json-ld";
import { PlayerActions, PlayerContact, ViewPing } from "@/components/player-client";

export const revalidate = 300;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }

const getPlayer = cache(async (slug: string) =>
  prisma.player.findFirst({ where: { slug, published: true }, select: publicPlayerSelect }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getPlayer((await params).slug);
  if (!p) return { title: "Player not found", robots: { index: false } };
  const sport = sportOf(p.sport);
  const pos = positionLabel(sport, p.primaryPosition);
  const line = keyLine(p).map((s) => `${s.label} ${s.value}`).join(", ");
  const title = `${p.firstName} ${p.lastName}, ${sport.name} ${p.primaryPosition} · ${schoolOf(p)}`;
  const description = `${p.firstName} ${p.lastName} is a JUCO ${sport.noun} ${sport.slug === "wrestling" ? `wrestler at ${pos}` : pos.toLowerCase()} at ${schoolOf(p)}${p.program?.state ? ` (${STATES[p.program.state] || p.program.state})` : ""}${p.transferTerm || p.gradYear ? `, available to transfer ${p.transferTerm || p.gradYear}` : ""}.${line ? " " + line + "." : ""} Stats, video, academics and coach contact on JUCO Portal.`;
  return {
    title, description,
    alternates: { canonical: `/players/${p.slug}` },
    openGraph: { type: "profile", title, description, url: abs(`/players/${p.slug}`), firstName: p.firstName, lastName: p.lastName },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PlayerPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPlayer((await params).slug);
  if (!p) notFound();
  const stats = (p.stats || {}) as StatBlock;
  const meas = (p.measurables || {}) as Record<string, string>;
  const sport = sportOf(p.sport);
  const measFilled = sport.measurables.filter((f) => meas[f.key]);
  // Primary position's groups first; then any group with data (two-way players).
  const groups = [...groupsFor(sport, [p.primaryPosition]), ...sport.stats.filter((g) => !groupsFor(sport, [p.primaryPosition]).includes(g))]
    .map((g) => ({ ...g, filled: g.fields.filter((f) => stats[g.key]?.[f.key]) })).filter((g) => g.filled.length);
  const more = await prisma.player.findMany({
    where: { published: true, sport: p.sport, id: { not: p.id }, OR: [{ programId: p.program?.id || "none" }, { primaryPosition: p.primaryPosition }] },
    select: publicPlayerSelect, orderBy: { updatedAt: "desc" }, take: 3,
  });
  const pos = positionLabel(sport, p.primaryPosition);
  const img = photoUrl(p);
  const facts: [string, string | null | undefined][] = [
    ["Height", heightStr(p.heightIn)], ["Weight", p.weightLb ? `${p.weightLb} lb` : null], [sport.handed ? "B/T" : "", sport.handed && (p.bats || p.throws) ? `${p.bats || "–"}/${p.throws || "–"}` : null],
    ["Class", p.classYear], ["Transfer", p.transferTerm || (p.gradYear ? String(p.gradYear) : null)], ["Eligibility", p.eligibility ? `${p.eligibility} yr${p.eligibility > 1 ? "s" : ""} left` : null],
    ["Hometown", [p.hometown, p.homeState].filter(Boolean).join(", ") || null], ["High school", p.highSchool],
  ];

  return (
    <article>
      <JsonLd data={[
        { "@context": "https://schema.org", "@type": "ProfilePage", url: abs(`/players/${p.slug}`), dateModified: p.updatedAt, mainEntity: {
          "@type": "Person", name: `${p.firstName} ${p.lastName}`, givenName: p.firstName, familyName: p.lastName, ...(img ? { image: abs(img) } : {}),
          jobTitle: `${pos}, ${schoolOf(p)} ${sport.noun}`, description: p.bio || undefined,
          ...(p.program ? { affiliation: { "@type": "SportsTeam", name: `${p.program.school} ${sport.name}`, sport: sport.name, url: abs(schoolHref(p.program)) } } : {}),
          ...(p.hometown ? { homeLocation: { "@type": "Place", name: [p.hometown, p.homeState].filter(Boolean).join(", ") } } : {}),
          ...(p.heightIn ? { height: { "@type": "QuantitativeValue", value: p.heightIn, unitCode: "INH" } } : {}),
          ...(p.weightLb ? { weight: { "@type": "QuantitativeValue", value: p.weightLb, unitCode: "LBR" } } : {}),
        } },
        { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
          { "@type": "ListItem", position: 1, name: `JUCO ${sport.name}`, item: abs(`/${sport.slug}`) },
          ...(p.program ? [{ "@type": "ListItem", position: 2, name: p.program.school, item: abs(schoolHref(p.program)) }] : []),
          { "@type": "ListItem", position: p.program ? 3 : 2, name: `${p.firstName} ${p.lastName}`, item: abs(`/players/${p.slug}`) },
        ] },
      ]} />
      <ViewPing id={p.id} />
      <div className="border-b border-line bg-paper-2">
        <div className="wrap py-8 md:py-12">
          <nav className="font-display text-[14px] font-semibold uppercase tracking-label text-ink-3" aria-label="Breadcrumb">
            <Link href={`/${sport.slug}`} className="hover:text-ink">JUCO {sport.name}</Link>
            {p.program && <> / <Link href={schoolHref(p.program, sport.slug)} className="hover:text-ink">{p.program.school}</Link></>}
          </nav>
          <div className="mt-6 grid gap-8 md:grid-cols-[260px_1fr] md:gap-12">
            <div className="aspect-[4/5] w-48 overflow-hidden rounded-xl md:w-full"><Avatar p={p} text="text-8xl" /></div>
            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-gold px-2 py-1 font-display text-[13px] font-bold uppercase tracking-label text-field">{sport.name}</span>
                <span className="rounded bg-field px-2 py-1 font-display text-[13px] font-bold tracking-label text-white">{p.primaryPosition}</span>
                {p.positions.filter((x) => x !== p.primaryPosition).map((x) => <span key={x} className="chip">{x}</span>)}
                <span className={`chip ${p.status === "COMMITTED" ? "!border-gold !text-gold-ink" : "!border-field !text-field"}`}>{p.status === "COMMITTED" ? `Committed${p.committedTo ? ` · ${p.committedTo}` : ""}` : "Available"}</span>
              </div>
              <h1 className="h-display mt-4 text-[clamp(44px,7vw,96px)]">{p.firstName} <span className="italic text-field-3">{p.lastName}</span></h1>
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-lg text-ink-2">
                {pos} · <SchoolLogo slug={p.program?.schoolSlug} name={schoolOf(p)} size={28} tile={false} /> {p.program ? <Link href={schoolHref(p.program, sport.slug)} className="link">{p.program.school}</Link> : schoolOf(p)}
                {p.program && <span className="text-ink-3"> · {p.program.division}{p.program.state ? ` · ${p.program.state}` : ""}</span>}
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 sm:grid-cols-4">
                {facts.filter(([k, v]) => k && v).map(([k, v]) => (
                  <div key={k}><dt className="eyebrow">{k}</dt><dd className="mt-0.5 text-[15px]">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-auto pt-6"><PlayerActions id={p.id} slug={p.slug} name={`${p.firstName} ${p.lastName}`} pos={p.primaryPosition} school={schoolOf(p)} sport={sport.name} /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-14">
          {measFilled.length > 0 && (
            <section>
              <H2>Measurables</H2>
              <div className="mt-5 overflow-hidden rounded-xl border border-line bg-white">
              <dl className="-mb-px -mr-px grid grid-cols-2 sm:grid-cols-4">
                {measFilled.map((f) => (
                  <div key={f.key} className="border-b border-r border-line p-4">
                    <dt className="eyebrow">{f.label}</dt>
                    <dd className="num mt-2 text-3xl">{meas[f.key]}<span className="ml-1 text-sm text-ink-3">{f.unit}</span></dd>
                  </div>
                ))}
              </dl>
              </div>
            </section>
          )}
          {groups.map(({ key, label, filled: fields }) => { const vals = stats[key]; const wide = fields.some((f) => f.text); return (
              <section key={key}>
                <H2>{label}{p.statsSeason ? <span className="ml-3 font-display text-[15px] font-semibold text-ink-3">{p.statsSeason} season</span> : null}</H2>
                <div className="mt-5 overflow-x-auto rounded-xl border border-line bg-white">
                  {wide ? (
                    <dl className="divide-y divide-line">{fields.map((f) => <div key={f.key} className="flex items-baseline justify-between gap-4 px-5 py-3"><dt className="text-ink-2">{f.label}</dt><dd className="num text-right text-[18px]">{fmtStat(vals?.[f.key], f)}</dd></div>)}</dl>
                  ) : (
                  <table className="w-full text-center" style={{ minWidth: Math.min(520, fields.length * 64) }}>
                    <thead><tr className="border-b border-line">{fields.map((f) => <th key={f.key} scope="col" title={f.label} className="px-3 py-2.5 font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">{f.short}</th>)}</tr></thead>
                    <tbody><tr>{fields.map((f) => <td key={f.key} className="num px-3 py-3.5 text-[18px]">{fmtStat(vals?.[f.key], f)}</td>)}</tr></tbody>
                  </table>
                  )}
                </div>
              </section>
            ); })}
          {p.videos.length > 0 && (
            <section>
              <H2>Video</H2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {p.videos.map((v) => {
                  const e = videoEmbed(v);
                  return e.kind === "link" ? (
                    <a key={v} href={v} target="_blank" rel="noopener nofollow" className="card flex items-center justify-between p-5 hover:border-ink">
                      <span><span className="eyebrow">{e.label}</span><span className="mt-1 block font-display font-bold text-xl">Watch film</span></span><span aria-hidden>↗</span>
                    </a>
                  ) : (
                    <div key={v} className="aspect-video overflow-hidden rounded-xl border border-line bg-ink">
                      <iframe src={e.src} title={`${p.firstName} ${p.lastName} video`} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen className="h-full w-full" />
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {(p.gpa || p.units || p.major || p.academicNotes) && (
            <section>
              <H2>Academics</H2>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
                {p.gpa && <div><dt className="eyebrow">GPA</dt><dd className="num mt-1 text-3xl">{p.gpa.toFixed(2)}</dd></div>}
                {p.units && <div><dt className="eyebrow">Transferable units</dt><dd className="num mt-1 text-3xl">{p.units}</dd></div>}
                {p.major && <div><dt className="eyebrow">Major / interest</dt><dd className="mt-2 text-lg">{p.major}</dd></div>}
              </dl>
              {p.academicNotes && <p className="mt-4 max-w-2xl text-ink-2">{p.academicNotes}</p>}
            </section>
          )}
          {p.bio && (
            <section>
              <H2>In {p.firstName}&rsquo;s words</H2>
              <p className="mt-5 max-w-2xl whitespace-pre-line text-[19px] leading-relaxed text-ink-2">{p.bio}</p>
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          {p.program && <div className="card p-5"><CoachLine program={{ ...p.program }} sport={sport.name} /><Link href={schoolHref(p.program, sport.slug)} className="link mt-4 inline-block text-sm">{p.program.school} athletics page</Link></div>}
          <div className="card p-5"><PlayerContact id={p.id} name={p.firstName} /></div>
          {p.twitter && <a href={`https://x.com/${p.twitter.replace(/^@/, "")}`} target="_blank" rel="noopener nofollow" className="card block p-5 hover:border-ink"><span className="eyebrow">On X</span><span className="mt-1 block font-display font-semibold">@{p.twitter.replace(/^@/, "")}</span></a>}
        </aside>
      </div>

      {more.length > 0 && (
        <section className="wrap pb-6">
          <div><p className="eyebrow">Keep scouting</p><h2 className="h-section mt-2">More {sport.name.toLowerCase()} {pos.toLowerCase()}s{p.program ? ` and ${p.program.school} players` : ""}</h2></div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">{more.map((m) => <PlayerCard key={m.id} p={m} />)}</div>
          <p className="mt-6 text-sm text-ink-3">
            Browse <Link className="link" href={`/players?sport=${sport.slug}&pos=${p.primaryPosition}`}>all {sport.name} {p.primaryPosition}s</Link>
            {p.program?.state && <> · <Link className="link" href={`/${sport.slug}/state/${stateSlug(p.program.state)}`}>JUCO {sport.noun} in {STATES[p.program.state]}</Link></>}
            {p.program?.conferenceSlug && <> · <Link className="link" href={`/${sport.slug}/conference/${p.program.conferenceSlug}`}>{p.program.conference}</Link></>}
          </p>
        </section>
      )}
      <p className="sr-only">{SITE.name}</p>
    </article>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="flex items-baseline border-t border-ink pt-4 font-display font-bold text-3xl">{children}</h2>;
}
