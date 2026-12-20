import Link from "next/link";
import { Avatar } from "./avatar";
import { telHref } from "./contact";
import { keyLine, schoolOf, heightStr, type PublicPlayer } from "@/lib/data";
import { sportOf } from "@/lib/sports";

export function PlayerCard({ p, showSport = false }: { p: PublicPlayer; priority?: boolean; showSport?: boolean }) {
  const line = keyLine(p);
  const sport = sportOf(p.sport);
  const coachPhone = p.program?.headCoachPhone || p.program?.athleticsPhone;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-[#FBF9F4] transition hover:border-ink/40">
      <Link href={`/players/${p.slug}`} className="absolute inset-0 z-10" aria-label={`${p.firstName} ${p.lastName}, ${sport.name} ${p.primaryPosition}, ${schoolOf(p)}`} />
      <div className="flex gap-4 p-4">
        <div className="h-[104px] w-[84px] shrink-0 overflow-hidden rounded-xl">
          <Avatar p={p} text="text-3xl" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {showSport && <span className="rounded bg-field px-1.5 py-0.5 font-display text-[13px] font-semibold tracking-label text-paper">{sport.name}</span>}
            <span className="rounded bg-ink px-1.5 py-0.5 font-display text-[13px] font-semibold tracking-label text-paper">{p.primaryPosition}</span>
            {p.gradYear && <span className="font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">Transfer {p.transferTerm || p.gradYear}</span>}
            {p.status === "COMMITTED" && <span className="font-display text-[13px] font-semibold uppercase tracking-label text-gold-ink">Committed</span>}
          </div>
          <h3 className="mt-1.5 truncate font-display font-bold text-[22px] leading-tight group-hover:text-field">{p.firstName} {p.lastName}</h3>
          <p className="truncate text-[13.5px] text-ink-2">{schoolOf(p)}</p>
          <p className="mt-0.5 truncate font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">
            {[p.program?.division, p.program?.state, heightStr(p.heightIn), p.weightLb && `${p.weightLb} lb`, sport.handed && p.bats && p.throws && `${p.bats}/${p.throws}`].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
      {line.length > 0 && (
        <dl className="grid border-t border-line" style={{ gridTemplateColumns: `repeat(${line.length}, minmax(0,1fr))` }}>
          {line.map((s, i) => (
            <div key={s.label} className={`px-2 py-2.5 text-center ${i ? "border-l border-line" : ""}`}>
              <dt className="font-display text-[12px] font-semibold uppercase tracking-label text-ink-3">{s.label}</dt>
              <dd className="num mt-0.5 text-[15px] text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-line px-4 py-2.5">
        <p className="min-w-0 truncate text-[12.5px] text-ink-3">
          {p.program?.headCoachName ? <>Coach <span className="text-ink-2">{p.program.headCoachName}</span></> : "View profile"}
        </p>
        <div className="relative z-20 flex shrink-0 gap-1.5">
          {coachPhone && <a href={telHref(coachPhone)} className="rounded-full border border-line px-3 py-1 font-display text-[13px] font-semibold uppercase tracking-label hover:border-ink hover:bg-ink hover:text-paper">Call</a>}
          {p.program?.headCoachEmail && <a href={`mailto:${p.program.headCoachEmail}`} className="rounded-full border border-line px-3 py-1 font-display text-[13px] font-semibold uppercase tracking-label hover:border-ink hover:bg-ink hover:text-paper">Email</a>}
        </div>
      </div>
    </article>
  );
}
