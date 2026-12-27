"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Wordmark } from "./logo";
import { CORE_SPORTS } from "@/lib/sports";

type Me = { name: string; role: "PLAYER" | "COACH" | "ADMIN" } | null;

const NAV = [
  { href: "/players", label: "Find athletes" },
  { href: "/programs", label: "JUCO directory" },
  { href: "/sports", label: "Sports" },
  { href: "/for-coaches", label: "For coaches" },
];
const QUICK = CORE_SPORTS.map((s) => ({ href: `/${s.slug}`, label: s.name }));

export function SiteHeader() {
  const [me, setMe] = useState<Me | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    fetch("/api/me", { cache: "no-store" }).then((r) => r.json()).then((d) => setMe(d.user)).catch(() => setMe(null));
  }, [path]);
  useEffect(() => setOpen(false), [path]);
  const dash = me?.role === "ADMIN" ? "/admin" : "/dashboard";
  return (
    <header className="sticky top-0 z-40 bg-field text-white shadow-[0_1px_0_rgba(255,255,255,0.08)]">
      <div className="wrap flex h-[68px] items-center justify-between gap-6">
        <Link href="/" aria-label="JUCO Portal home" className="shrink-0"><Wordmark light height={48} /></Link>
        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`font-display text-[16px] font-semibold uppercase tracking-label transition-colors ${path?.startsWith(n.href) || (n.href === "/sports" && QUICK.some((q) => path?.startsWith(q.href))) ? "text-gold" : "text-white/80 hover:text-white"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {me ? (
            <Link href={dash} className="btn-gold btn-sm">{me.role === "PLAYER" ? "My profile" : me.role === "ADMIN" ? "Admin" : "My board"}</Link>
          ) : me === null ? (
            <>
              <Link href="/login" className="font-display text-[16px] font-semibold uppercase tracking-label text-white/80 hover:text-white">Sign in</Link>
              <Link href="/join" className="btn-gold btn-sm">Join free</Link>
            </>
          ) : <span className="h-9 w-24" />}
        </div>
        <button className="md:hidden -mr-2 p-2 text-white" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 22 22"><path d={open ? "M5 5l12 12M17 5 5 17" : "M3 7h16M3 15h16"} stroke="currentColor" strokeWidth="1.6" /></svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-white/10 bg-field md:hidden">
          <nav className="wrap flex flex-col py-3">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="border-b border-white/10 py-3.5 font-display text-2xl font-bold uppercase tracking-[0.01em] text-white">{n.label}</Link>)}
            <p className="eyebrow-light pt-4">Browse by sport</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{QUICK.map((n) => <Link key={n.href} href={n.href} className="chip !border-white/20 !bg-white/5 !text-white">{n.label}</Link>)}</div>
            <div className="flex gap-3 pt-4">
              {me ? <Link href={dash} className="btn-gold flex-1">{me.role === "PLAYER" ? "My profile" : "My board"}</Link> : (
                <><Link href="/login" className="btn-ghost-light flex-1">Sign in</Link><Link href="/join" className="btn-gold flex-1">Join free</Link></>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
