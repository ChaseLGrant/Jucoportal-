import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GroupPage } from "@/components/group-page";
import { LEVELS } from "@/lib/sports";

export const revalidate = 3600;
const NAMES: Record<string, string> = { "NJCAA D1": "NJCAA Division I", "NJCAA D2": "NJCAA Division II", "NJCAA D3": "NJCAA Division III", CCCAA: "California Community College (CCCAA)", NWAC: "Northwest Athletic Conference (NWAC)" };
const from = (slug: string) => LEVELS.find((l) => l.toLowerCase().replace(/ /g, "-") === slug);
export function generateStaticParams() { return LEVELS.map((l) => ({ slug: l.toLowerCase().replace(/ /g, "-") })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const l = from((await params).slug);
  if (!l) return { robots: { index: false } };
  return {
    title: `${NAMES[l]} Baseball: Programs, Players & Head Coach Contacts`,
    description: `Every ${NAMES[l]} baseball program with the head coach's phone and email, plus JUCO players available to transfer.`,
    alternates: { canonical: `/levels/${(await params).slug}` },
  };
}
export default async function LevelPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug; const l = from(slug);
  if (!l) notFound();
  return (
    <GroupPage kicker={`Level · ${l}`} path={`/levels/${slug}`} where={{ division: l }} h1={<>{NAMES[l]} <span className="italic">baseball</span></>}
      intro={`All ${NAMES[l]} baseball programs on The JUCO Portal with the head coach's direct line, plus their players on the board.`}
      crumbs={[{ name: "Programs", href: "/programs" }]}
      related={LEVELS.filter((x) => x !== l).map((x) => ({ href: `/levels/${x.toLowerCase().replace(/ /g, "-")}`, label: NAMES[x] }))} />
  );
}
