"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SchoolPicker, type PickedSchool } from "./school-picker";
import { sportOf, COACH_LEVELS, CORE_SPORTS, SPORT_LIST } from "@/lib/sports";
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

/** Splits "Jordan De La Cruz" into first "Jordan" and last "De La Cruz". */
const splitName = (full: string) => { const w = full.trim().split(/\s+/); return { firstName: w[0] || "", lastName: w.slice(1).join(" ") }; };

function PasswordField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false);
  return (
    <F label="Create a password" hint="8+ characters. You'll use it to sign back in.">
      <span className="relative block">
        <input className="input pr-20" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" value={value} onChange={(e) => onChange(e.target.value)} />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-2 top-2 h-8 rounded-md px-2.5 font-display text-[13px] font-bold uppercase tracking-label text-ink-3 hover:text-field">{show ? "Hide" : "Show"}</button>
      </span>
    </F>
  );
}

export function PlayerSignup({ initialSchool, initialSport }: { initialSchool?: PickedSchool | null; initialSport?: string }) {
  const { busy, err, submit } = useSubmit();
  const [step, setStep] = useState<1 | 2>(1);
  const [f, setF] = useState({ sport: initialSport || "", position: initialSport && sportOf(initialSport).positions.length === 1 ? sportOf(initialSport).positions[0].code : "", gradYear: "", name: "", email: "", password: "" });
  const sport = f.sport ? sportOf(f.sport) : null;
  const [school, setSchool] = useState<PickedSchool | null>(initialSchool || null);
  const now = new Date();
  const firstFall = now.getFullYear() + (now.getMonth() >= 7 ? 1 : 0);
  const years = [firstFall, firstFall + 1, firstFall + 2];
  const pickSport = (slug: string) => setF({ ...f, sport: slug, position: slug && sportOf(slug).positions.length === 1 ? sportOf(slug).positions[0].code : "" });
  const ready1 = !!(f.sport && f.position && f.gradYear && school?.school);
  const core = CORE_SPORTS;
  return (
    <form className="space-y-6" onSubmit={(e) => {
      e.preventDefault();
      if (step === 1) { if (ready1) setStep(2); return; }
      submit("/api/auth/signup", { kind: "player", ...splitName(f.name), sport: f.sport, position: f.position, gradYear: f.gradYear, email: f.email, password: f.password, programId: school?.id, schoolName: school?.id ? undefined : school?.school });
    }}>
      <Stepper step={step} labels={["Your game", "Your account"]} />
      {step === 1 ? (
        <>
          <div>
            <span className="field-label">Your sport</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {core.map((x) => <button type="button" key={x.slug} className="pick !px-2 !text-[15px]" aria-pressed={f.sport === x.slug} onClick={() => pickSport(x.slug)}>{x.name}</button>)}
              <select aria-label="Another sport" className={`input col-span-2 !h-12 ${f.sport && !core.some((x) => x.slug === f.sport) ? "!border-field !ring-2 !ring-field/20" : ""}`} value={core.some((x) => x.slug === f.sport) ? "" : f.sport} onChange={(e) => pickSport(e.target.value)}>
                <option value="">Another sport…</option>{SPORT_LIST.filter((x) => !x.core).map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
              </select>
            </div>
          </div>
          <F label="Your JUCO"><SchoolPicker value={school} onChange={setSchool} /></F>
          {sport && sport.positions.length > 1 && (
            <div>
              <span className="field-label">Primary {sport.positionLabel.toLowerCase()}</span>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                {sport.positions.map((p) => <button type="button" key={p.code} title={p.label} className="pick !h-11 !px-1 !text-[15px]" aria-pressed={f.position === p.code} onClick={() => setF({ ...f, position: p.code })}>{p.code}</button>)}
              </div>
              {f.position && <p className="mt-1.5 text-[13px] text-ink-3">{sport.positions.find((p) => p.code === f.position)?.label}</p>}
            </div>
          )}
          <div>
            <span className="field-label">When can you transfer?</span>
            <div className="grid grid-cols-3 gap-2">
              {years.map((v) => <button type="button" key={v} className="pick" aria-pressed={f.gradYear === String(v)} onClick={() => setF({ ...f, gradYear: String(v) })}>Fall {v}</button>)}
            </div>
          </div>
          <button className="btn-gold w-full" disabled={!ready1}>Continue <span aria-hidden>→</span></button>
          {!ready1 && <p className="-mt-3 text-center text-[13px] text-ink-3">Pick your sport, school, {sport ? sport.positionLabel.toLowerCase() : "position"} and transfer year.</p>}
        </>
      ) : (
        <>
          <p className="rounded-lg bg-paper-2 px-4 py-3 text-[15px] text-ink-2">
            <span className="font-semibold text-ink">{sport?.name} · {f.position}</span> · {school?.school} · Fall {f.gradYear}{" "}
            <button type="button" onClick={() => setStep(1)} className="link ml-1 text-[14px]">Change</button>
          </p>
          <F label="Full name"><input className="input" required autoComplete="name" placeholder="First and last name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></F>
          <F label="Email"><input className="input" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></F>
          <PasswordField value={f.password} onChange={(v) => setF({ ...f, password: v })} />
          {err && <p role="alert" className="rounded-lg bg-alert-soft px-3 py-2 text-sm text-alert">{err}</p>}
          <button className="btn-gold w-full" disabled={busy}>{busy ? "Creating your profile…" : "Create my profile"}</button>
          <p className="text-center text-[13px] text-ink-3">Free, forever. Only signed-in college coaches see your email. You can hide your profile any time. By joining you agree to the <Link href="/about#terms" className="link">terms</Link>.</p>
        </>
      )}
    </form>
  );
}

function Stepper({ step, labels }: { step: 1 | 2; labels: [string, string] }) {
  return (
    <ol className="grid grid-cols-2 gap-2" aria-label="Sign-up steps">
      {labels.map((l, i) => (
        <li key={l} aria-current={step === i + 1 ? "step" : undefined} className={`border-t-4 pt-2 font-display text-[14px] font-bold uppercase tracking-label ${step >= i + 1 ? "border-gold text-field" : "border-line text-ink-4"}`}>
          Step {i + 1} · {l}
        </li>
      ))}
    </ol>
  );
}

export function CoachSignup({ next }: { next?: string }) {
  const { busy, err, submit } = useSubmit();
  const [f, setF] = useState({ name: "", email: "", password: "", school: "", sport: "", level: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); submit("/api/auth/signup", { kind: "coach", ...splitName(f.name), email: f.email, password: f.password, school: f.school, sport: f.sport, level: f.level, next }); }}>
      <F label="Full name"><input className="input" required autoComplete="name" placeholder="First and last name" value={f.name} onChange={set("name")} /></F>
      <div className="grid gap-3 sm:grid-cols-2">
        <F label="School"><input className="input" required autoComplete="organization" placeholder="e.g. Cal State San Marcos" value={f.school} onChange={set("school")} /></F>
        <F label="Sport you recruit"><select className="input" required value={f.sport} onChange={set("sport")}><SportOptions any="Choose" /></select></F>
      </div>
      <div>
        <span className="field-label">Level</span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {COACH_LEVELS.map((l) => <button type="button" key={l} className="pick !h-11 !px-1 !text-[15px]" aria-pressed={f.level === l} onClick={() => setF({ ...f, level: l })}>{l}</button>)}
        </div>
      </div>
      <F label="Work email" hint="A school email gets you verified faster."><input className="input" type="email" required autoComplete="email" value={f.email} onChange={set("email")} /></F>
      <PasswordField value={f.password} onChange={(v) => setF({ ...f, password: v })} />
      {err && <p role="alert" className="rounded-lg bg-alert-soft px-3 py-2 text-sm text-alert">{err}</p>}
      <button className="btn-ink w-full" disabled={busy || !f.level}>{busy ? "Setting up your board…" : "Create free coach account"}</button>
    </form>
  );
}
