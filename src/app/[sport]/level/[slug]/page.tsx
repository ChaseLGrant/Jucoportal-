import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { GroupPage } from "@/components/group-page";
import { LEVELS, LEVEL_NAMES, SPORTS, isSport } from "@/lib/sports";
import { levelSlug } from "@/lib/geo";

export const revalidate = 3600;
export const dynamicParams = true;
export async function generateStaticParams() { return []; }
type P = Promise<{ sport: string; slug: string }>;

async function load(params: P) {
  const { sport: s, slug } = await params;
  const l = LEVELS.find((x) => levelSlug(x) === slug);
  if (!isSport(s) || !l) return null;
  const n = await prisma.program.count({ where: { sport: s, division: l } });
  return n ? { sport: SPORTS[s], l, slug, n } : null;
}

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const d = await load(params);
  if (!d) return { robots: { index: false } };
  return {
    title: `${LEVEL_NAMES[d.l]} ${d.sport.name}: Programs, ${d.sport.athlete === "player" ? "Players" : "Athletes"} & Head Coach Contacts`,
    description: `Every ${LEVEL_NAMES[d.l]} ${d.sport.noun} program with the head coach's phone and email, plus JUCO ${d.sport.athlete}s available to transfer.`,
    alternates: { canonical: `/${d.sport.slug}/level/${d.slug}` },
  };
}
export default async function SportLevel({ params }: { params: P }) {
  const d = await load(params);
  if (!d) notFound();
  const { sport, l, slug } = d;
  const others = await prisma.program.groupBy({ by: ["division"], where: { sport: sport.slug, division: { in: LEVELS.filter((x) => x !== l) as string[] } } });
  return (
    <GroupPage sport={sport} kicker={`Level · ${l}`} path={`/${sport.slug}/level/${slug}`} where={{ division: l }} h1={<>{LEVEL_NAMES[l]} <span className="italic">{sport.name.toLowerCase()}</span></>}
      intro={`All ${LEVEL_NAMES[l]} ${sport.noun} programs on The JUCO Portal with the head coach's direct line, plus their ${sport.athlete}s on the board.`}
      crumbs={[{ name: `JUCO ${sport.name}`, href: `/${sport.slug}` }]}
      related={others.map((x) => ({ href: `/${sport.slug}/level/${levelSlug(x.division)}`, label: `${LEVEL_NAMES[x.division] || x.division} ${sport.noun}` }))} />
  );
}
