import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { GroupPage } from "@/components/group-page";
import { STATES, stateSlug } from "@/lib/geo";

export const revalidate = 3600;
export async function generateStaticParams() {
  const s = await prisma.program.findMany({ where: { conferenceSlug: { not: null } }, distinct: ["conferenceSlug"], select: { conferenceSlug: true } }).catch(() => []);
  return s.map((x) => ({ slug: x.conferenceSlug! }));
}
const conf = cache((slug: string) => prisma.program.findFirst({ where: { conferenceSlug: slug }, select: { conference: true, division: true, association: true } }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = (await params).slug; const c = await conf(slug);
  if (!c) return { robots: { index: false } };
  const n = await prisma.program.count({ where: { conferenceSlug: slug } });
  return {
    title: `${c.conference} JUCO Baseball: ${n} Programs, Players & Coach Contacts`,
    description: `${c.conference} (${c.association}) junior college baseball: all ${n} programs with head coach phone and email, plus players available to transfer.`,
    alternates: { canonical: `/conferences/${slug}` },
  };
}

export default async function ConfPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug; const c = await conf(slug);
  if (!c) notFound();
  const states = await prisma.program.findMany({ where: { conferenceSlug: slug, state: { not: null } }, distinct: ["state"], select: { state: true } });
  const others = await prisma.program.findMany({ where: { association: c.association, conferenceSlug: { not: null, notIn: [slug] } }, distinct: ["conferenceSlug"], select: { conference: true, conferenceSlug: true }, orderBy: { conference: "asc" } });
  return (
    <GroupPage kicker={`${c.association} · Conference`} path={`/conferences/${slug}`} where={{ conferenceSlug: slug }}
      h1={<>{c.conference} <span className="italic">JUCO baseball</span></>}
      intro={`Every ${c.conference} baseball program with its head coach's phone and email, plus the players from this ${c.association === "NJCAA" ? "region" : "conference"} who are available to transfer.`}
      crumbs={[{ name: "Conferences", href: "/conferences" }]}
      related={[...states.map((s) => ({ href: `/states/${stateSlug(s.state!)}`, label: `JUCO baseball in ${STATES[s.state!] || s.state}` })), ...others.map((o) => ({ href: `/conferences/${o.conferenceSlug}`, label: o.conference! }))]} />
  );
}
