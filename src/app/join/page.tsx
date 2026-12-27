import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/photo";
export const metadata: Metadata = { title: "Join free: JUCO athletes and college coaches", description: "Create a free JUCO Portal account. JUCO athletes in every sport list in two minutes; four-year college coaches search, shortlist and contact athletes free.", alternates: { canonical: "/join" } };
export default function Join() {
  return (
    <div className="bg-white">
      <div className="wrap py-12 md:py-20">
        <p className="eyebrow">Join free</p>
        <h1 className="h-display mt-3 text-[clamp(44px,7vw,88px)]">Which side of the call <span className="italic text-field-3">are you on?</span></h1>
        <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-5">
          <Choice href="/join/player" photo="baseball-batter" kicker="JUCO athlete · any sport" title="Get on the board." body="Two steps, about two minutes. Add stats, film and grades later." cta="List yourself free" gold />
          <Choice href="/join/coach" photo="football-team" kicker="Four-year college coach" title="Build your board." body="Search every listed JUCO athlete in your sport and save a shortlist." cta="Create coach account" />
        </div>
        <p className="mt-8 text-center text-[15px] text-ink-3">Already have an account? <Link href="/login" className="link">Sign in</Link></p>
      </div>
    </div>
  );
}
function Choice({ href, photo, kicker, title, body, cta, gold = false }: { href: string; photo: "baseball-batter" | "football-team"; kicker: string; title: string; body: string; cta: string; gold?: boolean }) {
  return (
    <Link href={href} className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-xl bg-field p-6 text-white md:min-h-[420px] md:p-8">
      <span className="absolute inset-0" aria-hidden><Photo k={photo} sizes="(min-width: 768px) 50vw, 100vw" className="transition-transform duration-500 group-hover:scale-[1.03]" /></span>
      <span className="absolute inset-0 bg-field/75" />
      <span className="relative">
        <span className="eyebrow-light block">{kicker}</span>
        <span className="h-display mt-3 block text-[44px] md:text-[56px]">{title}</span>
        <span className="mt-3 block max-w-sm text-white/85">{body}</span>
        <span className={`${gold ? "btn-gold" : "btn-white"} mt-6`}>{cta} <span aria-hidden>→</span></span>
      </span>
    </Link>
  );
}
