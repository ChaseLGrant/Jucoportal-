import Link from "next/link";
import { Wordmark } from "./logo";
import { STATES, stateSlug } from "@/lib/geo";

const TOP_STATES = ["CA", "TX", "FL", "AZ", "KS", "IL", "IA", "OK", "MS", "AL", "GA", "NY", "WA", "MO", "NC", "OR"];

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-field text-paper">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Wordmark light />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-paper/70">
            The transfer portal for junior college baseball. Players list free. Four-year coaches search free.
          </p>
        </div>
        <div>
          <p className="eyebrow !text-paper/50">Find players</p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-paper/85">
            <li><Link href="/players">All available players</Link></li>
            <li><Link href="/players?pos=RHP">Right-handed pitchers</Link></li>
            <li><Link href="/players?pos=LHP">Left-handed pitchers</Link></li>
            <li><Link href="/players?pos=C">Catchers</Link></li>
            <li><Link href="/players?pos=SS">Shortstops</Link></li>
            <li><Link href="/players?pos=OF">Outfielders</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow !text-paper/50">Directory</p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-paper/85">
            <li><Link href="/programs">Every JUCO program</Link></li>
            <li><Link href="/levels/njcaa-d1">NJCAA Division I</Link></li>
            <li><Link href="/levels/njcaa-d2">NJCAA Division II</Link></li>
            <li><Link href="/levels/njcaa-d3">NJCAA Division III</Link></li>
            <li><Link href="/levels/cccaa">California (CCCAA)</Link></li>
            <li><Link href="/levels/nwac">Northwest (NWAC)</Link></li>
            <li><Link href="/conferences">Conferences &amp; regions</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow !text-paper/50">Players</p>
          <ul className="mt-4 space-y-2.5 text-[15px] text-paper/85">
            <li><Link href="/join/player">Create your profile</Link></li>
            <li><Link href="/for-coaches">For college coaches</Link></li>
            <li><Link href="/login">Sign in</Link></li>
            <li><Link href="/about">About &amp; data sources</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/15">
        <div className="wrap flex flex-wrap gap-x-5 gap-y-2 py-6 text-[13px] text-paper/55">
          {TOP_STATES.map((s) => <Link key={s} href={`/states/${stateSlug(s)}`} className="hover:text-paper">JUCO baseball in {STATES[s]}</Link>)}
        </div>
      </div>
      <div className="border-t border-paper/15">
        <div className="wrap flex flex-col justify-between gap-2 py-6 text-[12px] text-paper/45 sm:flex-row">
          <span>© {new Date().getFullYear()} The JUCO Portal. Not affiliated with the NJCAA, CCCAA or NWAC.</span>
          <span>Coach contacts come from official college athletics websites. <Link className="underline" href="/about">Sources</Link></span>
        </div>
      </div>
    </footer>
  );
}
