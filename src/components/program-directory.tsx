"use client";
import { useMemo, useState } from "react";
import { ProgramTable, type ProgramRow } from "./program-table";
import { LEVELS, SPORT_LIST, sportName } from "@/lib/sports";
import { STATES } from "@/lib/geo";

export function ProgramDirectory({ programs, initialSport = "" }: { programs: ProgramRow[]; initialSport?: string }) {
  const [sport, setSport] = useState(initialSport);
  const [shown, setShown] = useState(60);
  const [q, setQ] = useState(""); const [level, setLevel] = useState(""); const [state, setState] = useState(""); const [contact, setContact] = useState(false);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return programs.filter((p) =>
      (!t || [p.school, p.headCoachName, p.city, p.conference].some((x) => x?.toLowerCase().includes(t))) &&
      (!sport || p.sport === sport) && (!level || p.division === level) && (!state || p.state === state) && (!contact || p.headCoachEmail || p.headCoachPhone));
  }, [programs, q, sport, level, state, contact]);
  const sports = useMemo(() => SPORT_LIST.filter((s) => programs.some((p) => p.sport === s.slug)), [programs]);
  const states = useMemo(() => Array.from(new Set(programs.map((p) => p.state).filter(Boolean))) as string[], [programs]);
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_160px_180px_auto] lg:items-end">
        <label><span className="field-label">Search</span><input value={q} onChange={(e) => { setQ(e.target.value); setShown(60); }} placeholder="School, coach, city or conference" className="input" /></label>
        <label><span className="field-label">Sport</span><select value={sport} onChange={(e) => { setSport(e.target.value); setShown(60); }} className="input"><option value="">All sports</option>{sports.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</select></label>
        <label><span className="field-label">Level</span><select value={level} onChange={(e) => { setLevel(e.target.value); setShown(60); }} className="input"><option value="">All levels</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <label><span className="field-label">State</span><select value={state} onChange={(e) => { setState(e.target.value); setShown(60); }} className="input"><option value="">All states</option>{states.sort((a, b) => (STATES[a] || a).localeCompare(STATES[b] || b)).map((c) => <option key={c} value={c}>{STATES[c] || c}</option>)}</select></label>
        <label className="flex h-11 items-center gap-2 text-sm"><input type="checkbox" checked={contact} onChange={(e) => { setContact(e.target.checked); setShown(60); }} className="h-4 w-4 accent-[#0B1A33]" /> Has coach contact</label>
      </div>
      <p className="mt-6 font-display text-[13px] font-semibold uppercase tracking-label text-ink-3" aria-live="polite">{list.length} {sport ? sportName(sport).toLowerCase() + " " : ""}programs</p>
      <div className="mt-3"><ProgramTable programs={list.slice(0, shown)} showSport={!sport} /></div>
      {list.length > shown && (
        <div className="mt-6 flex justify-center">
          <button type="button" onClick={() => setShown((n) => n + 120)} className="btn-ink">Show more <span className="num ml-1 opacity-70">{(list.length - shown).toLocaleString()} left</span></button>
        </div>
      )}
    </>
  );
}
