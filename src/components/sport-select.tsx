import { CORE_SPORTS, SPORT_LIST } from "@/lib/sports";

/** Native select of every sport: the main JUCO sports first, then the rest. */
export function SportOptions({ any }: { any?: string }) {
  return (
    <>
      {any !== undefined && <option value="">{any}</option>}
      <optgroup label="Main sports">{CORE_SPORTS.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</optgroup>
      <optgroup label="More sports">{SPORT_LIST.filter((s) => !s.core).map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</optgroup>
    </>
  );
}
