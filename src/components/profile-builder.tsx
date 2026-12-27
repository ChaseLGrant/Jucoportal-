"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { sportOf, groupsFor, CLASS_YEARS } from "@/lib/sports";
import { SportOptions } from "./sport-select";
import { SchoolPicker, type PickedSchool } from "./school-picker";

type S = Record<string, string>;
export type BuilderPlayer = {
  id: string; slug: string; sport: string; firstName: string; lastName: string; primaryPosition: string; positions: string[];
  bats: string | null; throws: string | null; heightIn: number | null; weightLb: number | null; classYear: string | null;
  gradYear: number | null; transferTerm: string | null; eligibility: number | null; status: string; committedTo: string | null;
  hometown: string | null; homeState: string | null; highSchool: string | null; measurables: S; stats: Record<string, S | undefined>;
  statsSeason: string | null; videos: string[]; gpa: number | null; units: number | null; major: string | null; academicNotes: string | null;
  email: string | null; phone: string | null; twitter: string | null; bio: string | null; published: boolean; hasPhoto: boolean; photoSrc: string | null;
  school: PickedSchool | null; views: number;
};

const Sec = ({ id, n, title, done, children, note }: { id: string; n: number; title: string; done: boolean; children: React.ReactNode; note?: string }) => (
  <section id={id} className="scroll-mt-24 border-t border-ink pt-5">
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="font-display font-bold text-3xl"><span className="mr-3 font-display text-[15px] font-semibold text-ink-3">{String(n).padStart(2, "0")}</span>{title}</h2>
      <span className={`font-display text-[13px] font-semibold uppercase tracking-label ${done ? "text-field" : "text-ink-4"}`}>{done ? "✓ Done" : "To do"}</span>
    </div>
    {note && <p className="mt-1 text-sm text-ink-3">{note}</p>}
    <div className="mt-5">{children}</div>
  </section>
);
const F = ({ label, children, hint, className = "" }: { label: string; children: React.ReactNode; hint?: string; className?: string }) => (
  <label className={`block ${className}`}><span className="field-label">{label}</span>{children}{hint && <span className="mt-1 block text-[12px] text-ink-3">{hint}</span>}</label>
);

async function resize(file: File): Promise<string> {
  const img = document.createElement("img");
  const url = URL.createObjectURL(file);
  await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
  const W = 720, H = 900; // 4:5 portrait crop
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d")!;
  const r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * r, h = img.naturalHeight * r;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2.6, w, h);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", 0.82);
}

