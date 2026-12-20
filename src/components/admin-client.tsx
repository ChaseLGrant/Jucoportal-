"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SportOptions } from "./sport-select";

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
  return <button className="chip !text-alert hover:!border-alert" onClick={async () => { if (confirm("Delete permanently?") && (await act({ action, id }))) r.refresh(); }}>{label}</button>;
}
const FIELDS = [["headCoachName", "Head coach name"], ["headCoachTitle", "Title"], ["headCoachEmail", "Email"], ["headCoachPhone", "Phone"], ["coachSourceUrl", "Source URL (official staff page)"], ["division", "Level (e.g. NJCAA D1)"], ["conference", "Conference / region"]] as const;
type PF = Partial<Record<(typeof FIELDS)[number][0], string | null>>;
export function ProgramEditor({ p, addSport = false }: { p: { id: string } & PF; addSport?: boolean }) {
  const [open, setOpen] = useState(false); const [f, setF] = useState<PF>(addSport ? {} : p); const [s, setS] = useState(""); const [sport, setSport] = useState("");
  const r = useRouter();
  if (!open) return <button className="chip hover:border-ink" onClick={() => setOpen(true)}>{addSport ? "+ Add a sport's coach" : "Edit"}</button>;
  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      {addSport && <select className="input h-9 text-sm sm:col-span-2" value={sport} onChange={(e) => setSport(e.target.value)}><SportOptions any="Which sport?" /></select>}
      {FIELDS.map(([k, l]) => (
        <input key={k} className="input h-9 text-sm" placeholder={l} aria-label={l} value={f[k] || ""} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      ))}
      <div className="flex gap-2">
        <button className="btn-ink btn-sm" onClick={async () => { setS("…"); if (await act(addSport ? { action: "program.addSport", id: p.id, sport, fields: f } : { action: "program.update", id: p.id, fields: f })) { setS("Saved"); r.refresh(); } else setS(""); }}>Save</button>
        <button className="btn-line btn-sm" onClick={() => setOpen(false)}>Close</button><span className="self-center text-sm">{s}</span>
      </div>
    </div>
  );
}
