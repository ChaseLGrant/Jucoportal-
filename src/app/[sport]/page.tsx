import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, siteCounts, schoolHref } from "@/lib/data";
import { SPORT_LIST, SPORTS, LEVELS, LEVEL_NAMES, isSport } from "@/lib/sports";
import { STATES, stateSlug, levelSlug } from "@/lib/geo";
import { abs } from "@/lib/site";
import { PlayerCard } from "@/components/player-card";
import { ProgramDirectory } from "@/components/program-directory";
import { JsonLd } from "@/components/json-ld";
import { Photo, SPORT_PHOTO } from "@/components/photo";

export const revalidate = 600;
export const dynamicParams = true; // unknown slugs hit notFound(); "false" made revalidatePath() 404 the page (Next 15 NoFallbackError)
export function generateStaticParams() { return SPORT_LIST.map((s) => ({ sport: s.slug })); }
type P = Promise<{ sport: string }>;

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const s = (await params).sport;
  if (!isSport(s)) return {};
  const sport = SPORTS[s];
  const title = `JUCO ${sport.name} Recruiting: ${sport.athlete === "player" ? "Players" : sport.athlete === "wrestler" ? "Wrestlers" : "Athletes"} Available to Transfer & Coach Contacts`;
  const description = `The transfer portal for junior college ${sport.noun}. Search JUCO ${sport.noun} ${sport.athlete}s by ${sport.positionLabel.toLowerCase()}, state and transfer year, and reach every JUCO ${sport.noun} head coach directly. Free for athletes and four-year coaches.`;
  return { title, description, alternates: { canonical: `/${s}` }, openGraph: { title, description, url: abs(`/${s}`) } };
}