export function ProfileBuilder({ initial, adminPlayerId }: { initial: BuilderPlayer; adminPlayerId?: string }) {
  const [p, setP] = useState(initial);
  const [school, setSchool] = useState<PickedSchool | null>(initial.school);
  const [videos, setVideos] = useState<string[]>(initial.videos.length ? initial.videos : [""]);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [msg, setMsg] = useState("");
  const [photo, setPhoto] = useState<string | null>(initial.photoSrc);
  const [photoBusy, setPhotoBusy] = useState(false);
  const dirty = useRef(false);
  const q = adminPlayerId ? `?playerId=${adminPlayerId}` : "";

  const up = <K extends keyof BuilderPlayer>(k: K, v: BuilderPlayer[K]) => { dirty.current = true; setState("idle"); setP((x) => ({ ...x, [k]: v })); };
  const upM = (k: string, v: string) => up("measurables", { ...p.measurables, [k]: v });
  const upS = (g: string, k: string, v: string) => up("stats", { ...p.stats, [g]: { ...(p.stats[g] || {}), [k]: v } });
  const ft = p.heightIn ? Math.floor(p.heightIn / 12) : "";
  const inch = p.heightIn ? p.heightIn % 12 : "";

  const sport = sportOf(p.sport);
  const checks = useMemo(() => {
    const st = p.stats || {};
    const sp = sportOf(p.sport);
    return {
      basics: !!(p.firstName && p.lastName && school?.school && p.primaryPosition && p.gradYear && p.heightIn && p.weightLb && (!sp.handed || (p.bats && p.throws))),
      photo: !!photo,
      meas: sp.measurables.length ? Object.values(p.measurables || {}).filter(Boolean).length >= Math.min(2, sp.measurables.length) : !!(p.heightIn && p.weightLb),
      stats: Object.values(st).flatMap((g) => Object.values(g || {})).filter(Boolean).length >= (sp.slug === "track-and-field" || sp.slug === "other" ? 1 : 3),
      video: videos.some((v) => v.trim()),
      acad: !!(p.gpa || p.units),
      contact: !!(p.email || p.phone),
    };
  }, [p, school, photo, videos]);
  const pct = Math.round((Object.values(checks).filter(Boolean).length / Object.keys(checks).length) * 100);

  async function save() {
    setState("saving"); setMsg("");
    // Players flip visibility with the switch on the dashboard; only the admin view sends it from here.
    const { published, ...rest } = p;
    const body = {
      ...(q ? { ...rest, published } : rest), programId: school?.id || null, schoolName: school?.id ? null : school?.school || null,
      videos: videos.map((v) => v.trim()).filter(Boolean),
    };
    const r = await fetch("/api/profile" + q, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setState("error"); setMsg(d.error || "Couldn't save."); return; }
    dirty.current = false; setState("saved"); setP((x) => ({ ...x, slug: d.slug }));
  }

  async function onPhoto(f?: File | null) {
    if (!f) return;
    setPhotoBusy(true); setMsg("");
    try {
      const dataUrl = await resize(f);
      const r = await fetch("/api/profile/photo" + q, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ dataUrl }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setPhoto(dataUrl);
    } catch (e) { setMsg((e as Error).message || "Couldn't upload that photo."); setState("error"); }
    setPhotoBusy(false);
  }

  const groups = groupsFor(sport, Array.from(new Set([p.primaryPosition, ...p.positions])));
  const y = new Date().getFullYear();

  return (
    <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <p className="eyebrow">Profile strength</p>
          <p className="num mt-2 text-5xl">{pct}<span className="text-xl text-ink-3">%</span></p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-paper-3"><div className="h-full bg-field transition-all" style={{ width: pct + "%" }} /></div>
          <ol className="mt-5 space-y-1.5 text-[14px]">
            {[["basics", "Basics"], ["photo", "Photo"], ["meas", "Measurables"], ["stats", "Stats"], ["video", "Video"], ["acad", "Academics"], ["contact", "Contact"]].map(([k, l]) => (
              <li key={k}><a href={`#${k}`} className="flex justify-between hover:text-field"><span>{l}</span><span className={checks[k as keyof typeof checks] ? "text-field" : "text-ink-4"}>{checks[k as keyof typeof checks] ? "✓" : "○"}</span></a></li>
            ))}
          </ol>
          <p className="mt-5 border-t border-line pt-4 font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">{p.views} profile views</p>
        </div>
        <Link href={`/players/${p.slug}`} className="btn-line mt-3 w-full" target="_blank">View public profile ↗</Link>
      </aside>

      <div className="min-w-0 space-y-14 pb-28">
        <Sec id="basics" n={1} title="The basics" done={checks.basics}>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="First name"><input className="input" value={p.firstName} onChange={(e) => up("firstName", e.target.value)} /></F>
            <F label="Last name"><input className="input" value={p.lastName} onChange={(e) => up("lastName", e.target.value)} /></F>
            <F label="Sport"><select className="input" value={p.sport} onChange={(e) => { const ns = sportOf(e.target.value); setP((x) => ({ ...x, sport: e.target.value, primaryPosition: ns.positions.length === 1 ? ns.positions[0].code : "", positions: ns.positions.length === 1 ? [ns.positions[0].code] : [] })); dirty.current = true; setState("idle"); }}><SportOptions /></select></F>
            <F label="JUCO"><SchoolPicker value={school} onChange={(v) => { dirty.current = true; setState("idle"); setSchool(v); }} /></F>
          </div>
          <div className="mt-5">
            <span className="field-label">Primary {sport.positionLabel.toLowerCase()}</span>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
              {sport.positions.map((x) => (
                <button type="button" key={x.code} title={x.label} aria-pressed={p.primaryPosition === x.code}
                  onClick={() => { up("primaryPosition", x.code); if (!p.positions.includes(x.code)) up("positions", [x.code, ...p.positions.filter((y) => y !== x.code)]); }}
                  className={`h-11 rounded-lg border font-display text-[15px] font-semibold ${p.primaryPosition === x.code ? "border-ink bg-ink text-paper" : "border-line bg-white hover:border-ink"}`}>{x.code}</button>
              ))}
            </div>
            {sport.positions.length > 1 && <><span className="field-label mt-4">{sport.slug === "track-and-field" ? "Also competes in" : sport.slug === "wrestling" ? "Can also wrestle" : "Also plays"}</span>
            <div className="flex flex-wrap gap-1.5">
              {sport.positions.filter((x) => x.code !== p.primaryPosition).map((x) => {
                const on = p.positions.includes(x.code);
                return <button type="button" key={x.code} aria-pressed={on} onClick={() => up("positions", on ? p.positions.filter((y) => y !== x.code) : [...p.positions, x.code])}
                  className={`h-9 rounded-full border px-3.5 font-display text-[13px] font-semibold ${on ? "border-field bg-field text-paper" : "border-line hover:border-ink"}`}>{x.code}</button>;
              })}
            </div></>}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {sport.handed && <>
            <F label={sport.handed.a}><select className="input" value={p.bats || ""} onChange={(e) => up("bats", e.target.value || null)}><option value="">–</option><option value="R">Right</option><option value="L">Left</option><option value="S">Switch</option></select></F>
            <F label={sport.handed.b}><select className="input" value={p.throws || ""} onChange={(e) => up("throws", e.target.value || null)}><option value="">–</option><option value="R">Right</option><option value="L">Left</option></select></F>
            </>}
            <F label="Height">
              <div className="flex gap-1.5">
                <select className="input" aria-label="Feet" value={ft} onChange={(e) => up("heightIn", e.target.value ? Number(e.target.value) * 12 + Number(inch || 0) : null)}><option value="">ft</option>{[5, 6, 7].map((v) => <option key={v} value={v}>{v}′</option>)}</select>
                <select className="input" aria-label="Inches" value={inch} onChange={(e) => up("heightIn", Number(ft || 6) * 12 + Number(e.target.value))}><option value="">in</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i}>{i}″</option>)}</select>
              </div>
            </F>
            <F label="Weight (lb)"><input className="input" inputMode="numeric" value={p.weightLb ?? ""} onChange={(e) => up("weightLb", e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null)} /></F>
            <F label="Class"><select className="input" value={p.classYear || ""} onChange={(e) => up("classYear", e.target.value || null)}><option value="">–</option>{CLASS_YEARS.map((c) => <option key={c}>{c}</option>)}</select></F>
            <F label="Transfer year"><select className="input" value={p.gradYear ?? ""} onChange={(e) => { const v = e.target.value ? Number(e.target.value) : null; up("gradYear", v); up("transferTerm", v ? `${(p.transferTerm || "Fall").split(" ")[0]} ${v}` : null); }}>
              <option value="">–</option>{[y, y + 1, y + 2, y + 3].map((v) => <option key={v}>{v}</option>)}</select></F>
            <F label="Term"><select className="input" value={(p.transferTerm || "").split(" ")[0] || "Fall"} onChange={(e) => up("transferTerm", `${e.target.value} ${p.gradYear || y + 1}`)}><option>Fall</option><option>Spring</option><option>Summer</option></select></F>
            <F label="Years of eligibility"><select className="input" value={p.eligibility ?? ""} onChange={(e) => up("eligibility", e.target.value ? Number(e.target.value) : null)}><option value="">–</option>{[1, 2, 3, 4].map((v) => <option key={v}>{v}</option>)}</select></F>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <F label="Hometown"><input className="input" value={p.hometown || ""} onChange={(e) => up("hometown", e.target.value)} /></F>
            <F label="Home state"><input className="input" maxLength={20} value={p.homeState || ""} onChange={(e) => up("homeState", e.target.value)} /></F>
            <F label="High school"><input className="input" value={p.highSchool || ""} onChange={(e) => up("highSchool", e.target.value)} /></F>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-[200px_1fr]">
            <F label="Status"><select className="input" value={p.status} onChange={(e) => up("status", e.target.value)}><option value="AVAILABLE">Available</option><option value="COMMITTED">Committed</option></select></F>
            {p.status === "COMMITTED" && <F label="Committed to"><input className="input" value={p.committedTo || ""} onChange={(e) => up("committedTo", e.target.value)} /></F>}
          </div>
        </Sec>

        <Sec id="photo" n={2} title="Photo" done={checks.photo} note="A clear, recent photo in uniform. We crop it to a portrait.">
          <div className="flex items-center gap-5">
            <div className="h-40 w-32 overflow-hidden rounded-xl border border-line bg-paper-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center font-display text-5xl font-extrabold italic text-ink-4">{p.firstName[0]}{p.lastName[0]}</div>}
            </div>
            <div className="space-y-2">
              <label className="btn-ink cursor-pointer">{photoBusy ? "Uploading…" : photo ? "Replace photo" : "Upload photo"}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} /></label>
              {photo && <button type="button" className="block text-sm text-ink-3 underline" onClick={async () => { await fetch("/api/profile/photo" + q, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ dataUrl: null }) }); setPhoto(null); }}>Remove</button>}
            </div>
          </div>
        </Sec>

        <Sec id="meas" n={3} title="Measurables" done={checks.meas} note={sport.measurables.length ? "Only what you've been verified at (camp, combine, your coaches). Leave the rest blank." : "Height and weight above cover it for your sport. Your marks go in the next section."}>
          {sport.measurables.length > 0 && <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {sport.measurables.map((m) => (
              <F key={m.key} label={`${m.label}${m.unit ? ` (${m.unit})` : ""}`}><input className="input num" inputMode={m.text ? "text" : "decimal"} maxLength={m.text ? 40 : 12} placeholder={m.placeholder} value={p.measurables?.[m.key] || ""} onChange={(e) => upM(m.key, e.target.value)} /></F>
            ))}
          </div>}
        </Sec>

        <Sec id="stats" n={4} title={sport.slug === "track-and-field" ? "Marks & results" : "Season stats"} done={checks.stats} note={sport.slug === "track-and-field" ? "Your best college marks. Times like 1:52.40, field marks like 23'4\" or 7.12m." : "Your most recent college season. Copy them straight from your team's stats page."}>
          <F label="Season" className="max-w-[200px]"><input className="input" placeholder={`${y}`} value={p.statsSeason || ""} onChange={(e) => up("statsSeason", e.target.value)} /></F>
          {!p.primaryPosition && <p className="mt-6 text-sm text-ink-3">Pick your {sport.positionLabel.toLowerCase()} above to see the stats for it.</p>}
          {groups.map((g) => (
            <div key={g.key}>
              <p className="eyebrow mt-6">{g.label}</p>
              <div className={`mt-2 grid gap-3 ${g.fields.some((x) => x.text) ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-5"}`}>
                {g.fields.map((fd) => <F key={fd.key} label={fd.text ? fd.label : fd.short}><input className="input num" inputMode={fd.text ? "text" : "decimal"} maxLength={fd.text ? 40 : 12} placeholder={fd.placeholder} title={fd.label} value={p.stats?.[g.key]?.[fd.key] || ""} onChange={(e) => upS(g.key, fd.key, e.target.value)} /></F>)}
              </div>
            </div>
          ))}
        </Sec>

        <Sec id="video" n={5} title="Video" done={checks.video} note="YouTube, Hudl, Vimeo or X links. YouTube and Vimeo play right on your profile.">
          <div className="space-y-2">
            {videos.map((v, i) => (
              <div key={i} className="flex gap-2">
                <input className="input" placeholder="https://youtube.com/watch?v=…" value={v} onChange={(e) => { dirty.current = true; setState("idle"); setVideos(videos.map((x, j) => (j === i ? e.target.value : x))); }} />
                {videos.length > 1 && <button type="button" aria-label="Remove link" className="btn-line w-11 shrink-0 px-0" onClick={() => setVideos(videos.filter((_, j) => j !== i))}>✕</button>}
              </div>
            ))}
            {videos.length < 8 && <button type="button" className="text-sm underline" onClick={() => setVideos([...videos, ""])}>+ Add another link</button>}
          </div>
        </Sec>

        <Sec id="acad" n={6} title="Academics" done={checks.acad} note="Coaches check this first for transfers. Units = transferable college units completed.">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <F label="College GPA"><input className="input num" inputMode="decimal" placeholder="3.20" value={p.gpa ?? ""} onChange={(e) => up("gpa", e.target.value === "" ? null : (e.target.value as unknown as number))} /></F>
            <F label="Units completed"><input className="input num" inputMode="numeric" placeholder="45" value={p.units ?? ""} onChange={(e) => up("units", e.target.value === "" ? null : Number(e.target.value.replace(/\D/g, "")))} /></F>
            <F label="Major / interest" className="col-span-2"><input className="input" value={p.major || ""} onChange={(e) => up("major", e.target.value)} /></F>
            <F label="Notes (AA on track, NCAA eligibility, etc.)" className="col-span-2 sm:col-span-4"><textarea className="input h-24 py-2.5" value={p.academicNotes || ""} onChange={(e) => up("academicNotes", e.target.value)} /></F>
          </div>
        </Sec>

        <Sec id="contact" n={7} title="Contact & bio" done={checks.contact} note="Phone and email show only to signed-in college coaches.">
          <div className="grid gap-4 sm:grid-cols-3">
            <F label="Email"><input className="input" type="email" value={p.email || ""} onChange={(e) => up("email", e.target.value)} /></F>
            <F label="Cell phone"><input className="input" type="tel" value={p.phone || ""} onChange={(e) => up("phone", e.target.value)} /></F>
            <F label="X handle"><input className="input" placeholder="@yourhandle" value={p.twitter || ""} onChange={(e) => up("twitter", e.target.value)} /></F>
          </div>
          <F label="A few lines about you" className="mt-4" hint="What kind of athlete you are, what you're looking for, anything a coach should know."><textarea className="input h-32 py-2.5" maxLength={1200} value={p.bio || ""} onChange={(e) => up("bio", e.target.value)} /></F>
          {q && <label className="mt-5 flex items-center gap-2.5 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#0B1A33]" checked={p.published} onChange={(e) => up("published", e.target.checked)} /> Show this profile on the portal</label>}
        </Sec>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <p className={`text-sm ${state === "error" ? "text-alert" : "text-ink-3"}`} role="status">
            {state === "saving" ? "Saving…" : state === "saved" ? "Saved. Your profile is live." : state === "error" ? msg : msg || "Changes save when you press Save."}
          </p>
          <button className="btn-ink" onClick={save} disabled={state === "saving"}>Save profile</button>
        </div>
      </div>
    </div>
  );
}
