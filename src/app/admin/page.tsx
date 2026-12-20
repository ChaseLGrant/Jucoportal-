import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { AdminToggle, AdminDelete, ProgramEditor } from "@/components/admin-client";
import { LogoutButton } from "@/components/logout-button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string }> }) {
  const s = await getSession();
  if (s?.role !== "ADMIN") redirect("/login?next=/admin");
  const { tab = "overview", q = "" } = await searchParams;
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
      <nav className="mt-6 flex gap-1 font-mono text-[12px] uppercase tracking-wider">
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
      {tab === "programs" && <ProgramsTab q={q} />}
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
              <Link href={`/players/${p.slug}`} className="font-serif text-lg hover:text-field">{p.firstName} {p.lastName}</Link>{p.isTest && <span className="chip ml-2">test</span>}
              <p className="text-[13px] text-ink-3">{p.primaryPosition} · {p.program?.school || p.schoolName} · {p.user?.email || p.email} · {p.views} views · joined {p.createdAt.toLocaleDateString()}</p>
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
          <div><p className="font-serif text-lg">{u.name}{u.isTest && <span className="chip ml-2">test</span>}</p>
            <p className="text-[13px] text-ink-3">{u.coach?.title ? u.coach.title + ", " : ""}{u.coach?.school} · {u.coach?.level} · {u.email}{u.coach?.phone ? ` · ${u.coach.phone}` : ""} · {u._count.shortlist} saved</p></div>
          <div className="flex gap-1.5">{u.coach && <AdminToggle action="coach.verify" id={u.coach.id} value={u.coach.verified} on="✓ Verified" off="Verify" />}<AdminDelete action="user.delete" id={u.id} /></div>
        </li>
      ))}
      {!rows.length && <li className="p-6 text-ink-3">No coaches yet.</li>}
    </ul>
  );
}

async function ProgramsTab({ q }: { q: string }) {
  const rows = await prisma.program.findMany({
    where: q ? { school: { contains: q, mode: "insensitive" } } : { OR: [{ headCoachName: null }, { headCoachEmail: null }, { headCoachPhone: null }] },
    orderBy: [{ division: "asc" }, { school: "asc" }], take: 600 });
  return (
    <div className="mt-8">
      <p className="mb-3 text-sm text-ink-3">{q ? "Search results." : `Coverage gaps: ${rows.length} programs missing a coach name, email or phone.`} Fill from the college&rsquo;s official staff page and paste that page as the source.</p>
      <form className="mb-4 flex max-w-md gap-2"><input type="hidden" name="tab" value="programs" /><input name="q" defaultValue={q} className="input" placeholder="Find a school" /><button className="btn-ink">Go</button></form>
      <ul className="divide-y divide-line rounded-2xl border border-line bg-[#FBF9F4]">
        {rows.map((p) => (
          <li key={p.id} className="p-4">
            <div className="flex flex-col justify-between gap-2 md:flex-row md:items-center">
              <div><Link href={`/programs/${p.slug}`} className="font-serif text-lg hover:text-field">{p.school}</Link>
                <p className="text-[13px] text-ink-3">{p.division} · {p.state} · {p.headCoachName || "— no coach"} · {p.headCoachEmail || "— no email"} · {p.headCoachPhone || "— no phone"}{p.athleticsUrl && <> · <a className="underline" target="_blank" href={p.athleticsUrl}>athletics site</a></>}</p></div>
              <ProgramEditor p={p} />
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
      <h2 className="border-t border-ink pt-3 font-serif text-2xl">Reported changes <span className="num text-base text-ink-3">{rows.length}</span></h2>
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
