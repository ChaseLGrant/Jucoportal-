"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CallButton, EmailButton } from "./contact";

export function ViewPing({ id }: { id: string }) {
  useEffect(() => {
    const k = "jpv:" + id;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
    fetch(`/api/players/${id}/view`, { method: "POST", keepalive: true }).catch(() => {});
  }, [id]);
  return null;
}

export function ShortlistButton({ id, initial, compact = false }: { id: string; initial?: boolean; compact?: boolean }) {
  const [on, setOn] = useState<boolean | undefined>(initial);
  const [role, setRole] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    fetch(`/api/shortlist?playerId=${id}`, { cache: "no-store" }).then((r) => r.json()).then((d) => { setRole(d.role); setOn(!!d.saved); }).catch(() => setRole(null));
  }, [id]);
  if (role === undefined) return <span className={`btn-line ${compact ? "btn-sm" : ""} opacity-40`}>Save</span>;
  if (role !== "COACH" && role !== "ADMIN")
    return <Link href={`/join/coach?next=${encodeURIComponent(location.pathname)}`} className={`btn-line ${compact ? "btn-sm" : ""}`}>☆ Save to board</Link>;
  return (
    <button className={`${on ? "btn-ink" : "btn-line"} ${compact ? "btn-sm" : ""}`} aria-pressed={!!on}
      onClick={async () => {
        const next = !on; setOn(next);
        const r = await fetch("/api/shortlist", { method: next ? "POST" : "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ playerId: id }) });
        if (!r.ok) setOn(!next);
      }}>
      {on ? "★ On your board" : "☆ Save to board"}
    </button>
  );
}

export function PlayerActions({ id, slug, name, pos, school, sport }: { id: string; slug: string; name: string; pos: string; school: string; sport: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${location.origin}/players/${slug}` : `/players/${slug}`;
  const tweet = `JUCO ${sport}: ${pos} ${name} (${school}) is on JUCO Portal. Stats, video and the coach's direct line:`;
  return (
    <div className="flex flex-wrap gap-2">
      <ShortlistButton id={id} />
      <a className="btn-line" target="_blank" rel="noopener" href={`https://x.com/intent/post?text=${encodeURIComponent(tweet)}&url=${encodeURIComponent(url)}`}>Share on X</a>
      <button className="btn-line" onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1600); }}>{copied ? "Link copied" : "Copy link"}</button>
    </div>
  );
}

type Contact = { role: string | null; email?: string | null; phone?: string | null };

export function PlayerContact({ id, name }: { id: string; name: string }) {
  const [c, setC] = useState<Contact | undefined>();
  useEffect(() => { fetch(`/api/players/${id}/contact`, { cache: "no-store" }).then((r) => r.json()).then(setC).catch(() => setC({ role: null })); }, [id]);
  return (
    <div>
      <p className="eyebrow">Player direct contact</p>
      {c === undefined ? <p className="mt-2 h-12 animate-pulse rounded bg-paper-2" /> :
        c.role === "COACH" || c.role === "ADMIN" || c.role === "SELF" ? (
          c.email || c.phone ? (
            <div className="mt-2">
              <div className="space-y-0.5 font-sans text-[14px] font-medium tabular-nums text-ink-2">{c.phone && <p>{c.phone}</p>}{c.email && <p className="break-all">{c.email}</p>}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {c.phone && <CallButton phone={c.phone} small dark label={`Call ${name}`} />}
                {c.email && <EmailButton email={c.email} small />}
              </div>
            </div>
          ) : <p className="mt-2 text-sm text-ink-3">{name} hasn&rsquo;t added direct contact info. Reach the head coach.</p>
        ) : (
          <div className="mt-2">
            <p className="text-sm text-ink-2">Signed-in college coaches see {name}&rsquo;s phone and email.</p>
            <div className="mt-3 flex gap-2">
              <Link href={`/join/coach?next=${encodeURIComponent(typeof location !== "undefined" ? location.pathname : "/")}`} className="btn-ink btn-sm">Coach sign up (free)</Link>
              <Link href={`/login?next=${encodeURIComponent(typeof location !== "undefined" ? location.pathname : "/")}`} className="btn-line btn-sm">Sign in</Link>
            </div>
          </div>
        )}
    </div>
  );
}
