"use client";
import { useMemo, useState } from "react";
import { ProgramTable, type ProgramRow } from "./program-table";
import { LEVELS } from "@/lib/sports";
import { STATES } from "@/lib/geo";

export function ProgramDirectory({ programs }: { programs: ProgramRow[] }) {
  const [q, setQ] = useState(""); const [level, setLevel] = useState(""); const [state, setState] = useState(""); const [contact, setContact] = useState(false);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return programs.filter((p) =>
      (!t || [p.school, p.headCoachName, p.city, p.conference].some((x) => x?.toLowerCase().includes(t))) &&
      (!level || p.division === level) && (!state || p.state === state) && (!contact || p.headCoachEmail || p.headCoachPhone));
  }, [programs, q, level, state, contact]);
  const states = useMemo(() => Array.from(new Set(programs.map((p) => p.state).filter(Boolean))) as string[], [programs]);
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_180px_200px_auto] sm:items-end">
        <label><span className="field-label">Search</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="School, coach, city or conference" className="input" /></label>
        <label><span className="field-label">Level</span><select value={level} onChange={(e) => setLevel(e.target.value)} className="input"><option value="">All levels</option>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
        <label><span className="field-label">State</span><select value={state} onChange={(e) => setState(e.target.value)} className="input"><option value="">All states</option>{states.sort((a, b) => (STATES[a] || a).localeCompare(STATES[b] || b)).map((c) => <option key={c} value={c}>{STATES[c] || c}</option>)}</select></label>
        <label className="flex h-11 items-center gap-2 text-sm"><input type="checkbox" checked={contact} onChange={(e) => setContact(e.target.checked)} className="h-4 w-4 accent-[#123B2C]" /> Has coach contact</label>
      </div>
      <p className="mt-6 font-mono text-[12px] uppercase tracking-wider text-ink-3" aria-live="polite">{list.length} programs</p>
      <div className="mt-3"><ProgramTable programs={list} /></div>
    </>
  );
}
