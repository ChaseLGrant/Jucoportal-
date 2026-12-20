export function telHref(phone: string) {
  const m = phone.match(/(\d{3})\D*(\d{3})\D*(\d{4})(?:\D+(\d+))?/);
  if (!m) return `tel:${phone.replace(/[^\d+]/g, "")}`;
  return `tel:+1${m[1]}${m[2]}${m[3]}${m[4] ? `,${m[4]}` : ""}`;
}

export function CallButton({ phone, label = "Call", small = false, dark = false }: { phone: string; label?: string; small?: boolean; dark?: boolean }) {
  return (
    <a href={telHref(phone)} className={`${dark ? "btn-ink" : "btn-line"} ${small ? "btn-sm" : ""}`} aria-label={`${label} ${phone}`}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
      {label}
    </a>
  );
}
export function EmailButton({ email, label = "Email", small = false, dark = false }: { email: string; label?: string; small?: boolean; dark?: boolean }) {
  return (
    <a href={`mailto:${email}`} className={`${dark ? "btn-ink" : "btn-line"} ${small ? "btn-sm" : ""}`} aria-label={`${label} ${email}`}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
      {label}
    </a>
  );
}

/** JUCO head coach contact block (public data from official athletics sites). */
export function CoachLine({ program, compact = false, sport }: {
  program: { school: string; headCoachName: string | null; headCoachTitle: string | null; headCoachEmail: string | null; headCoachPhone: string | null; athleticsPhone: string | null; coachSourceUrl: string | null };
  compact?: boolean; sport?: string;
}) {
  const phone = program.headCoachPhone || program.athleticsPhone;
  if (!program.headCoachName && !phone)
    return <p className="text-sm text-ink-3">Head coach contact not listed yet.</p>;
  return (
    <div>
      <p className="eyebrow">{sport ? `${sport} head coach` : "JUCO head coach"}</p>
      <p className={`mt-1 font-display font-bold ${compact ? "text-lg" : "text-2xl"} leading-tight`}>{program.headCoachName || "Not listed"}</p>
      {!compact && (
        <div className="mt-2 space-y-0.5 font-sans text-[14px] font-medium tabular-nums text-ink-2">
          {program.headCoachPhone && <p>{program.headCoachPhone}</p>}
          {!program.headCoachPhone && program.athleticsPhone && <p>{program.athleticsPhone} <span className="text-ink-4">(athletics office)</span></p>}
          {program.headCoachEmail && <p className="break-all">{program.headCoachEmail}</p>}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {phone && <CallButton phone={phone} small dark label={program.headCoachPhone ? "Call coach" : "Call office"} />}
        {program.headCoachEmail && <EmailButton email={program.headCoachEmail} small />}
      </div>
    </div>
  );
}
