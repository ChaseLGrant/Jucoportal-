"use client";
import { useState } from "react";
export function ReportChange({ programId }: { programId: string }) {
  const [open, setOpen] = useState(false); const [m, setM] = useState(""); const [c, setC] = useState(""); const [s, setS] = useState("");
  if (s === "sent") return <p className="text-[12px] text-paper/70">Thanks. We&rsquo;ll review it.</p>;
  if (!open) return <button className="text-[12px] text-paper/70 underline" onClick={() => setOpen(true)}>Report a change</button>;
  return (
    <form className="mt-2 space-y-2" onSubmit={async (e) => { e.preventDefault(); setS("…"); const r = await fetch("/api/corrections", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ programId, message: m, contact: c }) }); const d = await r.json(); setS(r.ok ? "sent" : d.error); }}>
      <textarea required className="input h-20 py-2 text-sm text-ink" placeholder="What changed? e.g. New head coach is…" value={m} onChange={(e) => setM(e.target.value)} />
      <input className="input h-9 text-sm text-ink" placeholder="Your email (optional)" value={c} onChange={(e) => setC(e.target.value)} />
      <div className="flex items-center gap-2"><button className="btn btn-sm bg-paper text-ink">Send</button><span className="text-[12px] text-paper/70">{s}</span></div>
    </form>
  );
}
