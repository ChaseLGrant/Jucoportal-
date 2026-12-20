import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div><p className="eyebrow">404</p><h1 className="h-display mt-3 text-6xl">Foul ball.</h1><p className="mt-3 text-ink-2">That page isn&rsquo;t on the board.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/players" className="btn-ink">Search players</Link><Link href="/programs" className="btn-line">Program directory</Link></div></div>
    </div>
  );
}
