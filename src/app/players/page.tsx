import type { Metadata } from "next";
import Link from "next/link";
import { searchPlayers, BASE_FILTER_KEYS, type PlayerFilters } from "@/lib/data";
import { PlayerCard } from "@/components/player-card";
import { FilterDrawer } from "@/components/filter-drawer";
import { LEVELS, CORE_SPORTS, SPORT_LIST, isSport, sportOf } from "@/lib/sports";
import { STATES, REGIONS } from "@/lib/geo";

type SP = Promise<Record<string, string | string[] | undefined>>;

function read(sp: Record<string, string | string[] | undefined>): PlayerFilters {
  const f: PlayerFilters = {};
  const sport = typeof sp.sport === "string" && isSport(sp.sport) ? sportOf(sp.sport) : null;
  const keys = [...BASE_FILTER_KEYS, ...(sport?.filters.map((x) => x.param) || [])];
  for (const k of keys) { const v = sp[k]; if (typeof v === "string" && v.trim()) f[k] = v.trim().slice(0, 80); }
  if (f.sport && !sport) delete f.sport;
  return f;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const f = read(await searchParams);
  const sport = f.sport ? sportOf(f.sport) : null;
  const pos = sport?.positions.find((p) => p.code === f.pos);
  const filtered = Object.keys(f).some((k) => k !== "sport");
  return {
    title: sport ? (pos ? `JUCO ${sport.name} ${pos.label}s available to transfer` : `Search JUCO ${sport.noun} ${sport.athlete}s`) : "Search JUCO athletes in every sport",
    description: sport
      ? `Search junior college ${sport.noun} ${sport.athlete}s by ${sport.positionLabel.toLowerCase()}, state, level, transfer year, stats and GPA. Every card shows the JUCO head coach's phone and email.`
      : "Search junior college athletes in baseball, softball, football, basketball, soccer, volleyball, track & field, wrestling and more, by position, state, level, transfer year and stats.",
    alternates: { canonical: sport ? `/${sport.slug}` : "/players" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function PlayersPage({ searchParams }: { searchParams: SP }) {
  const f = read(await searchParams);
  const sport = f.sport ? sportOf(f.sport) : null;
  const { players, total, page, pages } = await searchPlayers(f);
  const active = Object.keys(f).filter((k) => k !== "page" && k !== "sort" && k !== "sport" && f[k]);
  const qs = (patch: Partial<PlayerFilters>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...patch })) if (v) p.set(k, String(v));
    return `/players${p.size ? "?" + p : ""}`;
  };
  const label = (k: string) => sport?.filters.find((x) => x.param === k)?.label || ({ q: "Search", pos: sport?.positionLabel || "Position", minGpa: "GPA ≥", year: "Transfer", level: "Level", state: "State", region: "Region", bats: "Bats", throws: "Throws", status: "Status" } as Record<string, string>)[k] || k;
  const y = new Date().getFullYear();
  const years = [y, y + 1, y + 2, y + 3];
  const sorts: [string, string][] = [["", "Newest"], ...(sport?.sorts || []).map((s) => [s.key, s.label] as [string, string]), ["gpa", "GPA"], ["name", "Name"]];

  return (
    <div>
      <header className="bg-field text-white"><div className="wrap pb-8 pt-12 md:pt-16">
        <p className="eyebrow-light">The board · {sport ? sport.name : "All sports"}</p>
        <h1 className="h-display mt-3 text-[clamp(46px,7vw,92px)]">{sport ? <>JUCO {sport.name.toLowerCase()} <span className="italic text-gold">{sport.athlete}s</span></> : <>Available JUCO <span className="italic text-gold">athletes</span></>}</h1>
        <p className="mt-3 text-white/80"><span className="num text-white">{total}</span> {total === 1 ? "athlete" : "athletes"}{active.length ? " match your filters" : " listed"}.</p>
        <nav aria-label="Sport" className="-mx-1 mt-5 flex gap-1.5 overflow-x-auto px-1 pb-1">
          <Link href="/players" className={`chip shrink-0 ${!sport ? "!border-gold !bg-gold !text-field" : "!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"}`}>All sports</Link>
          {SPORT_LIST.filter((s) => s.core || s.slug === sport?.slug).map((s) => (
            <Link key={s.slug} href={`/players?sport=${s.slug}`} className={`chip shrink-0 ${sport?.slug === s.slug ? "!border-gold !bg-gold !text-field" : "!border-white/25 !bg-white/10 !text-white hover:!bg-white/20"}`}>{s.name}</Link>
          ))}
        </nav>
      </div></header>

      <div className="wrap grid gap-10 pb-20 pt-8 lg:grid-cols-[280px_1fr]">
        <aside>
          <FilterDrawer count={active.length}>
            <form method="get" action="/players" className="mt-4 space-y-5 lg:mt-0">
              <Field label="Sport">
                <select name="sport" defaultValue={sport?.slug || ""} className="input">
                  <option value="">All sports</option>
                  <optgroup label="Main sports">{CORE_SPORTS.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</optgroup>
                  <optgroup label="More sports">{SPORT_LIST.filter((s) => !s.core).map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</optgroup>
                </select>
              </Field>
              <Field label="Search"><input name="q" defaultValue={f.q} placeholder="Name, school, hometown" className="input" /></Field>
              {sport && sport.positions.length > 1 ? (
                <Field label={sport.positionLabel}>
                  <select name="pos" defaultValue={f.pos || ""} className="input">
                    <option value="">Any</option>
                    {sport.positionGroups?.map((g) => <option key={g.code} value={g.code}>{g.label}</option>)}
                    {sport.positions.map((p) => <option key={p.code} value={p.code}>{p.code === p.label.replace(" lb", "") ? p.label : `${p.code} · ${p.label}`}</option>)}
                  </select>
                </Field>
              ) : !sport ? <p className="text-[13px] text-ink-3">Pick a sport for position and stat filters.</p> : null}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Transfer year">
                  <select name="year" defaultValue={f.year || ""} className="input"><option value="">Any</option>{years.map((v) => <option key={v}>{v}</option>)}</select>
                </Field>
                <Field label="Level">
                  <select name="level" defaultValue={f.level || ""} className="input"><option value="">Any</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Region">
                  <select name="region" defaultValue={f.region || ""} className="input"><option value="">Any</option>{Object.keys(REGIONS).map((r) => <option key={r}>{r}</option>)}</select>
                </Field>
                <Field label="State">
                  <select name="state" defaultValue={f.state || ""} className="input"><option value="">Any</option>{Object.entries(STATES).map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
                </Field>
              </div>
              {sport?.handed && (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Bats"><select name="bats" defaultValue={f.bats || ""} className="input"><option value="">Any</option><option>R</option><option>L</option><option>S</option></select></Field>
                  <Field label="Throws"><select name="throws" defaultValue={f.throws || ""} className="input"><option value="">Any</option><option>R</option><option>L</option></select></Field>
                </div>
              )}
              <p className="eyebrow border-t border-line pt-4">Numbers</p>
              <div className="grid grid-cols-2 gap-3">
                {sport?.filters.map((x) => (
                  <Field key={x.param} label={x.label}><input name={x.param} inputMode="decimal" defaultValue={f[x.param]} placeholder={x.placeholder} className="input" /></Field>
                ))}
                <Field label="GPA ≥"><input name="minGpa" inputMode="decimal" defaultValue={f.minGpa} placeholder="3.0" className="input" /></Field>
                <Field label="Status"><select name="status" defaultValue={f.status || ""} className="input"><option value="">All</option><option value="available">Available</option></select></Field>
              </div>
              <div className="flex gap-2 pt-1">
                <button className="btn-ink flex-1">Apply</button>
                {active.length > 0 && <Link href={sport ? `/players?sport=${sport.slug}` : "/players"} className="btn-line">Clear</Link>}
              </div>
            </form>
          </FilterDrawer>
        </aside>

        <section aria-label="Results">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {active.map((k) => <Link key={k} href={qs({ [k]: undefined, page: undefined })} className="chip hover:border-ink">{label(k)}: {f[k]} ✕</Link>)}
            </div>
            <div className="flex flex-wrap items-center gap-1 font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">
              Sort:
              {sorts.map(([v, l]) => (
                <Link key={v} href={qs({ sort: v || undefined, page: undefined })} className={`rounded-full px-2.5 py-1 ${(f.sort || "") === v ? "bg-field text-white" : "hover:text-ink"}`}>{l}</Link>
              ))}
            </div>
          </div>
          {players.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{players.map((p) => <PlayerCard key={p.id} p={p} showSport={!sport} />)}</div>
          ) : (
            <div className="rounded-xl bg-paper-2 p-8 text-center md:p-12">
              <p className="font-display text-3xl font-extrabold uppercase">No {sport ? `${sport.noun} ${sport.athlete}s` : "athletes"} match yet.</p>
              <p className="mx-auto mt-2 max-w-md text-ink-2">Loosen a filter, or check back. New JUCO athletes list every day. You can also go straight to the source in the <Link href="/programs" className="link">program directory</Link>.</p>
              <Link href={`/join/player${sport ? `?sport=${sport.slug}` : ""}`} className="btn-gold mt-6">JUCO athletes: list free</Link>
            </div>
          )}
          {pages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2 font-display text-[15px] font-semibold" aria-label="Pagination">
              {page > 1 && <Link className="btn-line btn-sm" href={qs({ page: String(page - 1) })}>← Prev</Link>}
              <span className="px-3 text-ink-3">Page {page} of {pages}</span>
              {page < pages && <Link className="btn-line btn-sm" href={qs({ page: String(page + 1) })}>Next →</Link>}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="field-label">{label}</span>{children}</label>;
}
