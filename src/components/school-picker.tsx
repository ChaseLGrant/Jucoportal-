"use client";
import { useEffect, useRef, useState } from "react";

export type PickedSchool = { id?: string; school: string; state?: string | null; division?: string };

export function SchoolPicker({ value, onChange, id = "school" }: { value: PickedSchool | null; onChange: (v: PickedSchool | null) => void; id?: string }) {
  const [q, setQ] = useState(value?.school || "");
  const [opts, setOpts] = useState<PickedSchool[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { setQ(value?.school || ""); }, [value?.school]);
  useEffect(() => {
    clearTimeout(t.current);
    if (q.length < 2 || q === value?.school) { setOpts([]); return; }
    t.current = setTimeout(() => fetch(`/api/programs/search?q=${encodeURIComponent(q)}`).then((r) => r.json()).then((d) => { setOpts(d.programs); setActive(0); }), 160);
  }, [q, value?.school]);
  const choose = (o: PickedSchool) => { onChange(o); setQ(o.school); setOpen(false); };
  return (
    <div className="relative">
      <input id={id} className="input" value={q} autoComplete="off" role="combobox" aria-expanded={open && opts.length > 0} aria-controls={id + "-list"}
        placeholder="Start typing your JUCO" onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => { setQ(e.target.value); setOpen(true); onChange(e.target.value ? { school: e.target.value } : null); }}
        onKeyDown={(e) => {
          if (!opts.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, opts.length - 1)); }
          if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          if (e.key === "Enter" && open) { e.preventDefault(); choose(opts[active]); }
        }} />
      {value?.id && <span className="pointer-events-none absolute right-3 top-3 font-display text-[13px] font-semibold uppercase tracking-label text-field">✓ {value.division}</span>}
      {open && opts.length > 0 && (
        <ul id={id + "-list"} role="listbox" className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-ink bg-[#FBF9F4] py-1 shadow-xl">
          {opts.map((o, i) => (
            <li key={o.id} role="option" aria-selected={i === active} onMouseDown={() => choose(o)} onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3.5 py-2.5 ${i === active ? "bg-paper-2" : ""}`}>
              <span>{o.school}</span><span className="shrink-0 font-display text-[13px] font-semibold uppercase tracking-label text-ink-3">{o.division} · {o.state}</span>
            </li>
          ))}
        </ul>
      )}
      {q.length >= 3 && !value?.id && !opts.length && <p className="mt-1.5 text-[13px] text-ink-3">Not in our directory? No problem: we&rsquo;ll save it as typed.</p>}
    </div>
  );
}
