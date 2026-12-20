"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { sportOf } from "@/lib/sports";
import { SportOptions } from "./sport-select";

export function HeroSearch({ sport: fixed }: { sport?: string }) {
  const r = useRouter();
  const [q, setQ] = useState("");
  const [sport, setSport] = useState(fixed || "");
  const [pos, setPos] = useState("");
  const def = sport ? sportOf(sport) : null;
  return (
    <form role="search" className="flex flex-col gap-2 rounded-2xl border border-ink bg-[#FBF9F4] p-2 sm:flex-row"
      onSubmit={(e) => { e.preventDefault(); const p = new URLSearchParams(); if (sport) p.set("sport", sport); if (q) p.set("q", q); if (pos) p.set("pos", pos); r.push(`/players${p.size ? "?" + p : ""}`); }}>
      <label className="sr-only" htmlFor="hq">Search athletes or schools</label>
      <input id="hq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Athlete, school or hometown"
        className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-[16px] outline-none placeholder:text-ink-4" />
      <div className="flex gap-2">
        {!fixed && (<>
          <label className="sr-only" htmlFor="hs">Sport</label>
          <select id="hs" value={sport} onChange={(e) => { setSport(e.target.value); setPos(""); }} className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 font-display text-[15px] font-semibold uppercase tracking-label sm:w-40 sm:flex-none">
            <SportOptions any="Any sport" />
          </select>
        </>)}
        {def && def.positions.length > 1 && (<>
          <label className="sr-only" htmlFor="hp">{def.positionLabel}</label>
          <select id="hp" value={pos} onChange={(e) => setPos(e.target.value)} className="h-12 w-28 rounded-xl border border-line bg-paper px-3 font-display text-[15px] font-semibold uppercase tracking-label">
            <option value="">Any</option>
            {def.positionGroups?.map((g) => <option key={g.code} value={g.code}>{g.label}</option>)}
            {def.positions.map((p) => <option key={p.code} value={p.code}>{p.code}</option>)}
          </select>
        </>)}
        <button className="btn-ink h-12 rounded-xl px-6">Search</button>
      </div>
    </form>
  );
}