export default async function SportHub({ params }: { params: P }) {
  const s = (await params).sport;
  if (!isSport(s)) notFound();
  const sport = SPORTS[s];
  const [counts, allSchools, latest, byState, byLevel, confs, programs] = await Promise.all([
    siteCounts(s),
    prisma.program.findMany({ distinct: ["schoolSlug"], select: { schoolSlug: true } }).then((r) => r.length),
    prisma.player.findMany({ where: { published: true, sport: s }, select: publicPlayerSelect, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 6 }),
    prisma.program.groupBy({ by: ["state"], where: { sport: s }, _count: { _all: true }, orderBy: { _count: { state: "desc" } } }),
    prisma.program.groupBy({ by: ["division"], where: { sport: s }, _count: { _all: true } }),
    prisma.program.groupBy({ by: ["conference", "conferenceSlug"], where: { sport: s, conferenceSlug: { not: null } }, _count: { _all: true }, orderBy: { conference: "asc" } }),
    prisma.program.findMany({ where: { sport: s }, select: { id: true, slug: true, schoolSlug: true, sport: true, school: true, city: true, state: true, division: true, conference: true, headCoachName: true, headCoachEmail: true, headCoachPhone: true, athleticsPhone: true }, orderBy: { school: "asc" } }),
  ]);
  const playerStates = await prisma.player.findMany({ where: { published: true, sport: s, program: { state: { not: null } } }, distinct: ["programId"], select: { program: { select: { state: true } } } });
  const states = Array.from(new Set([...byState.map((x) => x.state), ...playerStates.map((p) => p.program?.state)].filter((x): x is string => !!x && !!STATES[x])));
  const levels = LEVELS.filter((l) => byLevel.some((b) => b.division === l));
  const others = SPORT_LIST.filter((x) => x.core && x.slug !== s);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: `JUCO ${sport.name}`, url: abs(`/${s}`), about: { "@type": "Thing", name: `Junior college ${sport.noun}` },
        ...(programs.length ? { mainEntity: { "@type": "ItemList", name: `JUCO ${sport.noun} programs`, numberOfItems: programs.length, itemListElement: programs.slice(0, 200).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(schoolHref(p, s)), name: `${p.school} ${sport.name}` })) } } : {}) }} />
      <section className="relative overflow-hidden bg-field text-white">
        <div className="absolute inset-0" aria-hidden><Photo k={SPORT_PHOTO[s] || "baseball-slide"} priority /></div>
        <div className="photo-wash" />
        <div className="wrap relative pb-10 pt-10 md:pb-14 md:pt-16">
          <nav className="font-display text-[14px] font-semibold uppercase tracking-label text-white/70" aria-label="Breadcrumb"><Link href="/" className="hover:text-white">Home</Link> / <Link href="/sports" className="hover:text-white">Sports</Link></nav>
          <p className="eyebrow-light mt-8">The transfer portal for junior college {sport.noun}</p>
          <h1 className="h-display mt-4 text-[clamp(52px,8vw,108px)]">JUCO <em className="italic text-gold">{sport.name.toLowerCase()}</em>.</h1>
          <p className="mt-5 max-w-[38rem] text-[17px] leading-relaxed text-white/85 md:text-[19px]">
            {sport.name} {sport.athlete}s from junior colleges across the country with their numbers, film, academics and transfer timeline, next to their JUCO head coach&rsquo;s direct line.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href={`/join/player?sport=${s}`} className="btn-gold">List yourself free <span aria-hidden>→</span></Link>
            <Link href={`/players?sport=${s}`} className="btn-white">Search {sport.noun} {sport.athlete}s</Link>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-3 md:mt-12 md:max-w-3xl md:gap-4">
            {counts.programs ? <>
              <Ledger n={counts.programs.toLocaleString()} label={`JUCO ${sport.noun} programs`} tone="gold" />
              <Ledger n={counts.withContacts.toLocaleString()} label="Head coaches with a direct line" tone="white" />
            </> : <>
              <Ledger n={allSchools.toLocaleString()} label="Junior colleges in the directory" tone="gold" />
              <Ledger n="2 min" label="To list yourself" tone="white" />
            </>}
            <Ledger n={counts.players ? counts.players.toLocaleString() : "$0"} label={counts.players ? `${sport.athlete}s listed` : "For athletes and coaches"} tone="white" />
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-20">
        <Head kicker="The board" title={`Newest ${sport.noun} ${sport.athlete}s`} href={`/players?sport=${s}`} cta="Search all" />
        {latest.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{latest.map((p) => <PlayerCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="mt-10 grid gap-6 rounded-xl bg-field p-7 text-white md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div>
              <p className="font-display text-[28px] font-extrabold uppercase leading-[1.02] md:text-[36px]">The {sport.noun} board just opened. The first {sport.athlete}s to list get seen first.</p>
              <p className="mt-3 max-w-xl text-white/80">Two minutes: your {sport.positionLabel.toLowerCase()}, school, transfer year and the numbers coaches ask for. Add film and grades whenever you&rsquo;re ready.</p>
            </div>
            <Link href={`/join/player?sport=${s}`} className="btn-gold">List yourself free</Link>
          </div>
        )}
      </section>

      <section className="bg-paper-2">
        <div className="wrap grid gap-12 py-16 md:grid-cols-3 md:py-20">
          {sport.positions.length > 1 && (
            <div>
              <p className="eyebrow">By {sport.positionLabel.toLowerCase()}</p>
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {sport.positions.map((p) => (
                  <li key={p.code}><Link href={`/players?sport=${s}&pos=${p.code}`} className="flex items-baseline justify-between py-2.5 hover:text-field">
                    <span className="font-display text-xl font-bold uppercase">{p.label}</span><span className="font-display text-[13px] font-semibold text-ink-3">{p.code === p.label.replace(" lb", "") ? "" : p.code}</span></Link></li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="eyebrow">By level</p>
            {levels.length ? (
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {levels.map((l) => (
                  <li key={l}><Link href={`/${s}/level/${levelSlug(l)}`} className="flex items-baseline justify-between py-2.5 hover:text-field">
                    <span className="font-display text-xl font-bold uppercase">{LEVEL_NAMES[l]}</span><span className="num text-xs text-ink-3">{byLevel.find((b) => b.division === l)?._count._all}</span></Link></li>
                ))}
              </ul>
            ) : <p className="mt-5 text-ink-2">The {sport.noun} coach directory is being built from official athletics sites. Every school is in the <Link href="/programs" className="link">full directory</Link>.</p>}
            {confs.length > 0 && <p className="mt-6 text-sm text-ink-3">{confs.length} conferences &amp; regions: {confs.slice(0, 6).map((c, i) => <span key={c.conferenceSlug}>{i ? ", " : ""}<Link className="link" href={`/${s}/conference/${c.conferenceSlug}`}>{c.conference}</Link></span>)}{confs.length > 6 ? "…" : ""}</p>}
          </div>
          <div>
            <p className="eyebrow">By state</p>
            {states.length ? (
              <ul className="mt-5 grid grid-cols-2 gap-x-6 border-t border-line">
                {states.slice(0, 24).map((st) => (
                  <li key={st} className="border-b border-line"><Link href={`/${s}/state/${stateSlug(st)}`} className="flex items-baseline justify-between py-2.5 hover:text-field">
                    <span className="truncate text-[15px]">{STATES[st]}</span><span className="num text-xs text-ink-3">{byState.find((b) => b.state === st)?._count._all || ""}</span></Link></li>
                ))}
              </ul>
            ) : <p className="mt-5 text-ink-2">State pages appear as {sport.noun} programs and {sport.athlete}s are added.</p>}
          </div>
        </div>
      </section>

      {programs.length > 0 && (
        <section className="wrap py-16 md:py-20">
          <Head kicker="Head coach directory" title={`Every JUCO ${sport.noun} head coach`} href={`/programs`} cta="Full directory" />
          <p className="lede mt-4 max-w-2xl">{programs.length.toLocaleString()} programs that sponsor {sport.noun}. Names, emails and phone numbers come from each college&rsquo;s official athletics site; the source is linked on every program page.</p>
          <ProgramDirectory programs={programs} initialSport={s} />
        </section>
      )}

      <section className="wrap py-14 md:py-16">
        <p className="eyebrow">Other sports</p>
        <div className="mt-4 flex flex-wrap gap-2">{others.map((o) => <Link key={o.slug} href={`/${o.slug}`} className="chip hover:border-ink">JUCO {o.name}</Link>)}<Link href="/sports" className="chip hover:border-ink">All sports →</Link></div>
      </section>
    </>
  );
}

function Ledger({ n, label, tone }: { n: string; label: string; tone: "gold" | "white" }) {
  return (
    <div className={`rounded-xl p-3.5 md:p-5 ${tone === "gold" ? "bg-gold text-field" : "bg-white text-field"}`}>
      <p className="num text-[30px] leading-none md:text-[48px]">{n}</p>
      <p className="mt-1.5 text-[13px] font-medium leading-snug text-field/80 md:text-[14px]">{label}</p>
    </div>
  );
}
function Head({ kicker, title, href, cta }: { kicker: string; title: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="eyebrow">{kicker}</p><h2 className="h-section mt-3">{title}</h2></div>
      <Link href={href} className="link shrink-0 text-[15px]">{cta} →</Link>
    </div>
  );
}
