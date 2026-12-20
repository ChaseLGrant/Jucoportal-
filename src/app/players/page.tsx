import type { Metadata } from "next";
import Link from "next/link";
import { searchPlayers, type PlayerFilters } from "@/lib/data";
import { PlayerCard } from "@/components/player-card";
import { FilterDrawer } from "@/components/filter-drawer";
import { BASEBALL, LEVELS } from "@/lib/sports";
import { STATES, REGIONS } from "@/lib/geo";

type SP = Promise<Record<string, string | string[] | undefined>>;
const KEYS: (keyof PlayerFilters)[] = ["q", "pos", "state", "region", "level", "year", "bats", "throws", "minAvg", "maxEra", "minFb", "minEv", "minGpa", "status", "sort", "page"];

function read(sp: Record<string, string | string[] | undefined>): PlayerFilters {
  const f: PlayerFilters = {};
  for (const k of KEYS) { const v = sp[k]; if (typeof v === "string" && v.trim()) f[k] = v.trim().slice(0, 80); }
  return f;
}

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const f = read(await searchParams);
  const pos = BASEBALL.positions.find((p) => p.code === f.pos);
  const filtered = Object.keys(f).length > 0;
  return {
    title: pos ? `JUCO ${pos.label}s available to transfer` : "Search JUCO baseball players",
    description: "Search junior college baseball players by position, state, level, transfer year, velocity, exit velo, AVG, ERA and GPA. Every card shows the JUCO head coach's phone and email.",
    alternates: { canonical: "/players" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function PlayersPage({ searchParams }: { searchParams: SP }) {
  const f = read(await searchParams);
  const { players, total, page, pages } = await searchPlayers(f);
  const active = KEYS.filter((k) => k !== "page" && k !== "sort" && f[k]);
  const qs = (patch: Partial<PlayerFilters>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...f, ...patch })) if (v) p.set(k, String(v));
    return `/players${p.size ? "?" + p : ""}`;
  };
  const years = [2027, 2028, 2029];

  return (
    <div className="wrap py-10 md:py-14">
      <header className="border-b border-ink pb-6">
        <p className="eyebrow">The board · Baseball</p>
        <h1 className="h-display mt-3 text-5xl md:text-7xl">Available JUCO players</h1>
        <p className="mt-3 text-ink-2"><span className="num">{total}</span> {total === 1 ? "player" : "players"}{active.length ? " match your filters" : " listed"}.</p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[280px_1fr]">
        <aside>
          <FilterDrawer count={active.length}>
            <form method="get" action="/players" className="mt-4 space-y-5 lg:mt-0">
              <Field label="Search"><input name="q" defaultValue={f.q} placeholder="Name, school, hometown" className="input" /></Field>
              <Field label="Position">
                <select name="pos" defaultValue={f.pos || ""} className="input">
                  <option value="">Any</option><option value="P">Any pitcher</option>
                  {BASEBALL.positions.map((p) => <option key={p.code} value={p.code}>{p.code} · {p.label}</option>)}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Transfer year">
                  <select name="year" defaultValue={f.year || ""} className="input"><option value="">Any</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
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
              <div className="grid grid-cols-2 gap-3">
                <Field label="Bats"><select name="bats" defaultValue={f.bats || ""} className="input"><option value="">Any</option><option>R</option><option>L</option><option>S</option></select></Field>
                <Field label="Throws"><select name="throws" defaultValue={f.throws || ""} className="input"><option value="">Any</option><option>R</option><option>L</option></select></Field>
              </div>
              <p className="eyebrow border-t border-line pt-4">Numbers</p>
              <div className="grid grid-cols-2 gap-3">
                <Field label="FB velo ≥"><input name="minFb" inputMode="decimal" defaultValue={f.minFb} placeholder="88" className="input" /></Field>
                <Field label="Exit velo ≥"><input name="minEv" inputMode="decimal" defaultValue={f.minEv} placeholder="95" className="input" /></Field>
                <Field label="AVG ≥"><input name="minAvg" inputMode="decimal" defaultValue={f.minAvg} placeholder=".300" className="input" /></Field>
                <Field label="ERA ≤"><input name="maxEra" inputMode="decimal" defaultValue={f.maxEra} placeholder="4.00" className="input" /></Field>
                <Field label="GPA ≥"><input name="minGpa" inputMode="decimal" defaultValue={f.minGpa} placeholder="3.0" className="input" /></Field>
                <Field label="Status"><select name="status" defaultValue={f.status || ""} className="input"><option value="">All</option><option value="available">Available</option></select></Field>
              </div>
              <div className="flex gap-2 pt-1">
                <button className="btn-ink flex-1">Apply</button>
                {active.length > 0 && <Link href="/players" className="btn-line">Clear</Link>}
              </div>
            </form>
          </FilterDrawer>
        </aside>

        <section aria-label="Results">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {active.map((k) => <Link key={k} href={qs({ [k]: undefined, page: undefined })} className="chip hover:border-ink">{k}: {f[k]} ✕</Link>)}
            </div>
            <div className="flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider text-ink-3">
              Sort:
              {[["", "Newest"], ["velo", "Velo"], ["avg", "AVG"], ["gpa", "GPA"], ["name", "Name"]].map(([v, l]) => (
                <Link key={v} href={qs({ sort: v || undefined, page: undefined })} className={`rounded-full px-2.5 py-1 ${(f.sort || "") === v ? "bg-ink text-paper" : "hover:text-ink"}`}>{l}</Link>
              ))}
            </div>
          </div>
          {players.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{players.map((p) => <PlayerCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="rounded-2xl border border-dashed border-ink/30 p-10 text-center">
              <p className="font-serif text-3xl">No players match yet.</p>
              <p className="mx-auto mt-2 max-w-md text-ink-2">Loosen a filter, or check back. New JUCO players list every day. You can also go straight to the source in the <Link href="/programs" className="link">program directory</Link>.</p>
            </div>
          )}
          {pages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-2 font-mono text-sm" aria-label="Pagination">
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
