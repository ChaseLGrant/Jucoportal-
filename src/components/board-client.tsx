"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function BoardNote({ playerId, initial }: { playerId: string; initial: string }) {
  const [v, setV] = useState(initial); const [s, setS] = useState("");
  return (
    <div className="flex gap-2">
      <input className="input h-9 text-sm" placeholder="Private note (velo seen, called coach 1/12…)" value={v} onChange={(e) => { setV(e.target.value); setS(""); }}
        onBlur={async () => { if (v === initial) return; setS("…"); const r = await fetch("/api/shortlist", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ playerId, note: v }) }); setS(r.ok ? "✓" : "!"); }} />
      <span className="w-4 self-center text-sm text-field">{s}</span>
    </div>
  );
}
export function RemoveFromBoard({ playerId }: { playerId: string }) {
  const r = useRouter();
  return <button className="text-[12px] text-ink-3 underline" onClick={async () => { await fetch("/api/shortlist", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ playerId }) }); r.refresh(); }}>Remove</button>;
}
