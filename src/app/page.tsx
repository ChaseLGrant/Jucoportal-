import Link from "next/link";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, programCardSelect, siteCounts } from "@/lib/data";
import { PlayerCard } from "@/components/player-card";
import { HeroSearch } from "@/components/hero-search";
import { CallButton, EmailButton } from "@/components/contact";
import { STATES, stateSlug } from "@/lib/geo";
import { SPORT_LIST, sportOf } from "@/lib/sports";

export const revalidate = 600;

export default async function Home() {
  const [counts, latest, spotlight, byState, bySport] = await Promise.all([
    siteCounts(),
    prisma.player.findMany({ where: { published: true }, select: publicPlayerSelect, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 6 }),
    prisma.program.findMany({ where: { headCoachEmail: { not: null }, headCoachPhone: { not: null } }, select: programCardSelect, orderBy: { updatedAt: "desc" }, take: 40 }),
    prisma.program.groupBy({ by: ["state"], _count: { _all: true }, orderBy: { _count: { state: "desc" } } }),
    prisma.program.groupBy({ by: ["sport"], _count: { _all: true } }),
  ]);
  // A stable-but-rotating sample of coach contacts (changes daily).
  const day = Math.floor(Date.now() / 864e5);
  const sample = spotlight.length ? Array.from({ length: Math.min(4, spotlight.length) }, (_, i) => spotlight[(day * 7 + i * 11) % spotlight.length]) : [];
  const states = byState.filter((s) => s.state).length;
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "America/Los_Angeles" });

  return (
    <>
      {/* Masthead */}
      <section className="border-b border-ink">
        <div className="wrap">
          <div className="flex items-center justify-between border-b border-line py-2.5 font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">
            <span className="hidden sm:inline">{today}</span><span className="sm:hidden">{today.split(", ").slice(1, 2).join("")}</span>
            <span className="hidden sm:inline">Every sport · {counts.schools} junior colleges · {states} states</span>
            <span>Free for coaches</span>
          </div>
          <div className="grid gap-10 py-12 md:grid-cols-[1.6fr_1fr] md:py-20">
            <div>
              <p className="eyebrow">The transfer portal for junior college athletes</p>
              <h1 className="h-display mt-5 text-[clamp(44px,6.4vw,88px)]">
                Find your next <em className="italic text-field">JUCO</em> athlete.<br className="hidden md:block" /> Call the coach today.
              </h1>
              <p className="mt-7 max-w-[34rem] text-[18px] leading-relaxed text-ink-2">
                Stats, film, academics and transfer timeline for JUCO athletes in every sport, next to their head coach&rsquo;s direct line.
                Built for four-year staffs who don&rsquo;t have time to dig.
              </p>
              <div className="mt-8 max-w-xl"><HeroSearch /></div>
            </div>
            <aside className="grid grid-cols-3 gap-4 md:flex md:flex-col md:justify-end md:gap-6 md:border-l md:border-line md:pl-10">
              <Ledger n={counts.schools} label="Junior colleges in the directory" />
              <Ledger n={counts.withContacts} label="Head coaches with a direct email or phone" />
              {counts.players >= 25 ? <Ledger n={counts.players} label="Athletes listed on the portal" /> : <Ledger n={SPORT_LIST.length - 1} label="Sports with their own board" />}
              <div className="col-span-3 grid grid-cols-2 gap-3 pt-2">
                <Link href="/join/player" className="btn-gold gap-0 px-3"><span className="hidden lg:inline">I&rsquo;m a&nbsp;</span>JUCO athlete</Link>
                <Link href="/join/coach" className="btn-line gap-0 px-3"><span className="hidden lg:inline">I&rsquo;m a&nbsp;</span>College coach</Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Board */}
      <section className="wrap py-16">
        <SectionHead kicker="The board" title="Newest on the portal" href="/players" cta="Search every athlete" />
        {latest.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((p) => <PlayerCard key={p.id} p={p} showSport />)}
          </div>
        ) : (
          <div className="mt-8 grid gap-8 rounded-2xl border border-dashed border-ink/30 p-8 md:grid-cols-[1fr_auto] md:items-center md:p-12">
            <div>
              <p className="text-balance font-display text-3xl font-bold leading-tight md:text-4xl">The board just opened. The first athletes to list get seen first.</p>
              <p className="mt-3 max-w-xl text-ink-2">Two minutes to list: your sport, position, school, transfer year, and the numbers coaches ask for. Add film and grades whenever you&rsquo;re ready.</p>
            </div>
            <Link href="/join/player" className="btn-ink">List yourself free</Link>
          </div>
        )}
      </section>

      {/* Browse by sport */}
      <section id="sports" className="border-y border-line bg-paper-2/60">
        <div className="wrap py-16">
          <SectionHead kicker="Browse by sport" title="Every JUCO sport has its own board." href="/sports" cta="All sports" />
          <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3 lg:grid-cols-5">
            {SPORT_LIST.filter((s) => s.core).map((s) => {
              const n = counts.playersBySport[s.slug] || 0;
              const pr = bySport.find((b) => b.sport === s.slug)?._count._all || 0;
              return (
                <li key={s.slug} className="bg-[#FBF9F4]">
                  <Link href={`/${s.slug}`} className="group flex h-full min-h-[132px] flex-col justify-between gap-4 p-5 hover:bg-paper">
                    <span className="font-display font-bold text-[26px] leading-[1.05] group-hover:text-field">{s.name}</span>
                    <span className="font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">{n ? `${n} ${s.athlete}${n === 1 ? "" : "s"}` : "Board open"}{pr ? ` · ${pr} program${pr === 1 ? "" : "s"}` : ""}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-10 grid gap-10 md:grid-cols-[1fr_2fr]">
            <div>
              <p className="eyebrow">More sports</p>
              <div className="mt-4 flex flex-wrap gap-2">{SPORT_LIST.filter((s) => !s.core).map((s) => <Link key={s.slug} href={`/${s.slug}`} className="chip hover:border-ink">{s.name}</Link>)}</div>
            </div>
            <div>
              <p className="eyebrow">By state</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 border-t border-line sm:grid-cols-3">
                {byState.filter((s) => s.state && STATES[s.state]).slice(0, 18).map((s) => (
                  <li key={s.state} className="border-b border-line"><Link href={`/states/${stateSlug(s.state!)}`} className="flex items-baseline justify-between py-2.5 hover:text-field">
                    <span className="truncate text-[15px]">{STATES[s.state!]}</span><span className="num text-xs text-ink-3">{s._count._all}</span></Link></li>
                ))}
              </ul>
              <Link href="/states" className="link mt-4 inline-block text-sm">All states</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Coach contacts */}
      <section className="wrap py-16">
        <SectionHead kicker="The directory" title="JUCO head coaches. One tap to call." href="/programs" cta="Open the directory" />
        <p className="mt-4 max-w-2xl text-ink-2">Names, emails and phone numbers pulled from each college&rsquo;s official athletics site, with the source linked on every program page. Baseball is complete; more sports&rsquo; staffs are being added.</p>
        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
          {sample.map((p) => (
            <div key={p.id} className="flex flex-col justify-between gap-4 bg-[#FBF9F4] p-6">
              <div>
                <p className="font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">{sportOf(p.sport).name} · {p.division} · {p.state}</p>
                <Link href={`/programs/${p.schoolSlug}#${p.sport}`} className="mt-1 block font-display font-bold text-2xl leading-tight hover:text-field">{p.school}</Link>
                <p className="mt-1 text-ink-2">{p.headCoachName}<span className="text-ink-3">, {p.headCoachTitle}</span></p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.headCoachPhone && <CallButton phone={p.headCoachPhone} small dark label={p.headCoachPhone} />}
                {p.headCoachEmail && <EmailButton email={p.headCoachEmail} small />}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-ink">
        <div className="wrap grid gap-12 py-16 md:grid-cols-2">
          <div>
            <p className="eyebrow">For JUCO athletes</p>
            <h2 className="h-display mt-4 text-5xl">Two minutes to get on the board.</h2>
            <ol className="mt-8 space-y-6">
              {[["Sign up", "Name, sport, school, position and when you can transfer. That's enough to be found."],
                ["Build it out", "Photo, the measurables and stats your sport is judged on, film, GPA and units. Edit anytime."],
                ["Share your link", "Your profile has its own page and card made for X and Instagram."]].map(([t, d], i) => (
                <li key={t} className="grid grid-cols-[48px_1fr] gap-4">
                  <span className="font-display text-5xl font-extrabold italic leading-none text-gold-ink">{i + 1}</span>
                  <div><p className="font-display text-2xl font-bold leading-tight">{t}</p><p className="text-ink-2">{d}</p></div>
                </li>
              ))}
            </ol>
            <Link href="/join/player" className="btn-ink mt-8">Create my profile</Link>
          </div>
          <div className="rounded-2xl bg-field p-8 text-paper md:p-10">
            <p className="eyebrow !text-paper/60">For four-year coaches</p>
            <h2 className="h-display mt-4 text-5xl">Search free. Save a board. Make the call.</h2>
            <ul className="mt-8 space-y-4 text-[17px] text-paper/85">
              <li>Pick your sport, then filter by position, state, level, transfer year, GPA and the numbers that matter: velo, 40 time, PPG, kills per set, race times.</li>
              <li>Every athlete card carries their JUCO head coach&rsquo;s phone and email.</li>
              <li>Shortlist athletes and see their direct contact info once you&rsquo;re signed in.</li>
            </ul>
            <Link href="/join/coach" className="btn mt-8 bg-paper text-ink hover:bg-white">Create a free coach account</Link>
          </div>
        </div>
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

function SectionHead({ kicker, title, href, cta }: { kicker: string; title: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col justify-between gap-4 border-t border-ink pt-5 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{kicker}</p>
        <h2 className="h-display mt-3 text-4xl md:text-5xl">{title}</h2>
      </div>
      <Link href={href} className="link shrink-0 text-[15px]">{cta} →</Link>
    </div>
  );
}
