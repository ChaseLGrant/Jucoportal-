import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { STATES, stateFromSlug, stateSlug, regionOf, REGIONS } from "@/lib/geo";
import { GroupPage } from "@/components/group-page";
import { SPORTS, isSport } from "@/lib/sports";

export const revalidate = 3600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }
type P = Promise<{ sport: string; st: string }>;

async function load(params: P) {
  const { sport: s, st } = await params;
  const code = stateFromSlug(st);
  if (!isSport(s) || !code) return null;
  const [programs, players] = await Promise.all([
    prisma.program.count({ where: { sport: s, state: code } }),
    prisma.player.count({ where: { sport: s, published: true, program: { state: code } } }),
  ]);
  return programs || players ? { sport: SPORTS[s], code, programs, players } : null;
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { robots: { index: false } };
  const n = STATES[d.code];
  return {
    title: `JUCO ${d.sport.name} in ${n}: ${d.programs} Programs, ${d.sport.athlete === "player" ? "Players" : "Athletes"} & Coach Contacts`,
    description: `Junior college ${d.sport.noun} in ${n}: ${d.sport.athlete}s available to transfer and ${d.programs} JUCO ${d.sport.noun} programs with each head coach's phone and email.`,
    alternates: { canonical: `/${d.sport.slug}/state/${stateSlug(d.code)}` },
  };
}

export default async function SportState({ params }: { params: P }) {
  const d = await load(params);
  if (!d) notFound();
  const { sport, code } = d;
  const n = STATES[code];
  const region = regionOf(code);
  const neighbors = region ? REGIONS[region].filter((s) => s !== code) : [];
  const [confs, nearby] = await Promise.all([
    prisma.program.findMany({ where: { sport: sport.slug, state: code, conferenceSlug: { not: null } }, distinct: ["conferenceSlug"], select: { conference: true, conferenceSlug: true } }),
    prisma.program.groupBy({ by: ["state"], where: { sport: sport.slug, state: { in: neighbors } } }),
  ]);
  return (
    <GroupPage sport={sport} kicker={`JUCO ${sport.noun} · ${n}`} path={`/${sport.slug}/state/${stateSlug(code)}`} where={{ state: code }}
      h1={<>JUCO {sport.name.toLowerCase()} in <span className="italic">{n}</span></>}
      intro={`Every junior college ${sport.noun} program in ${n} on the portal, with the head coach's direct line, and the ${n} JUCO ${sport.athlete}s looking to move on to a four-year program.`}
      crumbs={[{ name: `JUCO ${sport.name}`, href: `/${sport.slug}` }]}
      related={[
        ...confs.map((x) => ({ href: `/${sport.slug}/conference/${x.conferenceSlug}`, label: x.conference! })),
        ...nearby.filter((x) => x.state).map((x) => ({ href: `/${sport.slug}/state/${stateSlug(x.state!)}`, label: `JUCO ${sport.noun} in ${STATES[x.state!]}` })),
        { href: `/states/${stateSlug(code)}`, label: `Every JUCO sport in ${n}` },
      ]} />
  );
}
