"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BASEBALL } from "@/lib/sports";

export function HeroSearch() {
  const r = useRouter();
  const [q, setQ] = useState("");
  const [pos, setPos] = useState("");
  return (
    <form role="search" className="flex flex-col gap-2 rounded-2xl border border-ink bg-[#FBF9F4] p-2 sm:flex-row"
      onSubmit={(e) => { e.preventDefault(); const p = new URLSearchParams(); if (q) p.set("q", q); if (pos) p.set("pos", pos); r.push(`/players${p.size ? "?" + p : ""}`); }}>
      <label className="sr-only" htmlFor="hq">Search players or schools</label>
      <input id="hq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Player, school or hometown"
        className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-[16px] outline-none placeholder:text-ink-4" />
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="hp">Position</label>
        <select id="hp" value={pos} onChange={(e) => setPos(e.target.value)} className="h-12 flex-1 rounded-xl border border-line bg-paper px-3 font-mono text-[13px] uppercase tracking-wider sm:flex-none">
          <option value="">Any position</option>
          <option value="P">Any pitcher</option>
          {BASEBALL.positions.map((p) => <option key={p.code} value={p.code}>{p.code}</option>)}
        </select>
        <button className="btn-ink h-12 rounded-xl px-6">Search</button>
      </div>
    </form>
  );
}
