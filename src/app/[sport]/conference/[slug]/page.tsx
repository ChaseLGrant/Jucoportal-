import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { GroupPage } from "@/components/group-page";
import { STATES, stateSlug } from "@/lib/geo";
import { SPORTS, isSport } from "@/lib/sports";

export const revalidate = 3600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }
type P = Promise<{ sport: string; slug: string }>;
const conf = cache((sport: string, slug: string) => prisma.program.findFirst({ where: { sport, conferenceSlug: slug }, select: { conference: true, association: true } }));

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const { sport: s, slug } = await params;
  const c = isSport(s) ? await conf(s, slug) : null;
  if (!c) return { robots: { index: false } };
  const sport = SPORTS[s];
  const n = await prisma.program.count({ where: { sport: s, conferenceSlug: slug } });
  return {
    title: `${c.conference} JUCO ${sport.name}: ${n} Programs, ${sport.athlete === "player" ? "Players" : "Athletes"} & Coach Contacts`,
    description: `${c.conference} (${c.association}) junior college ${sport.noun}: all ${n} programs with head coach phone and email, plus ${sport.athlete}s available to transfer.`,
    alternates: { canonical: `/${s}/conference/${slug}` },
  };
}

export default async function SportConf({ params }: { params: P }) {
  const { sport: s, slug } = await params;
  const c = isSport(s) ? await conf(s, slug) : null;
  if (!c) notFound();
  const sport = SPORTS[s];
  const [states, others] = await Promise.all([
    prisma.program.findMany({ where: { sport: s, conferenceSlug: slug, state: { not: null } }, distinct: ["state"], select: { state: true } }),
    prisma.program.findMany({ where: { sport: s, association: c.association, conferenceSlug: { not: null, notIn: [slug] } }, distinct: ["conferenceSlug"], select: { conference: true, conferenceSlug: true }, orderBy: { conference: "asc" } }),
  ]);
  return (
    <GroupPage sport={sport} kicker={`${c.association} · ${sport.name}`} path={`/${s}/conference/${slug}`} where={{ conferenceSlug: slug }}
      h1={<>{c.conference} <span className="italic">JUCO {sport.name.toLowerCase()}</span></>}
      intro={`Every ${c.conference} ${sport.noun} program with its head coach's phone and email, plus the ${sport.athlete}s from this ${c.association === "NJCAA" ? "region" : "conference"} who are available to transfer.`}
      crumbs={[{ name: `JUCO ${sport.name}`, href: `/${s}` }, { name: "Conferences", href: "/conferences" }]}
      related={[...states.map((x) => ({ href: `/${s}/state/${stateSlug(x.state!)}`, label: `JUCO ${sport.noun} in ${STATES[x.state!] || x.state}` })), ...others.map((o) => ({ href: `/${s}/conference/${o.conferenceSlug}`, label: o.conference! }))]} />
  );
}
