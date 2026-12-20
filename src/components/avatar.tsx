import { photoUrl } from "@/lib/data";

export function Avatar({ p, className = "", text = "text-5xl" }: {
  p: { id: string; firstName: string; lastName: string; photoType: string | null; photoUpdatedAt: Date | null; primaryPosition?: string };
  className?: string; text?: string;
}) {
  const src = photoUrl(p);
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${p.firstName} ${p.lastName}`} className={`h-full w-full object-cover ${className}`} loading="lazy" decoding="async" />;
  return (
    <div className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-field ${className}`} aria-hidden>
      <svg className="absolute inset-0 h-full w-full opacity-[0.13]" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <path d="M50 18 82 50 50 82 18 50Z" fill="none" stroke="#F5D36B" strokeWidth="0.8" />
        <path d="M50 82 50 18M18 50h64" stroke="#F5D36B" strokeWidth="0.3" />
      </svg>
      <span className={`relative font-display font-extrabold italic text-paper ${text}`}>{p.firstName[0]}{p.lastName[0]}</span>
    </div>
  );
}
