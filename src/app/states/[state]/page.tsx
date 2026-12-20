import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { STATES, stateFromSlug, stateSlug, regionOf, REGIONS } from "@/lib/geo";
import { GroupPage } from "@/components/group-page";
import { SPORT_LIST } from "@/lib/sports";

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
    title: `JUCO Athletes in ${n}: ${c} Sport Programs & Coach Contacts`,
    description: `Junior college athletes in ${n} available to transfer in every sport, plus ${n} JUCO programs with each head coach's phone and email.`,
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
  const sports = await prisma.program.groupBy({ by: ["sport"], where: { state: code } });
  return (
    <GroupPage kicker={`JUCO athletics · ${n}`} path={`/states/${stateSlug(code)}`} where={{ state: code }}
      h1={<>JUCO athletes in <span className="italic">{n}</span></>}
      intro={`Junior college programs in ${n} across every sport on the portal, with each head coach's direct line, and the ${n} JUCO athletes who are on the board and looking to move on to a four-year program.`}
      crumbs={[{ name: "States", href: "/states" }]}
      related={[...SPORT_LIST.filter((s) => sports.some((x) => x.sport === s.slug)).map((s) => ({ href: `/${s.slug}/state/${stateSlug(code)}`, label: `JUCO ${s.noun} in ${n}` })), ...neighbors.map((s) => ({ href: `/states/${stateSlug(s)}`, label: `JUCO athletes in ${STATES[s]}` }))]} />
  );
}
