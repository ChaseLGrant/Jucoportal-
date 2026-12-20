// Sport registry. Baseball ships in v1; adding a sport = adding an entry here.

export type FieldDef = {
  key: string;
  label: string;
  short: string;
  unit?: string;
  /** lower is better (ERA, 60 time, pop time) */
  lowerBetter?: boolean;
  decimals?: number;
  placeholder?: string;
};

export type SportDef = {
  slug: string;
  name: string;
  positions: { code: string; label: string; group: "pitcher" | "hitter" }[];
  measurables: FieldDef[];
  hitting: FieldDef[];
  pitching: FieldDef[];
  handed: boolean;
};

export const BASEBALL: SportDef = {
  slug: "baseball",
  name: "Baseball",
  handed: true,
  positions: [
    { code: "RHP", label: "Right-handed pitcher", group: "pitcher" },
    { code: "LHP", label: "Left-handed pitcher", group: "pitcher" },
    { code: "C", label: "Catcher", group: "hitter" },
    { code: "1B", label: "First base", group: "hitter" },
    { code: "2B", label: "Second base", group: "hitter" },
    { code: "SS", label: "Shortstop", group: "hitter" },
    { code: "3B", label: "Third base", group: "hitter" },
    { code: "OF", label: "Outfield", group: "hitter" },
    { code: "UT", label: "Utility", group: "hitter" },
  ],
  measurables: [
    { key: "fbMax", label: "Fastball (max)", short: "FB", unit: "mph", placeholder: "91" },
    { key: "fbSit", label: "Fastball (sits)", short: "FB sit", unit: "mph", placeholder: "87-89" },
    { key: "exitVelo", label: "Exit velocity", short: "EV", unit: "mph", placeholder: "98" },
    { key: "sixty", label: "60-yard dash", short: "60", unit: "s", lowerBetter: true, decimals: 2, placeholder: "6.85" },
    { key: "popTime", label: "Pop time", short: "Pop", unit: "s", lowerBetter: true, decimals: 2, placeholder: "1.95" },
    { key: "infVelo", label: "Infield velo", short: "INF", unit: "mph", placeholder: "86" },
    { key: "ofVelo", label: "Outfield velo", short: "OF", unit: "mph", placeholder: "90" },
    { key: "spin", label: "FB spin rate", short: "Spin", unit: "rpm", placeholder: "2350" },
  ],
  hitting: [
    { key: "g", label: "Games", short: "G" },
    { key: "ab", label: "At-bats", short: "AB" },
    { key: "avg", label: "Batting average", short: "AVG", decimals: 3, placeholder: ".342" },
    { key: "obp", label: "On-base %", short: "OBP", decimals: 3, placeholder: ".441" },
    { key: "slg", label: "Slugging %", short: "SLG", decimals: 3, placeholder: ".560" },
    { key: "hr", label: "Home runs", short: "HR" },
    { key: "rbi", label: "RBI", short: "RBI" },
    { key: "sb", label: "Stolen bases", short: "SB" },
    { key: "bb", label: "Walks", short: "BB" },
    { key: "k", label: "Strikeouts", short: "K" },
  ],
  pitching: [
    { key: "app", label: "Appearances", short: "APP" },
    { key: "ip", label: "Innings pitched", short: "IP", decimals: 1 },
    { key: "era", label: "ERA", short: "ERA", lowerBetter: true, decimals: 2, placeholder: "2.85" },
    { key: "w", label: "Wins", short: "W" },
    { key: "l", label: "Losses", short: "L" },
    { key: "sv", label: "Saves", short: "SV" },
    { key: "so", label: "Strikeouts", short: "K" },
    { key: "bb", label: "Walks", short: "BB" },
    { key: "whip", label: "WHIP", short: "WHIP", lowerBetter: true, decimals: 2 },
    { key: "oppAvg", label: "Opp. average", short: "OPP", lowerBetter: true, decimals: 3 },
  ],
};

export const SPORTS: Record<string, SportDef> = { baseball: BASEBALL };
export const sportOf = (slug?: string | null) => SPORTS[slug || "baseball"] || BASEBALL;

export const isPitcher = (pos: string) => pos === "RHP" || pos === "LHP";

export type StatBlock = { hitting?: Record<string, string>; pitching?: Record<string, string> };

export function fmtStat(v: unknown, f?: FieldDef) {
  if (v === null || v === undefined || v === "") return "—";
  const s = String(v).trim();
  if (!f?.decimals) return s;
  const n = Number(s);
  if (Number.isNaN(n)) return s;
  const out = n.toFixed(f.decimals);
  return f.decimals === 3 && n < 1 ? out.replace(/^0/, "") : out;
}

export const num = (v: unknown) => {
  const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : null;
};

export const LEVELS = ["NJCAA D1", "NJCAA D2", "NJCAA D3", "CCCAA", "NWAC"] as const;
export const COACH_LEVELS = ["NCAA D1", "NCAA D2", "NCAA D3", "NAIA", "Other"] as const;
export const CLASS_YEARS = ["Freshman", "Sophomore", "Redshirt Freshman", "Redshirt Sophomore", "Third year"] as const;
