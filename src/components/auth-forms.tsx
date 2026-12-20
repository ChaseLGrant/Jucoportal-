"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SchoolPicker, type PickedSchool } from "./school-picker";
import { sportOf, COACH_LEVELS } from "@/lib/sports";
import { SportOptions } from "./sport-select";

function useSubmit() {
  const r = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (url: string, body: unknown, next?: string) => {
    setBusy(true); setErr("");
    try {
      const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || "Something went wrong."); setBusy(false); return; }
      r.push(next || d.redirect || "/dashboard"); r.refresh();
    } catch { setErr("Network hiccup. Try again."); setBusy(false); }
  };
  return { busy, err, submit };
}

const F = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <label className="block"><span className="field-label">{label}</span>{children}{hint && <span className="mt-1 block text-[12.5px] text-ink-3">{hint}</span>}</label>
);

export function LoginForm({ next }: { next?: string }) {
  const { busy, err, submit } = useSubmit();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); submit("/api/auth/login", { email, password }, next); }}>
      <F label="Email"><input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></F>
      <F label="Password"><input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></F>
      {err && <p role="alert" className="rounded-lg bg-alert-soft px-3 py-2 text-sm text-alert">{err}</p>}
      <button className="btn-ink w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="text-center text-sm text-ink-3">New here? <Link href="/join" className="link">Create a free account</Link></p>
    </form>
  );
}

export function PlayerSignup({ initialSchool, initialSport }: { initialSchool?: PickedSchool | null; initialSport?: string }) {
  const { busy, err, submit } = useSubmit();
  const [f, setF] = useState({ sport: initialSport || "", firstName: "", lastName: "", email: "", password: "", position: "", gradYear: "" });
  const sport = f.sport ? sportOf(f.sport) : null;
  const [school, setSchool] = useState<PickedSchool | null>(initialSchool || null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const y = new Date().getFullYear();
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); submit("/api/auth/signup", { kind: "player", ...f, programId: school?.id, schoolName: school?.id ? undefined : school?.school }); }}>
      <div className="grid grid-cols-2 gap-3">
        <F label="First name"><input className="input" required autoComplete="given-name" value={f.firstName} onChange={set("firstName")} /></F>
        <F label="Last name"><input className="input" required autoComplete="family-name" value={f.lastName} onChange={set("lastName")} /></F>
      </div>
      <F label="Your sport">
        <select className="input" required value={f.sport} onChange={(e) => setF({ ...f, sport: e.target.value, position: sportOf(e.target.value).positions.length === 1 ? sportOf(e.target.value).positions[0].code : "" })}><SportOptions any="Choose your sport" /></select>
      </F>
      <F label="Your JUCO"><SchoolPicker value={school} onChange={setSchool} /></F>
      {sport && sport.positions.length > 1 && (
        <div>
          <span className="field-label">Primary {sport.positionLabel.toLowerCase()}</span>
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
            {sport.positions.map((p) => (
              <button type="button" key={p.code} onClick={() => setF({ ...f, position: p.code })} aria-pressed={f.position === p.code} title={p.label}
                className={`h-11 rounded-lg border font-display text-[15px] font-semibold ${f.position === p.code ? "border-ink bg-ink text-paper" : "border-line bg-[#FBF9F4] hover:border-ink"}`}>{p.code}</button>
            ))}
          </div>
          {f.position && <p className="mt-1.5 text-[12.5px] text-ink-3">{sport.positions.find((p) => p.code === f.position)?.label}</p>}
        </div>
      )}
      <F label="When can you transfer?">
        <select className="input" required value={f.gradYear} onChange={set("gradYear")}>
          <option value="">Choose</option>{[y, y + 1, y + 2, y + 3].map((v) => <option key={v} value={v}>Fall {v}</option>)}
        </select>
      </F>
      <div className="grid gap-3 sm:grid-cols-2">
        <F label="Email"><input className="input" type="email" required autoComplete="email" value={f.email} onChange={set("email")} /></F>
        <F label="Password" hint="8+ characters"><input className="input" type="password" required minLength={8} autoComplete="new-password" value={f.password} onChange={set("password")} /></F>
      </div>
      {err && <p role="alert" className="rounded-lg bg-alert-soft px-3 py-2 text-sm text-alert">{err}</p>}
      <button className="btn-gold w-full" disabled={busy || !f.position || !f.sport}>{busy ? "Creating your profile…" : "Create my profile"}</button>
      <p className="text-center text-[12.5px] text-ink-3">Free, forever. Your email and phone are only shown to signed-in college coaches. By joining you agree to the <Link href="/about#terms" className="link">terms</Link>.</p>
    </form>
  );
}

export function CoachSignup({ next }: { next?: string }) {
  const { busy, err, submit } = useSubmit();
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", password: "", school: "", sport: "", level: "", title: "", phone: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); submit("/api/auth/signup", { kind: "coach", ...f, next }); }}>
      <div className="grid grid-cols-2 gap-3">
        <F label="First name"><input className="input" required autoComplete="given-name" value={f.firstName} onChange={set("firstName")} /></F>
        <F label="Last name"><input className="input" required autoComplete="family-name" value={f.lastName} onChange={set("lastName")} /></F>
      </div>
      <F label="School / program"><input className="input" required autoComplete="organization" placeholder="e.g. Cal State San Marcos" value={f.school} onChange={set("school")} /></F>
      <F label="Sport you recruit for"><select className="input" required value={f.sport} onChange={set("sport")}><SportOptions any="Choose" /></select></F>
      <div className="grid grid-cols-2 gap-3">
        <F label="Level"><select className="input" required value={f.level} onChange={set("level")}><option value="">Choose</option>{COACH_LEVELS.map((l) => <option key={l}>{l}</option>)}</select></F>
        <F label="Title"><input className="input" placeholder="Recruiting coordinator" value={f.title} onChange={set("title")} /></F>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <F label="Work email" hint="Your .edu email gets you verified faster."><input className="input" type="email" required autoComplete="email" value={f.email} onChange={set("email")} /></F>
        <F label="Password" hint="8+ characters"><input className="input" type="password" required minLength={8} autoComplete="new-password" value={f.password} onChange={set("password")} /></F>
      </div>
      {err && <p role="alert" className="rounded-lg bg-alert-soft px-3 py-2 text-sm text-alert">{err}</p>}
      <button className="btn-ink w-full" disabled={busy}>{busy ? "Setting up your board…" : "Create free coach account"}</button>
    </form>
  );
}
