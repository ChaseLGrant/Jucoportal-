import Link from "next/link";
import { prisma } from "@/lib/db";
import { publicPlayerSelect, programCardSelect, siteCounts, schoolHref } from "@/lib/data";
import { PlayerCard } from "@/components/player-card";
import { telHref } from "@/components/contact";
import { SchoolLogo, hasLogo } from "@/components/school-logo";
import { Photo, SPORT_PHOTO, type PhotoKey } from "@/components/photo";
import { SPORT_LIST, sportOf } from "@/lib/sports";

export const revalidate = 600;

export default async function Home() {
  const [counts, latest, spotlight, schools] = await Promise.all([
    siteCounts(),
    prisma.player.findMany({ where: { published: true }, select: publicPlayerSelect, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 6 }),
    prisma.program.findMany({ where: { headCoachName: { not: null }, OR: [{ headCoachEmail: { not: null } }, { headCoachPhone: { not: null } }] }, select: programCardSelect, orderBy: { school: "asc" } }),
    prisma.program.findMany({ distinct: ["schoolSlug"], select: { schoolSlug: true, school: true, state: true, association: true }, orderBy: { school: "asc" } }),
  ]);
  // A stable-but-rotating sample that changes daily.
  const day = Math.floor(Date.now() / 864e5);
  const rotate = <T,>(arr: T[], n: number, step: number) => (arr.length ? Array.from({ length: Math.min(n, arr.length) }, (_, i) => arr[(day * step + i * Math.max(1, Math.floor(arr.length / n))) % arr.length]) : []);
  const withLogo = spotlight.filter((p) => hasLogo(p.schoolSlug));
  const coaches = rotate(withLogo.length >= 6 ? withLogo : spotlight, 6, 7);
  const wall = rotate(schools.filter((s) => hasLogo(s.schoolSlug)), 18, 5);
  const sportsCount = SPORT_LIST.filter((s) => s.slug !== "other").length;
  const tiles: { slug: string; photo: PhotoKey }[] = [
    { slug: "baseball", photo: "baseball-batter" }, { slug: "softball", photo: "softball-swing" }, { slug: "football", photo: "football-play" },
    { slug: "mens-basketball", photo: "basketball-tipoff" }, { slug: "womens-soccer", photo: "soccer-run" },
  ];

  return (
    <>
      {/* Hero: real game photos under a navy wash */}
      <section className="relative overflow-hidden bg-field text-white">
        <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-[3px] md:grid-cols-[1.3fr_1fr_1fr]" aria-hidden>
          <div className="row-span-2 overflow-hidden"><Photo k="baseball-pitcher" priority sizes="(min-width: 768px) 40vw, 50vw" /></div>
          <div className="overflow-hidden"><Photo k="softball-swing" sizes="(min-width: 768px) 30vw, 50vw" /></div>
          <div className="hidden overflow-hidden md:block"><Photo k="basketball-tipoff" sizes="30vw" pos="50% 22%" /></div>
          <div className="overflow-hidden md:col-span-2"><Photo k="football-team" sizes="(min-width: 768px) 60vw, 50vw" /></div>
        </div>
        <div className="photo-wash" />
        <div className="wrap relative pb-10 pt-14 md:pb-16 md:pt-24">
          <p className="eyebrow-light">The transfer portal for junior college athletes</p>
          <h1 className="h-display mt-4 max-w-[15ch] text-[clamp(52px,8.4vw,112px)]">Where <em className="italic text-gold">JUCO</em> athletes get recruited.</h1>
          <p className="mt-6 max-w-[38rem] text-[17px] leading-relaxed text-white/85 md:text-[19px]">
            Athletes in every sport list free in two minutes. Four-year coaches search free, save a board, and call the JUCO head coach straight from the page.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/join/player" className="btn-gold sm:px-7">I&rsquo;m a JUCO athlete <span aria-hidden>→</span></Link>
            <Link href="/join/coach" className="btn-white sm:px-7">I&rsquo;m a college coach <span aria-hidden>→</span></Link>
          </div>
          <p className="mt-4 text-[14px] font-medium text-white/70">Free for athletes and coaches. No paid tiers.</p>

          <div className="mt-12 grid grid-cols-2 gap-3 md:mt-16 md:grid-cols-4 md:gap-4">
            <StatCard n={counts.schools.toLocaleString()} label="Junior colleges in the directory" tone="gold" />
            <StatCard n={counts.withContacts.toLocaleString()} label="Head coaches with a direct line" tone="navy" />
            <StatCard n={String(sportsCount)} label="Sports, each with its own board" tone="white" />
            <StatCard n="$0" label="For athletes and coaches" tone="white" />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white">
        <div className="wrap py-16 md:py-24">
          <p className="eyebrow">How it works</p>
          <h2 className="h-section mt-3 max-w-[18ch]">Two sides. <span className="italic">One phone call.</span></h2>
          <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
            <Steps title="For JUCO athletes" cta={{ href: "/join/player", label: "Create my profile" }} gold steps={[
              ["Sign up in two minutes", "Your sport, your school, your position and when you can transfer. That is enough to be found."],
              ["Add your numbers", "Photo, the stats and measurables your sport is judged on, film and grades. Edit any time."],
              ["Get the call", "Coaches find you by sport, position and transfer year, with your JUCO coach's line right beside you."],
            ]} />
            <Steps title="For four-year coaches" cta={{ href: "/join/coach", label: "Create a coach account" }} steps={[
              ["Search your sport", "Filter by position, state, level, transfer year, GPA and the numbers you recruit on."],
              ["Save a board", "Shortlist athletes, keep private notes, and see athletes' direct contact once signed in."],
              ["Call the JUCO coach", "Every program page has the head coach's phone and email from the official athletics site."],
            ]} />
          </div>
        </div>
      </section>

      {/* The board */}
      <section className="bg-paper-2">
        <div className="wrap py-16 md:py-24">
          <SectionHead kicker="The board" title="Newest on the portal" href="/players" cta="Search every athlete" />
          {latest.length ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{latest.map((p) => <PlayerCard key={p.id} p={p} showSport />)}</div>
          ) : (
            <div className="mt-10 flex flex-col gap-6 rounded-xl bg-field p-7 text-white md:flex-row md:items-center md:justify-between md:p-10">
              <div>
                <p className="font-display text-[28px] font-extrabold uppercase leading-[1.02] md:text-[36px]">The board just opened. The first athletes to list get seen first.</p>
                <p className="mt-3 max-w-xl text-white/80">Two minutes: sport, school, position and transfer year. Add film and grades whenever you&rsquo;re ready.</p>
              </div>
              <Link href="/join/player" className="btn-gold shrink-0">List yourself free</Link>
            </div>
          )}
        </div>
      </section>

      {/* The directory: real college logos */}
      <section className="bg-white">
        <div className="wrap py-16 md:py-24">
          <SectionHead kicker={`The directory · ${counts.schools} junior colleges`} title="Every JUCO program. Every head coach's line." href="/programs" cta="Open the directory" />
          <ul className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4 lg:grid-cols-6">
            {wall.map((s) => (
              <li key={s.schoolSlug} className="bg-white">
                <Link href={schoolHref(s)} className="group flex h-full flex-col items-center gap-3 px-2 py-5 text-center transition-colors hover:bg-paper-2 md:px-3 md:py-6">
                  <SchoolLogo slug={s.schoolSlug} name={s.school} size={76} tile={false} />
                  <span className="line-clamp-2 text-[13px] font-medium leading-snug text-ink-2 group-hover:text-field md:text-[14px]">{s.school}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[13px] text-ink-3">College names and logos identify each program in the directory. They do not mean the college endorses or works with JUCO Portal.</p>
        </div>
      </section>

      {/* Coach contacts */}
      <section className="bg-paper-2">
        <div className="wrap py-16 md:py-24">
          <SectionHead kicker="Coach contacts" title="JUCO head coaches. One tap to call." href="/programs" cta="All programs" />
          <p className="lede mt-5 max-w-2xl">Names, emails and phone numbers read from each college&rsquo;s official athletics site, with the source linked on every program page.</p>
          <ul className="mt-10 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
            {coaches.map((p) => {
              const phone = p.headCoachPhone || p.athleticsPhone;
              return (
                <li key={p.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
                  <Link href={schoolHref(p, p.sport)} className="group flex min-w-0 items-center gap-4">
                    <SchoolLogo slug={p.schoolSlug} name={p.school} size={48} />
                    <span className="min-w-0">
                      <span className="block truncate font-display text-[21px] font-bold uppercase leading-tight group-hover:text-field">{p.school}</span>
                      <span className="block truncate text-[14px] text-ink-3">{p.headCoachName} · Head {sportOf(p.sport).name.toLowerCase()} coach · {p.division}{p.state ? ` · ${p.state}` : ""}</span>
                    </span>
                  </Link>
                  <span className="flex shrink-0 gap-2">
                    {phone && <a href={telHref(phone)} className="btn-ink btn-sm">Call</a>}
                    {p.headCoachEmail && <a href={`mailto:${p.headCoachEmail}`} className="btn-line btn-sm">Email</a>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Sports */}
      <section className="bg-field text-white">
        <div className="wrap py-16 md:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow-light">Browse by sport</p>
              <h2 className="h-section mt-3">Every JUCO sport has <span className="italic text-gold">its own board.</span></h2>
            </div>
            <Link href="/sports" className="shrink-0 font-display text-[16px] font-semibold uppercase tracking-label text-white/80 hover:text-white">All sports →</Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
            {tiles.map((t) => {
              const s = sportOf(t.slug);
              return (
                <li key={t.slug} className={t.slug === "baseball" ? "col-span-2 md:col-span-1" : ""}>
                  <Link href={`/${s.slug}`} className="group relative flex aspect-[4/5] items-end overflow-hidden rounded-xl md:aspect-[3/4]">
                    <span className="absolute inset-0"><Photo k={SPORT_PHOTO[t.slug] || t.photo} sizes="(min-width: 768px) 20vw, 50vw" className="transition-transform duration-500 group-hover:scale-[1.03]" /></span>
                    <span className="absolute inset-0 bg-gradient-to-t from-field/90 via-field/20 to-transparent" />
                    <span className="relative p-4 font-display text-[24px] font-extrabold uppercase leading-none md:text-[26px]">{s.name}<span className="mt-1 block text-[13px] font-semibold tracking-label text-gold">Open the board →</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap gap-2">
            {SPORT_LIST.filter((s) => !tiles.some((t) => t.slug === s.slug) && s.slug !== "other").map((s) => (
              <Link key={s.slug} href={`/${s.slug}`} className="chip !border-white/20 !bg-white/5 !text-white hover:!bg-white/15">{s.name}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-gold">
        <div className="wrap flex flex-col gap-6 py-12 md:flex-row md:items-center md:justify-between md:py-14">
          <p className="h-display max-w-[22ch] text-[34px] text-field md:text-[44px]">Play JUCO? Get in front of <span className="whitespace-nowrap">four-year</span> coaches today.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/join/player" className="btn-ink">List yourself free</Link>
            <Link href="/players" className="btn-line">Search athletes</Link>
          </div>
        </div>
      </section>
    </>
  );
}

function StatCard({ n, label, tone }: { n: string; label: string; tone: "gold" | "navy" | "white" }) {
  const c = tone === "gold" ? "bg-gold text-field" : tone === "navy" ? "bg-field-3 text-white" : "bg-white text-field";
  return (
    <div className={`rounded-xl p-4 md:p-6 ${c}`}>
      <p className="num text-[40px] leading-none md:text-[56px]">{n}</p>
      <p className={`mt-2 text-[14px] font-medium leading-snug md:text-[15px] ${tone === "navy" ? "text-white/85" : "text-field/80"}`}>{label}</p>
    </div>
  );
}

function Steps({ title, steps, cta, gold = false }: { title: string; steps: [string, string][]; cta: { href: string; label: string }; gold?: boolean }) {
  return (
    <div>
      <h3 className="font-display text-[26px] font-extrabold uppercase leading-none md:text-[30px]">{title}</h3>
      <ol className="mt-6 space-y-6">
        {steps.map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[44px_1fr] gap-4 border-t-2 border-field pt-4">
            <span className={`font-display text-[40px] font-extrabold italic leading-none ${gold ? "text-gold-ink" : "text-field-3"}`}>{i + 1}</span>
            <div><p className="font-display text-[21px] font-bold uppercase leading-tight">{t}</p><p className="mt-1 text-ink-2">{d}</p></div>
          </li>
        ))}
      </ol>
      <Link href={cta.href} className={`${gold ? "btn-gold" : "btn-ink"} mt-8`}>{cta.label} <span aria-hidden>→</span></Link>
    </div>
  );
}

function SectionHead({ kicker, title, href, cta }: { kicker: string; title: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{kicker}</p>
        <h2 className="h-section mt-3 max-w-[20ch]">{title}</h2>
      </div>
      <Link href={href} className="link shrink-0 text-[15px]">{cta} →</Link>
    </div>
  );
}
