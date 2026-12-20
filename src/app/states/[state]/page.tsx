import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { STATES, stateFromSlug, stateSlug, regionOf, REGIONS } from "@/lib/geo";
import { GroupPage } from "@/components/group-page";

export const revalidate = 3600;
export async function generateStaticParams() {
  const s = await prisma.program.groupBy({ by: ["state"] }).catch(() => []);
  return s.filter((x) => x.state && STATES[x.state]).map((x) => ({ state: stateSlug(x.state!) }));
}

export async function generateMetadata({ params }: { params: Promise<{ state: string }> }): Promise<Metadata> {
  const code = stateFromSlug((await params).state);
  if (!code) return { robots: { index: false } };
  const n = STATES[code];
  const c = await prisma.program.count({ where: { state: code } });
  return {
    title: `JUCO Baseball Players in ${n}: ${c} Programs & Coach Contacts`,
    description: `Junior college baseball players in ${n} available to transfer, plus all ${c} ${n} JUCO baseball programs with each head coach's phone and email.`,
    alternates: { canonical: `/states/${stateSlug(code)}` },
  };
}

export default async function StatePage({ params }: { params: Promise<{ state: string }> }) {
  const code = stateFromSlug((await params).state);
  if (!code) notFound();
  const c = await prisma.program.count({ where: { state: code } });
  if (!c) notFound();
  const n = STATES[code];
  const region = regionOf(code);
  const neighbors = region ? REGIONS[region].filter((s) => s !== code) : [];
  const confs = await prisma.program.findMany({ where: { state: code, conferenceSlug: { not: null } }, distinct: ["conferenceSlug"], select: { conference: true, conferenceSlug: true } });
  return (
    <GroupPage kicker={`JUCO baseball · ${n}`} path={`/states/${stateSlug(code)}`} where={{ state: code }}
      h1={<>JUCO baseball players in <span className="italic">{n}</span></>}
      intro={`Every junior college baseball program in ${n}, with the head coach's direct line, and the ${n} JUCO players who are on the board and looking to move on to a four-year program.`}
      crumbs={[{ name: "States", href: "/states" }]}
      related={[...confs.map((x) => ({ href: `/conferences/${x.conferenceSlug}`, label: x.conference! })), ...neighbors.map((s) => ({ href: `/states/${stateSlug(s)}`, label: `JUCO baseball in ${STATES[s]}` }))]} />
  );
}
