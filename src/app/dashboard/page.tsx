import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { publicPlayerSelect, keyLine, schoolOf } from "@/lib/data";
import { sportOf } from "@/lib/sports";
import { ProfileBuilder, type BuilderPlayer } from "@/components/profile-builder";
import { LogoutButton } from "@/components/logout-button";
import { BoardNote, RemoveFromBoard } from "@/components/board-client";
import { Avatar } from "@/components/avatar";
import { telHref } from "@/components/contact";
import { VisibilityToggle } from "@/components/visibility-toggle";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const s = await getSession();
  if (!s) redirect("/login?next=/dashboard");
  const welcome = (await searchParams).welcome;

  if (s.role === "PLAYER") {
    const p = await prisma.player.findUnique({ where: { userId: s.uid }, include: { program: { select: { id: true, school: true, state: true, association: true } } } });
    if (!p) redirect("/join/player");
    const init: BuilderPlayer = {
      id: p.id, slug: p.slug, sport: p.sport, firstName: p.firstName, lastName: p.lastName, primaryPosition: p.primaryPosition, positions: p.positions,
      bats: p.bats, throws: p.throws, heightIn: p.heightIn, weightLb: p.weightLb, classYear: p.classYear, gradYear: p.gradYear, transferTerm: p.transferTerm,
      eligibility: p.eligibility, status: p.status, committedTo: p.committedTo, hometown: p.hometown, homeState: p.homeState, highSchool: p.highSchool,
      measurables: (p.measurables || {}) as Record<string, string>, stats: (p.stats || {}) as BuilderPlayer["stats"], statsSeason: p.statsSeason, videos: p.videos,
      gpa: p.gpa, units: p.units, major: p.major, academicNotes: p.academicNotes, email: p.email, phone: p.phone, twitter: p.twitter, bio: p.bio,
      published: p.published, hasPhoto: !!p.photoType, photoSrc: p.photoType ? `/api/photo/${p.id}?v=${p.photoUpdatedAt?.getTime() || 0}` : null,
      school: p.program ? { id: p.program.id, school: p.program.school, state: p.program.state, division: p.program.association } : p.schoolName ? { school: p.schoolName } : null,
      views: p.views,
    };
    return (
      <div className="wrap py-10 pb-20">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">{welcome ? "You're on the board" : "Your profile"}</p>
            <h1 className="h-display mt-3 text-5xl">{welcome ? <>Welcome, <span className="italic">{p.firstName}</span>.</> : <>{p.firstName} <span className="italic">{p.lastName}</span></>}</h1>
            {welcome && <p className="mt-3 max-w-xl text-ink-2">Your profile is live. Every section you add moves you up in coach searches. Start with a photo and your numbers for {sportOf(p.sport).noun}.</p>}
          </div>
          <LogoutButton />
        </header>
        <div className="mb-10"><VisibilityToggle initial={p.published} slug={p.slug} /></div>
        <ProfileBuilder initial={init} />
      </div>
    );
  }

  // Coach / admin board
  const [me, board] = await Promise.all([
    prisma.user.findUnique({ where: { id: s.uid }, include: { coach: true } }),
    prisma.shortlist.findMany({ where: { userId: s.uid }, orderBy: { createdAt: "desc" }, include: { player: { select: { ...publicPlayerSelect, email: true, phone: true } } } }),
  ]);
  return (
    <div className="wrap py-10 pb-20">
      <header className="flex flex-col justify-between gap-4 border-b border-ink pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">{me?.coach ? `${me.coach.school} · ${sportOf(me.coach.sport).name} · ${me.coach.level}` : "Admin"}{me?.coach?.verified ? " · ✓ Verified" : ""}</p>
          <h1 className="h-display mt-3 text-5xl">Your <span className="italic">board</span></h1>
          <p className="mt-2 text-ink-2">{board.length} saved {board.length === 1 ? "athlete" : "athletes"}.</p>
        </div>
        <div className="flex items-center gap-4">
          {s.role === "ADMIN" && <Link href="/admin" className="btn-line btn-sm">Admin</Link>}
          <Link href={me?.coach ? `/players?sport=${me.coach.sport}` : "/players"} className="btn-ink btn-sm">Search {me?.coach ? sportOf(me.coach.sport).name.toLowerCase() : "athletes"}</Link><LogoutButton />
        </div>
      </header>
      {board.length ? (
        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {board.map(({ player: p, note }) => {
            const cp = p.program?.headCoachPhone || p.program?.athleticsPhone;
            return (
              <li key={p.id} className="grid gap-4 p-4 md:grid-cols-[64px_1.2fr_1fr_1.3fr] md:items-center">
                <div className="h-20 w-16 overflow-hidden rounded-lg"><Avatar p={p} text="text-xl" /></div>
                <div className="min-w-0">
                  <Link href={`/players/${p.slug}`} className="font-display font-bold text-xl hover:text-field">{p.firstName} {p.lastName}</Link>
                  <p className="truncate text-[13px] text-ink-3">{sportOf(p.sport).name} · {p.primaryPosition} · {schoolOf(p)} · {p.transferTerm || p.gradYear || ""}</p>
                  <p className="num mt-1 text-[12px] text-ink-2">{keyLine(p).map((k) => `${k.label} ${k.value}`).join("  ·  ")}</p>
                </div>
                <div className="space-y-1.5 text-[13px]">
                  <p className="eyebrow">Athlete</p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.phone ? <a href={telHref(p.phone)} className="chip hover:border-ink">Call {p.phone}</a> : null}
                    {p.email ? <a href={`mailto:${p.email}`} className="chip hover:border-ink">Email</a> : null}
                    {!p.phone && !p.email && <span className="text-ink-4">No direct contact</span>}
                  </div>
                  <p className="eyebrow pt-1">JUCO coach {p.program?.headCoachName ? `· ${p.program.headCoachName}` : ""}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {cp && <a href={telHref(cp)} className="chip hover:border-ink">Call</a>}
                    {p.program?.headCoachEmail && <a href={`mailto:${p.program.headCoachEmail}`} className="chip hover:border-ink">Email</a>}
                  </div>
                </div>
                <div className="space-y-2"><BoardNote playerId={p.id} initial={note || ""} /><RemoveFromBoard playerId={p.id} /></div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-8 rounded-2xl border border-dashed border-ink/30 p-10 text-center">
          <p className="font-display font-bold text-3xl">Your board is empty.</p>
          <p className="mx-auto mt-2 max-w-md text-ink-2">Search athletes and tap &ldquo;Save to board&rdquo; on any profile. Notes you add here are private to you.</p>
          <Link href={me?.coach ? `/players?sport=${me.coach.sport}` : "/players"} className="btn-ink mt-6">Search athletes</Link>
        </div>
      )}
    </div>
  );
}
