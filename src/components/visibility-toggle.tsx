"use client";
import { useState } from "react";

/** One switch: is my profile on the portal or not. */
export function VisibilityToggle({ initial, slug }: { initial: boolean; slug: string }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const flip = async () => {
    setBusy(true);
    const next = !on;
    const r = await fetch("/api/profile", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ published: next }) }).catch(() => null);
    if (r?.ok) setOn(next);
    setBusy(false);
  };
  return (
    <div className={`flex flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:justify-between ${on ? "bg-field text-white" : "border-2 border-dashed border-line bg-white"}`}>
      <div>
        <p className={`font-display text-[22px] font-extrabold uppercase leading-none ${on ? "" : "text-ink"}`}>{on ? "Coaches can see your profile" : "Your profile is hidden"}</p>
        <p className={`mt-1.5 text-[15px] ${on ? "text-white/80" : "text-ink-3"}`}>{on ? "It shows in search and on your school's page. Only signed-in coaches see your email and phone." : "Coaches can't find you. Turn it on when you're ready."}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {on && <a href={`/players/${slug}`} target="_blank" className="font-display text-[15px] font-semibold uppercase tracking-label text-gold hover:text-white">View ↗</a>}
        <button type="button" role="switch" aria-checked={on} onClick={flip} disabled={busy}
          className={`relative h-9 w-16 rounded-full transition-colors ${on ? "bg-gold" : "bg-ink-4"} disabled:opacity-60`}>
          <span className={`absolute top-1 h-7 w-7 rounded-full bg-white shadow transition-all ${on ? "left-8" : "left-1"}`} />
          <span className="sr-only">Show my profile to coaches</span>
        </button>
      </div>
    </div>
  );
}
