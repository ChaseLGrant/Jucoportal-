import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { AdminToggle, AdminDelete, ProgramEditor } from "@/components/admin-client";
import { LogoutButton } from "@/components/logout-button";
import { SPORT_LIST, isSport, sportName } from "@/lib/sports";
import { schoolHref } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string; sport?: string }> }) {
  const s = await getSession();
  if (s?.role !== "ADMIN") redirect("/login?next=/admin");
  const { tab = "overview", q = "", sport = "" } = await searchParams;
  const since = new Date(Date.now() - 7 * 864e5);
  const [players, players7, coaches, coaches7, programs, withName, withEmail, withPhone, shortlists, views] = await Promise.all([
    prisma.player.count(), prisma.player.count({ where: { createdAt: { gte: since } } }),
    prisma.coachProfile.count(), prisma.coachProfile.count({ where: { createdAt: { gte: since } } }),
    prisma.program.count(), prisma.program.count({ where: { headCoachName: { not: null } } }),
    prisma.program.count({ where: { headCoachEmail: { not: null } } }), prisma.program.count({ where: { headCoachPhone: { not: null } } }),
    prisma.shortlist.count(), prisma.player.aggregate({ _sum: { views: true } }),
  ]);
  const TABS = [["overview", "Overview"], ["players", "Players"], ["coaches", "Coaches"], ["programs", "Programs"]];
  return (
    <div className="wrap py-10">
      <header className="flex flex-col justify-between gap-4 border-b border-ink pb-6 sm:flex-row sm:items-end">
        <div><p className="eyebrow">Admin · {s.name}</p><h1 className="h-display mt-3 text-5xl">Control <span className="italic">room</span></h1></div>
        <div className="flex items-center gap-4"><Link href="/dashboard" className="btn-line btn-sm">My board</Link><LogoutButton /></div>
      </header>
      <nav className="mt-6 flex gap-1 font-display text-[13px] font-semibold uppercase tracking-label">
        {TABS.map(([k, l]) => <Link key={k} href={`/admin?tab=${k}`} className={`rounded-full px-4 py-2 ${tab === k ? "bg-ink text-paper" : "hover:bg-paper-2"}`}>{l}</Link>)}
      </nav>

      {tab === "overview" && (
        <div className="mt-8 space-y-8">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
            {[["Players", players, `+${players7} this week`], ["College coaches", coaches, `+${coaches7} this week`], ["Saved to boards", shortlists, "shortlist adds"], ["Profile views", views._sum.views || 0, "all time"],
              ["Programs", programs, "in directory"], ["Head coach named", withName, `${Math.round((withName / Math.max(programs, 1)) * 100)}% coverage`], ["Coach email", withEmail, `${Math.round((withEmail / Math.max(programs, 1)) * 100)}%`], ["Coach phone", withPhone, `${Math.round((withPhone / Math.max(programs, 1)) * 100)}%`]].map(([l, n, sub]) => (
              <div key={l as string} className="bg-[#FBF9F4] p-5"><p className="eyebrow">{l}</p><p className="num mt-2 text-4xl">{(n as number).toLocaleString()}</p><p className="text-[13px] text-ink-3">{sub}</p></div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <a className="btn-line btn-sm" href="/api/admin/export?what=players">Export players CSV</a>
            <a className="btn-line btn-sm" href="/api/admin/export?what=coaches">Export coaches CSV</a>
            <a className="btn-line btn-sm" href="/api/admin/export?what=programs">Export directory CSV</a>
          </div>
          <Corrections />
          <p className="max-w-2xl text-sm text-ink-3">Daily X post: open any player profile and use &ldquo;Share on X&rdquo;. Every profile has its own share card. Feature a player from the Players tab to pin him to the top of the home page board.</p>
        </div>
      )}

      {tab === "players" && <PlayersTab q={q} />}
      {tab === "coaches" && <CoachesTab />}
      {tab === "programs" && <ProgramsTab q={q} sport={isSport(sport) ? sport : ""} />}
    </div>
  );
}

async function PlayersTab({ q }: { q: string }) {
  const rows = await prisma.player.findMany({
    where: q ? { OR: [{ firstName: { contains: q, mode: "insensitive" } }, { lastName: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] } : {},
    include: { program: { select: { school: true, state: true } }, user: { select: { email: true } } }, orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <div className="mt-8">
      <form className="mb-4 flex max-w-md gap-2"><input type="hidden" name="tab" value="players" /><input name="q" defaultValue={q} className="input" placeholder="Search name or email" /><button className="btn-ink">Go</button></form>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-[#FBF9F4]">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-col gap-2 p-4 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <Link href={`/players/${p.slug}`} className="font-display font-bold text-lg hover:text-field">{p.firstName} {p.lastName}</Link>{p.isTest && <span className="chip ml-2">test</span>}
              <p className="text-[13px] text-ink-3">{sportName(p.sport)} · {p.primaryPosition} · {p.program?.school || p.schoolName} · {p.user?.email || p.email} · {p.views} views · joined {p.createdAt.toLocaleDateString()}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <AdminToggle action="player.publish" id={p.id} value={p.published} on="Live" off="Hidden" />
              <AdminToggle action="player.feature" id={p.id} value={p.featured} on="★ Featured" off="Feature" />
              <AdminDelete action="player.delete" id={p.id} />
            </div>
          </li>
        ))}
        {!rows.length && <li className="p-6 text-ink-3">No players yet.</li>}
      </ul>
    </div>
  );
}

async function CoachesTab() {
  const rows = await prisma.user.findMany({ where: { role: "COACH" }, include: { coach: true, _count: { select: { shortlist: true } } }, orderBy: { createdAt: "desc" }, take: 300 });
  return (
    <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-[#FBF9F4]">
      {rows.map((u) => (
        <li key={u.id} className="flex flex-col gap-2 p-4 md:flex-row md:items-center md:justify-between">
          <div><p className="font-display font-bold text-lg">{u.name}{u.isTest && <span className="chip ml-2">test</span>}</p>
            <p className="text-[13px] text-ink-3">{u.coach?.title ? u.coach.title + ", " : ""}{u.coach?.school} · {sportName(u.coach?.sport)} · {u.coach?.level} · {u.email}{u.coach?.phone ? ` · ${u.coach.phone}` : ""} · {u._count.shortlist} saved</p></div>
          <div className="flex gap-1.5">{u.coach && <AdminToggle action="coach.verify" id={u.coach.id} value={u.coach.verified} on="✓ Verified" off="Verify" />}<AdminDelete action="user.delete" id={u.id} /></div>
        </li>
      ))}
      {!rows.length && <li className="p-6 text-ink-3">No coaches yet.</li>}
    </ul>
  );
}

async function ProgramsTab({ q, sport }: { q: string; sport: string }) {
  const rows = await prisma.program.findMany({
    where: { ...(sport ? { sport } : {}), ...(q ? { school: { contains: q, mode: "insensitive" } } : { OR: [{ headCoachName: null }, { headCoachEmail: null }, { headCoachPhone: null }] }) },
    orderBy: [{ school: "asc" }, { sport: "asc" }], take: 600 });
  const bySport = await prisma.program.groupBy({ by: ["sport"], _count: { _all: true, headCoachName: true } });
  return (
    <div className="mt-8">
      <p className="mb-3 text-sm text-ink-3">{q ? "Search results." : `Coverage gaps: ${rows.length} programs missing a coach name, email or phone.`} Fill from the college&rsquo;s official staff page and paste that page as the source.</p>
      <div className="mb-4 flex flex-wrap gap-1.5 font-display text-[13px] font-semibold">
        <Link href="/admin?tab=programs" className={`chip ${!sport ? "!border-ink" : ""}`}>All sports</Link>
        {SPORT_LIST.filter((s) => bySport.some((b) => b.sport === s.slug)).map((s) => { const b = bySport.find((x) => x.sport === s.slug)!; return (
          <Link key={s.slug} href={`/admin?tab=programs&sport=${s.slug}`} className={`chip ${sport === s.slug ? "!border-ink" : ""}`}>{s.name} · {b._count.headCoachName}/{b._count._all} coaches</Link>); })}
      </div>
      <form className="mb-4 flex max-w-md gap-2"><input type="hidden" name="tab" value="programs" />{sport && <input type="hidden" name="sport" value={sport} />}<input name="q" defaultValue={q} className="input" placeholder="Find a school" /><button className="btn-ink">Go</button></form>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-[#FBF9F4]">
        {rows.map((p) => (
          <li key={p.id} className="p-4">
            <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
              <div><Link href={schoolHref(p, p.sport)} className="font-display font-bold text-lg hover:text-field">{p.school}</Link> <span className="chip ml-1">{sportName(p.sport)}</span>
                <p className="text-[13px] text-ink-3">{p.division} · {p.state} · {p.headCoachName || "— no coach"} · {p.headCoachEmail || "— no email"} · {p.headCoachPhone || "— no phone"}{p.athleticsUrl && <> · <a className="underline" target="_blank" href={p.athleticsUrl}>athletics site</a></>}</p></div>
              <div className="flex flex-wrap gap-1.5"><ProgramEditor p={p} /><ProgramEditor p={p} addSport /></div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function Corrections() {
  const rows = await prisma.correction.findMany({ where: { resolved: false }, orderBy: { createdAt: "desc" }, take: 50 });
  const progs = await prisma.program.findMany({ where: { id: { in: rows.map((r) => r.programId).filter(Boolean) as string[] } }, select: { id: true, school: true, slug: true } });
  return (
    <section>
      <h2 className="border-t border-ink pt-3 font-display font-bold text-2xl">Reported changes <span className="num text-base text-ink-3">{rows.length}</span></h2>
      <ul className="mt-3 divide-y divide-line">
        {rows.map((r) => { const pg = progs.find((x) => x.id === r.programId); return (
          <li key={r.id} className="flex flex-col justify-between gap-2 py-3 md:flex-row md:items-center">
            <div className="text-[14px]">{pg && <Link className="font-medium underline" href={`/admin?tab=programs&q=${encodeURIComponent(pg.school)}`}>{pg.school}</Link>} <span className="text-ink-2">{r.message}</span> <span className="text-ink-3">{r.contact ? `· ${r.contact}` : ""} · {r.createdAt.toLocaleDateString()}</span></div>
            <AdminToggle action="correction.resolve" id={r.id} value={false} on="Resolved" off="Mark resolved" />
          </li>); })}
        {!rows.length && <li className="py-3 text-sm text-ink-3">Nothing open.</li>}
      </ul>
    </section>
  );
}
