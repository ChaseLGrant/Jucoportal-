"use client";
import { useEffect, useRef } from "react";

export function FilterDrawer({ count, children }: { count: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => { if (ref.current && mq.matches) ref.current.open = true; };
    sync(); mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return (
    <details ref={ref} className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-line px-4 py-3 lg:hidden">
        <span className="font-display text-[13px] font-semibold uppercase tracking-label">Filters{count ? ` · ${count}` : ""}</span>
        <span className="text-ink-3 transition group-open:rotate-180">⌄</span>
      </summary>
      {children}
    </details>
  );
}
