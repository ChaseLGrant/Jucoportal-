import Link from "next/link";
import { telHref } from "./contact";
import { schoolHref, type ProgramCard } from "@/lib/data";
import { sportName } from "@/lib/sports";

export type ProgramRow = Pick<ProgramCard, "id" | "slug" | "schoolSlug" | "sport" | "school" | "city" | "state" | "division" | "conference" | "headCoachName" | "headCoachEmail" | "headCoachPhone" | "athleticsPhone">;

export function ProgramTable({ programs, showState = true, showSport = false }: { programs: ProgramRow[]; showState?: boolean; showSport?: boolean }) {
  if (!programs.length) return <p className="text-ink-3">No programs found.</p>;
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-[#FBF9F4]">
      <div className="hidden grid-cols-[1.4fr_1fr_1.1fr_auto] gap-4 border-b border-line px-5 py-2.5 font-display text-[13px] font-semibold uppercase tracking-label text-ink-3 md:grid">
        <span>Program</span><span>{showSport ? "Sport · level" : "Level"}</span><span>Head coach</span><span className="w-[164px] text-right">Contact</span>
      </div>
      <ul className="divide-y divide-line">
        {programs.map((p) => {
          const phone = p.headCoachPhone || p.athleticsPhone;
          return (
            <li key={p.id} className="grid gap-2 px-5 py-4 md:grid-cols-[1.4fr_1fr_1.1fr_auto] md:items-center md:gap-4">
              <div className="min-w-0">
                <Link href={schoolHref(p, p.sport)} className="font-display font-bold text-[19px] leading-tight hover:text-field">{p.school}</Link>
                <p className="text-[13px] text-ink-3">{[p.city, showState ? p.state : null].filter(Boolean).join(", ")}</p>
              </div>
              <p className="font-display text-[13px] font-semibold uppercase tracking-label text-ink-2">{showSport && <span className="block text-field">{sportName(p.sport)}</span>}{p.division}{p.conference && !p.conference.startsWith(p.division) ? <span className="block normal-case tracking-normal text-ink-3">{p.conference}</span> : null}</p>
              <div className="min-w-0 text-[14.5px]">
                {p.headCoachName ? <p className="truncate">{p.headCoachName}</p> : <p className="text-ink-4">Not listed yet</p>}
                {p.headCoachEmail && <p className="truncate text-[13px] text-ink-3">{p.headCoachEmail}</p>}
              </div>
              <div className="flex gap-1.5 md:w-[164px] md:justify-end">
                {phone && <a href={telHref(phone)} title={phone} className="rounded-full border border-ink bg-ink px-3.5 py-1.5 font-display text-[13px] font-semibold uppercase tracking-label text-paper hover:bg-field">Call{p.headCoachPhone ? "" : " office"}</a>}
                {p.headCoachEmail && <a href={`mailto:${p.headCoachEmail}`} className="rounded-full border border-line px-3.5 py-1.5 font-display text-[13px] font-semibold uppercase tracking-label hover:border-ink">Email</a>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
