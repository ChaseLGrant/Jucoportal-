"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Wordmark } from "./logo";
import { CORE_SPORTS } from "@/lib/sports";

type Me = { name: string; role: "PLAYER" | "COACH" | "ADMIN" } | null;

const NAV = [
  { href: "/players", label: "Athletes" },
  { href: "/sports", label: "Sports" },
  { href: "/programs", label: "JUCO Programs" },
  { href: "/for-coaches", label: "For Coaches" },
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
    <header className="sticky top-0 z-40 border-b-2 border-gold bg-white">
      <div className="wrap flex h-[68px] items-center justify-between gap-6">
        <Link href="/" aria-label="JUCO Portal home"><Wordmark height={50} /></Link>
        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`font-display text-[15px] font-semibold uppercase tracking-label ${path?.startsWith(n.href) || (n.href === "/sports" && QUICK.some((q) => path?.startsWith(q.href))) ? "text-field underline decoration-gold decoration-2 underline-offset-[6px]" : "text-ink-3 hover:text-field"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {me ? (
            <Link href={dash} className="btn-ink btn-sm">{me.role === "PLAYER" ? "My profile" : me.role === "ADMIN" ? "Admin" : "My board"}</Link>
          ) : me === null ? (
            <>
              <Link href="/login" className="font-display text-[15px] font-semibold uppercase tracking-label text-ink-3 hover:text-ink">Sign in</Link>
              <Link href="/join" className="btn-ink btn-sm">Join free</Link>
            </>
          ) : <span className="h-9 w-24" />}
        </div>
        <button className="md:hidden -mr-2 p-2" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 22 22"><path d={open ? "M5 5l12 12M17 5 5 17" : "M3 7h16M3 15h16"} stroke="currentColor" strokeWidth="1.6" /></svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-line md:hidden">
          <nav className="wrap flex flex-col py-3">
            {NAV.map((n) => <Link key={n.href} href={n.href} className="border-b border-line/60 py-3.5 font-display text-2xl font-bold uppercase tracking-[0.01em]">{n.label}</Link>)}
            <p className="eyebrow pt-4">Browse by sport</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{QUICK.map((n) => <Link key={n.href} href={n.href} className="chip">{n.label}</Link>)}</div>
            <div className="flex gap-3 pt-4">
              {me ? <Link href={dash} className="btn-ink flex-1">{me.role === "PLAYER" ? "My profile" : "My board"}</Link> : (
                <><Link href="/login" className="btn-line flex-1">Sign in</Link><Link href="/join" className="btn-ink flex-1">Join free</Link></>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
