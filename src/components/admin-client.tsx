"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

async function act(body: unknown) {
  const r = await fetch("/api/admin", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) alert((await r.json().catch(() => ({}))).error || "Failed");
  return r.ok;
}
export function AdminToggle({ action, id, value, on, off }: { action: string; id: string; value: boolean; on: string; off: string }) {
  const r = useRouter(); const [v, setV] = useState(value);
  return <button className={`chip ${v ? "!border-field !text-field" : ""}`} onClick={async () => { if (await act({ action, id, value: !v })) { setV(!v); r.refresh(); } }}>{v ? on : off}</button>;
}
export function AdminDelete({ action, id, label = "Delete" }: { action: string; id: string; label?: string }) {
  const r = useRouter();
  return <button className="chip !text-clay hover:!border-clay" onClick={async () => { if (confirm("Delete permanently?") && (await act({ action, id }))) r.refresh(); }}>{label}</button>;
}
export function ProgramEditor({ p }: { p: { id: string; headCoachName: string | null; headCoachTitle: string | null; headCoachEmail: string | null; headCoachPhone: string | null; coachSourceUrl: string | null } }) {
  const [open, setOpen] = useState(false); const [f, setF] = useState(p); const [s, setS] = useState("");
  const r = useRouter();
  if (!open) return <button className="chip hover:border-ink" onClick={() => setOpen(true)}>Edit</button>;
  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      {(["headCoachName", "headCoachTitle", "headCoachEmail", "headCoachPhone", "coachSourceUrl"] as const).map((k) => (
        <input key={k} className="input h-9 text-sm" placeholder={k} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      ))}
      <div className="flex gap-2">
        <button className="btn-ink btn-sm" onClick={async () => { setS("…"); if (await act({ action: "program.update", id: p.id, fields: f })) { setS("Saved"); r.refresh(); } else setS(""); }}>Save</button>
        <button className="btn-line btn-sm" onClick={() => setOpen(false)}>Close</button><span className="self-center text-sm">{s}</span>
      </div>
    </div>
  );
}
