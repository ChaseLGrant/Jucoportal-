import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, siteCounts } from "@/lib/data";
import { SPORT_LIST, SPORTS, LEVELS, LEVEL_NAMES, isSport } from "@/lib/sports";
import { STATES, stateSlug, levelSlug } from "@/lib/geo";
import { abs } from "@/lib/site";
import { PlayerCard } from "@/components/player-card";
import { JsonLd } from "@/components/json-ld";

export const revalidate = 600;
export const dynamicParams = false;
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
  const [counts, latest, byState, byLevel, confs] = await Promise.all([
    siteCounts(s),
    prisma.player.findMany({ where: { published: true, sport: s }, select: publicPlayerSelect, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 6 }),
    prisma.program.groupBy({ by: ["state"], where: { sport: s }, _count: { _all: true }, orderBy: { _count: { state: "desc" } } }),
    prisma.program.groupBy({ by: ["division"], where: { sport: s }, _count: { _all: true } }),
    prisma.program.groupBy({ by: ["conference", "conferenceSlug"], where: { sport: s, conferenceSlug: { not: null } }, _count: { _all: true }, orderBy: { conference: "asc" } }),
  ]);
  const playerStates = await prisma.player.findMany({ where: { published: true, sport: s, program: { state: { not: null } } }, distinct: ["programId"], select: { program: { select: { state: true } } } });
  const states = Array.from(new Set([...byState.map((x) => x.state), ...playerStates.map((p) => p.program?.state)].filter((x): x is string => !!x && !!STATES[x])));
  const levels = LEVELS.filter((l) => byLevel.some((b) => b.division === l));
  const others = SPORT_LIST.filter((x) => x.core && x.slug !== s);
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "CollectionPage", name: `JUCO ${sport.name}`, url: abs(`/${s}`), about: { "@type": "Thing", name: `Junior college ${sport.noun}` } }} />
      <section className="border-b border-ink">
        <div className="wrap py-12 md:py-16">
          <nav className="font-display text-[13px] font-semibold uppercase tracking-label text-ink-3" aria-label="Breadcrumb"><Link href="/" className="hover:text-ink">Home</Link> / <Link href="/sports" className="hover:text-ink">Sports</Link></nav>
          <div className="mt-6 grid gap-10 md:grid-cols-[1.6fr_1fr]">
            <div>
              <p className="eyebrow">The transfer portal for junior college {sport.noun}</p>
              <h1 className="h-display mt-4 text-[clamp(44px,7vw,92px)]">JUCO <em className="italic text-field">{sport.name.toLowerCase()}</em>.</h1>
              <p className="mt-6 max-w-[36rem] text-[18px] leading-relaxed text-ink-2">
                {sport.name} {sport.athlete}s from junior colleges across the country with their numbers, film, academics and transfer timeline, next to their JUCO head coach&rsquo;s direct line.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={`/players?sport=${s}`} className="btn-ink">Search {sport.noun} {sport.athlete}s</Link>
                <Link href={`/join/player?sport=${s}`} className="btn-gold">List yourself free</Link>
              </div>
            </div>
            <aside className="grid grid-cols-3 gap-4 md:flex md:flex-col md:justify-end md:gap-6 md:border-l md:border-line md:pl-10">
              <Ledger n={counts.players} label={`${sport.name} ${sport.athlete}s listed`} />
              <Ledger n={counts.programs} label="JUCO programs in the directory" />
              <Ledger n={counts.withContacts} label="Head coaches with a direct line" />
            </aside>
          </div>
        </div>
      </section>

      <section className="wrap py-14">
        <Head kicker="The board" title={`Newest ${sport.noun} ${sport.athlete}s`} href={`/players?sport=${s}`} cta="Search all" />
        {latest.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{latest.map((p) => <PlayerCard key={p.id} p={p} />)}</div>
        ) : (
          <div className="mt-8 grid gap-6 rounded-2xl border border-dashed border-ink/30 p-8 md:grid-cols-[1fr_auto] md:items-center md:p-12">
            <div>
              <p className="text-balance font-display text-3xl font-bold leading-tight md:text-4xl">The {sport.noun} board just opened. The first {sport.athlete}s to list get seen first.</p>
              <p className="mt-3 max-w-xl text-ink-2">Two minutes: your {sport.positionLabel.toLowerCase()}, school, transfer year and the numbers coaches ask for. Add film and grades whenever you&rsquo;re ready.</p>
            </div>
            <Link href={`/join/player?sport=${s}`} className="btn-ink">List yourself free</Link>
          </div>
        )}
      </section>

      <section className="border-y border-line bg-paper-2/60">
        <div className="wrap grid gap-12 py-14 md:grid-cols-3">
          {sport.positions.length > 1 && (
            <div>
              <p className="eyebrow">By {sport.positionLabel.toLowerCase()}</p>
              <ul className="mt-5 divide-y divide-line border-y border-line">
                {sport.positions.map((p) => (
                  <li key={p.code}><Link href={`/players?sport=${s}&pos=${p.code}`} className="flex items-baseline justify-between py-2.5 hover:text-field">
                    <span className="font-display font-bold text-xl">{p.label}</span><span className="font-display text-[13px] font-semibold text-ink-3">{p.code === p.label.replace(" lb", "") ? "" : p.code}</span></Link></li>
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
                    <span className="font-display font-bold text-xl">{LEVEL_NAMES[l]}</span><span className="num text-xs text-ink-3">{byLevel.find((b) => b.division === l)?._count._all}</span></Link></li>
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

      <section className="wrap py-14">
        <p className="eyebrow">Other sports</p>
        <div className="mt-4 flex flex-wrap gap-2">{others.map((o) => <Link key={o.slug} href={`/${o.slug}`} className="chip hover:border-ink">JUCO {o.name}</Link>)}<Link href="/sports" className="chip hover:border-ink">All sports →</Link></div>
      </section>
    </>
  );
}

function Ledger({ n, label }: { n: number; label: string }) {
  return (
    <div className="border-t border-ink pt-3">
      <p className="num text-4xl leading-none text-ink md:text-6xl">{n.toLocaleString()}</p>
      <p className="mt-1.5 font-display text-[13px] font-semibold uppercase leading-tight tracking-label text-ink-3 md:text-[15px]">{label}</p>
    </div>
  );
}
function Head({ kicker, title, href, cta }: { kicker: string; title: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col justify-between gap-4 border-t border-ink pt-5 sm:flex-row sm:items-end">
      <div><p className="eyebrow">{kicker}</p><h2 className="h-display mt-3 text-4xl md:text-5xl">{title}</h2></div>
      <Link href={href} className="link shrink-0 text-[15px]">{cta} →</Link>
    </div>
  );
}
