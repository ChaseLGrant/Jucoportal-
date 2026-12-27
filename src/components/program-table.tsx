import Link from "next/link";
import { telHref } from "./contact";
import { schoolHref, type ProgramCard } from "@/lib/data";
import { sportName } from "@/lib/sports";
import { SchoolLogo } from "./school-logo";

export type ProgramRow = Pick<ProgramCard, "id" | "slug" | "schoolSlug" | "sport" | "school" | "city" | "state" | "division" | "conference" | "headCoachName" | "headCoachEmail" | "headCoachPhone" | "athleticsPhone">;

export function ProgramTable({ programs, showState = true, showSport = false }: { programs: ProgramRow[]; showState?: boolean; showSport?: boolean }) {
  if (!programs.length) return <p className="text-ink-3">No programs found.</p>;
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="hidden grid-cols-[1.4fr_1fr_1.1fr_auto] gap-4 border-b border-line bg-paper-2 px-5 py-3 font-display text-[14px] font-bold uppercase tracking-label text-ink-2 md:grid">
        <span>Program</span><span>{showSport ? "Sport · level" : "Level"}</span><span>Head coach</span><span className="w-[164px] text-right">Contact</span>
      </div>
      <ul className="divide-y divide-line">
        {programs.map((p) => {
          const phone = p.headCoachPhone || p.athleticsPhone;
          return (
            <li key={p.id} className="grid gap-2.5 px-4 py-4 md:grid-cols-[1.4fr_1fr_1.1fr_auto] md:items-center md:gap-4 md:px-5">
              <Link href={schoolHref(p, p.sport)} className="group flex min-w-0 items-center gap-3.5">
                <SchoolLogo slug={p.schoolSlug} name={p.school} size={44} />
                <span className="min-w-0">
                  <span className="block font-display text-[19px] font-bold uppercase leading-tight group-hover:text-field">{p.school}</span>
                  <span className="block text-[13px] text-ink-3">{[p.city, showState ? p.state : null].filter(Boolean).join(", ")}</span>
                </span>
              </Link>
              <p className="pl-[58px] font-display text-[14px] font-semibold uppercase tracking-label text-ink-2 md:pl-0">{showSport && <span className="block text-field">{sportName(p.sport)}</span>}{p.division}{p.conference && !p.conference.startsWith(p.division) ? <span className="block normal-case tracking-normal text-ink-3">{p.conference}</span> : null}</p>
              <div className="min-w-0 pl-[58px] text-[15px] md:pl-0">
                {p.headCoachName ? <p className="truncate">{p.headCoachName}</p> : <p className="text-ink-4">Not listed yet</p>}
                {p.headCoachEmail && <p className="truncate text-[13px] text-ink-3">{p.headCoachEmail}</p>}
              </div>
              <div className="flex gap-2 pl-[58px] md:w-[164px] md:justify-end md:pl-0">
                {phone && <a href={telHref(phone)} title={phone} className="rounded-md bg-field px-3.5 py-2 font-display text-[14px] font-bold uppercase tracking-label text-white hover:bg-field-3">Call{p.headCoachPhone ? "" : " office"}</a>}
                {p.headCoachEmail && <a href={`mailto:${p.headCoachEmail}`} className="rounded-md border-2 border-field px-3.5 py-1.5 font-display text-[14px] font-bold uppercase tracking-label text-field hover:bg-field hover:text-white">Email</a>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
