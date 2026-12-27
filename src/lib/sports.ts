// Sport registry. Every Player and Program carries a `sport` slug from this file.
// Positions, measurables, stat groups, card lines and search filters are all defined per sport here,
// so adding a sport is config, not a migration. Unknown or less common sports use the generic profile.

export type FieldDef = {
  key: string;
  label: string;
  short: string;
  unit?: string;
  /** lower is better (ERA, 40 time, race times) */
  lowerBetter?: boolean;
  decimals?: number;
  placeholder?: string;
  /** free text (records, marks, places); allows longer values */
  text?: boolean;
};

export type StatGroup = {
  key: string;
  label: string;
  fields: FieldDef[];
  /** show this group only for these position codes (primary or secondary). Omit = everyone. */
  positions?: string[];
};

/** Card / share-card headline numbers. `when` limits a line to some positions; first match wins. */
export type CardLine = { when?: string[]; fields: string[] /* "m.fbMax" | "<groupKey>.<fieldKey>" | "ops" */; firstFilled?: boolean };

export type NumFilter = { param: string; label: string; field: string /* "m.key" | "group.key" */; op: "min" | "max"; placeholder?: string };

export type SportDef = {
  slug: string;
  name: string; // "Men's Basketball"
  noun: string; // used in copy: "men's basketball"
  athlete: string; // "player" | "athlete" | "wrestler"
  emoji?: string;
  positionLabel: string; // "Position" | "Event group" | "Weight class"
  positions: { code: string; label: string }[];
  positionGroups?: { code: string; label: string; members: string[] }[];
  handed?: { a: string; b: string } | null; // baseball/softball: Bats/Throws
  measurables: FieldDef[];
  stats: StatGroup[];
  card: CardLine[];
  filters: NumFilter[];
  sorts?: { key: string; label: string; field: string; dir: "asc" | "desc" }[];
  core?: boolean; // featured in pickers and nav
};

const f = (key: string, label: string, short = label, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, short, ...extra });
const t = (key: string, label: string, short = label, placeholder?: string): FieldDef => ({ key, label, short, text: true, placeholder });

const HITTING: StatGroup = {
  key: "hitting", label: "Hitting", fields: [
    f("g", "Games", "G"), f("ab", "At-bats", "AB"), f("avg", "Batting average", "AVG", { decimals: 3, placeholder: ".342" }),
    f("obp", "On-base %", "OBP", { decimals: 3, placeholder: ".441" }), f("slg", "Slugging %", "SLG", { decimals: 3, placeholder: ".560" }),
    f("hr", "Home runs", "HR"), f("rbi", "RBI", "RBI"), f("sb", "Stolen bases", "SB"), f("bb", "Walks", "BB"), f("k", "Strikeouts", "K"),
  ],
};
const PITCHING: StatGroup = {
  key: "pitching", label: "Pitching", fields: [
    f("app", "Appearances", "APP"), f("ip", "Innings pitched", "IP", { decimals: 1 }), f("era", "ERA", "ERA", { lowerBetter: true, decimals: 2, placeholder: "2.85" }),
    f("w", "Wins", "W"), f("l", "Losses", "L"), f("sv", "Saves", "SV"), f("so", "Strikeouts", "K"), f("bb", "Walks", "BB"),
    f("whip", "WHIP", "WHIP", { lowerBetter: true, decimals: 2 }), f("oppAvg", "Opp. average", "OPP", { lowerBetter: true, decimals: 3 }),
  ],
};

export const BASEBALL: SportDef = {
  slug: "baseball", name: "Baseball", noun: "baseball", athlete: "player", core: true, positionLabel: "Position",
  handed: { a: "Bats", b: "Throws" },
  positions: [
    { code: "RHP", label: "Right-handed pitcher" }, { code: "LHP", label: "Left-handed pitcher" }, { code: "C", label: "Catcher" },
    { code: "1B", label: "First base" }, { code: "2B", label: "Second base" }, { code: "SS", label: "Shortstop" }, { code: "3B", label: "Third base" },
    { code: "OF", label: "Outfield" }, { code: "UT", label: "Utility" },
  ],
  positionGroups: [{ code: "P", label: "Any pitcher", members: ["RHP", "LHP"] }],
  measurables: [
    f("fbMax", "Fastball (max)", "FB", { unit: "mph", placeholder: "91" }), f("fbSit", "Fastball (sits)", "FB sit", { unit: "mph", placeholder: "87-89", text: true }),
    f("exitVelo", "Exit velocity", "EV", { unit: "mph", placeholder: "98" }), f("sixty", "60-yard dash", "60", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "6.85" }),
    f("popTime", "Pop time", "Pop", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "1.95" }), f("infVelo", "Infield velo", "INF", { unit: "mph", placeholder: "86" }),
    f("ofVelo", "Outfield velo", "OF", { unit: "mph", placeholder: "90" }), f("spin", "FB spin rate", "Spin", { unit: "rpm", placeholder: "2350" }),
  ],
  stats: [{ ...PITCHING, positions: ["RHP", "LHP"] }, { ...HITTING, positions: ["C", "1B", "2B", "SS", "3B", "OF", "UT"] }],
  card: [
    { when: ["RHP", "LHP"], fields: ["m.fbMax", "pitching.era", "pitching.ip", "pitching.so", "pitching.whip"] },
    { fields: ["hitting.avg", "ops", "hitting.hr", "m.exitVelo", "m.sixty", "m.popTime"] },
  ],
  filters: [
    { param: "minFb", label: "Min FB (mph)", field: "m.fbMax", op: "min", placeholder: "88" },
    { param: "minEv", label: "Min exit velo", field: "m.exitVelo", op: "min", placeholder: "95" },
    { param: "minAvg", label: "Min AVG", field: "hitting.avg", op: "min", placeholder: ".300" },
    { param: "maxEra", label: "Max ERA", field: "pitching.era", op: "max", placeholder: "4.00" },
  ],
  sorts: [{ key: "velo", label: "Fastball velo", field: "m.fbMax", dir: "desc" }, { key: "avg", label: "Batting average", field: "hitting.avg", dir: "desc" }],
};

export const SOFTBALL: SportDef = {
  slug: "softball", name: "Softball", noun: "softball", athlete: "player", core: true, positionLabel: "Position",
  handed: { a: "Bats", b: "Throws" },
  positions: [
    { code: "P", label: "Pitcher" }, { code: "C", label: "Catcher" }, { code: "1B", label: "First base" }, { code: "2B", label: "Second base" },
    { code: "SS", label: "Shortstop" }, { code: "3B", label: "Third base" }, { code: "OF", label: "Outfield" }, { code: "UT", label: "Utility" },
  ],
  measurables: [
    f("pitchSpeed", "Pitch speed (max)", "Velo", { unit: "mph", placeholder: "63" }), f("exitVelo", "Exit velocity", "EV", { unit: "mph", placeholder: "72" }),
    f("homeToFirst", "Home to first", "H-1B", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "2.85" }),
    f("popTime", "Pop time", "Pop", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "1.75" }),
    f("infVelo", "Infield velo", "INF", { unit: "mph", placeholder: "60" }), f("ofVelo", "Outfield velo", "OF", { unit: "mph", placeholder: "62" }),
  ],
  stats: [{ ...PITCHING, positions: ["P"] }, { ...HITTING, positions: ["C", "1B", "2B", "SS", "3B", "OF", "UT"] }],
  card: [
    { when: ["P"], fields: ["m.pitchSpeed", "pitching.era", "pitching.ip", "pitching.so", "pitching.whip"] },
    { fields: ["hitting.avg", "ops", "hitting.hr", "m.exitVelo", "m.homeToFirst"] },
  ],
  filters: [
    { param: "minVelo", label: "Min pitch speed", field: "m.pitchSpeed", op: "min", placeholder: "60" },
    { param: "minAvg", label: "Min AVG", field: "hitting.avg", op: "min", placeholder: ".300" },
    { param: "maxEra", label: "Max ERA", field: "pitching.era", op: "max", placeholder: "2.50" },
  ],
  sorts: [{ key: "avg", label: "Batting average", field: "hitting.avg", dir: "desc" }],
};

const FB_POS = [
  { code: "QB", label: "Quarterback" }, { code: "RB", label: "Running back" }, { code: "WR", label: "Wide receiver" }, { code: "TE", label: "Tight end" },
  { code: "OL", label: "Offensive line" }, { code: "DL", label: "Defensive line" }, { code: "EDGE", label: "Edge rusher" }, { code: "LB", label: "Linebacker" },
  { code: "CB", label: "Cornerback" }, { code: "S", label: "Safety" }, { code: "K", label: "Kicker" }, { code: "PK", label: "Punter" },
  { code: "LS", label: "Long snapper" }, { code: "ATH", label: "Athlete" },
];
export const FOOTBALL: SportDef = {
  slug: "football", name: "Football", noun: "football", athlete: "player", core: true, positionLabel: "Position",
  positions: FB_POS,
  positionGroups: [
    { code: "OFF", label: "Any offense", members: ["QB", "RB", "WR", "TE", "OL"] },
    { code: "DEF", label: "Any defense", members: ["DL", "EDGE", "LB", "CB", "S"] },
    { code: "DB", label: "Any defensive back", members: ["CB", "S"] },
  ],
  measurables: [
    f("forty", "40-yard dash", "40", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "4.55" }),
    f("shuttle", "5-10-5 shuttle", "Shuttle", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "4.20" }),
    f("vertical", "Vertical jump", "Vert", { unit: "in", placeholder: "34" }), f("broad", "Broad jump", "Broad", { unit: "in", placeholder: "120" }),
    f("bench", "Bench 225 (reps)", "Bench", { placeholder: "18" }), f("wingspan", "Wingspan", "Span", { unit: "in", placeholder: "78" }),
  ],
  stats: [
    { key: "passing", label: "Passing", positions: ["QB", "ATH"], fields: [f("gp", "Games", "GP"), f("cmp", "Completions", "CMP"), f("att", "Attempts", "ATT"), f("yds", "Passing yards", "YDS"), f("td", "Passing TD", "TD"), f("int", "Interceptions", "INT", { lowerBetter: true }), f("rating", "Passer rating", "RTG", { decimals: 1 })] },
    { key: "rushing", label: "Rushing", positions: ["QB", "RB", "WR", "ATH"], fields: [f("att", "Carries", "CAR"), f("yds", "Rushing yards", "YDS"), f("ypc", "Yards per carry", "YPC", { decimals: 1 }), f("td", "Rushing TD", "TD")] },
    { key: "receiving", label: "Receiving", positions: ["RB", "WR", "TE", "ATH"], fields: [f("rec", "Receptions", "REC"), f("yds", "Receiving yards", "YDS"), f("ypr", "Yards per catch", "YPR", { decimals: 1 }), f("td", "Receiving TD", "TD")] },
    { key: "defense", label: "Defense", positions: ["DL", "EDGE", "LB", "CB", "S", "ATH"], fields: [f("gp", "Games", "GP"), f("tkl", "Tackles", "TKL"), f("tfl", "Tackles for loss", "TFL", { decimals: 1 }), f("sacks", "Sacks", "SCK", { decimals: 1 }), f("int", "Interceptions", "INT"), f("pbu", "Pass breakups", "PBU"), f("ff", "Forced fumbles", "FF")] },
    { key: "line", label: "Line play", positions: ["OL"], fields: [f("gp", "Games", "GP"), f("gs", "Starts", "GS"), f("pancakes", "Pancakes", "PNK"), f("sacksAllowed", "Sacks allowed", "SA", { lowerBetter: true }), t("snaps", "Positions played", "POS", "LT, LG")] },
    { key: "kicking", label: "Kicking", positions: ["K", "PK", "LS"], fields: [t("fg", "Field goals (made-att)", "FG", "12-15"), f("long", "Long FG", "LNG"), t("xp", "PAT (made-att)", "PAT", "40-41"), f("puntAvg", "Punt average", "AVG", { decimals: 1 }), f("tb", "Touchbacks", "TB")] },
  ],
  card: [
    { when: ["QB"], fields: ["passing.yds", "passing.td", "passing.int", "passing.rating", "m.forty"] },
    { when: ["RB"], fields: ["rushing.yds", "rushing.ypc", "rushing.td", "receiving.rec", "m.forty"] },
    { when: ["WR", "TE"], fields: ["receiving.rec", "receiving.yds", "receiving.td", "m.forty", "m.vertical"] },
    { when: ["OL"], fields: ["line.gs", "line.pancakes", "m.bench", "m.shuttle", "m.forty"] },
    { when: ["K", "PK", "LS"], fields: ["kicking.fg", "kicking.long", "kicking.puntAvg", "kicking.tb"] },
    { fields: ["defense.tkl", "defense.tfl", "defense.sacks", "defense.int", "m.forty"] },
  ],
  filters: [
    { param: "maxForty", label: "Max 40 time", field: "m.forty", op: "max", placeholder: "4.70" },
    { param: "minVert", label: "Min vertical (in)", field: "m.vertical", op: "min", placeholder: "30" },
    { param: "minTkl", label: "Min tackles", field: "defense.tkl", op: "min", placeholder: "40" },
  ],
  sorts: [{ key: "forty", label: "40 time", field: "m.forty", dir: "asc" }],
};

const hoops = (slug: string, name: string, noun: string): SportDef => ({
  slug, name, noun, athlete: "player", core: true, positionLabel: "Position",
  positions: [
    { code: "PG", label: "Point guard" }, { code: "SG", label: "Shooting guard" }, { code: "G", label: "Combo guard" }, { code: "SF", label: "Small forward" },
    { code: "PF", label: "Power forward" }, { code: "F", label: "Forward" }, { code: "C", label: "Center" },
  ],
  positionGroups: [{ code: "GUARD", label: "Any guard", members: ["PG", "SG", "G"] }, { code: "BIG", label: "Any big", members: ["PF", "C", "F"] }],
  measurables: [
    t("wingspan", "Wingspan", "Span", `6'9"`), f("vertical", "Max vertical", "Vert", { unit: "in", placeholder: "34" }),
    t("reach", "Standing reach", "Reach", `8'8"`), f("laneAgility", "Lane agility", "Lane", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "11.20" }),
  ],
  stats: [{ key: "season", label: "Per game", fields: [
    f("gp", "Games", "GP"), f("gs", "Starts", "GS"), f("mpg", "Minutes", "MIN", { decimals: 1 }), f("ppg", "Points", "PPG", { decimals: 1, placeholder: "17.4" }),
    f("rpg", "Rebounds", "RPG", { decimals: 1 }), f("apg", "Assists", "APG", { decimals: 1 }), f("spg", "Steals", "SPG", { decimals: 1 }), f("bpg", "Blocks", "BPG", { decimals: 1 }),
    f("fgPct", "Field goal %", "FG%", { decimals: 1, placeholder: "48.2" }), f("threePct", "3-point %", "3P%", { decimals: 1, placeholder: "37.5" }), f("ftPct", "Free throw %", "FT%", { decimals: 1 }),
  ] }],
  card: [{ fields: ["season.ppg", "season.rpg", "season.apg", "season.fgPct", "season.threePct"] }],
  filters: [
    { param: "minPpg", label: "Min points / game", field: "season.ppg", op: "min", placeholder: "12" },
    { param: "minRpg", label: "Min rebounds / game", field: "season.rpg", op: "min", placeholder: "6" },
    { param: "minApg", label: "Min assists / game", field: "season.apg", op: "min", placeholder: "4" },
    { param: "min3p", label: "Min 3-point %", field: "season.threePct", op: "min", placeholder: "35" },
  ],
  sorts: [{ key: "ppg", label: "Points per game", field: "season.ppg", dir: "desc" }],
});

const soccer = (slug: string, name: string, noun: string): SportDef => ({
  slug, name, noun, athlete: "player", core: true, positionLabel: "Position",
  positions: [
    { code: "GK", label: "Goalkeeper" }, { code: "CB", label: "Center back" }, { code: "FB", label: "Full back / wing back" }, { code: "DM", label: "Defensive mid" },
    { code: "CM", label: "Central mid" }, { code: "AM", label: "Attacking mid" }, { code: "W", label: "Winger" }, { code: "ST", label: "Striker" },
  ],
  positionGroups: [{ code: "DEFS", label: "Any defender", members: ["CB", "FB"] }, { code: "MID", label: "Any midfielder", members: ["DM", "CM", "AM"] }, { code: "ATT", label: "Any attacker", members: ["W", "ST", "AM"] }],
  measurables: [f("sprint30", "30m sprint", "30m", { unit: "s", lowerBetter: true, decimals: 2, placeholder: "4.10" }), t("beep", "Beep test level", "Beep", "13.4"), t("foot", "Preferred foot", "Foot", "Left")],
  stats: [
    { key: "field", label: "Season", positions: ["CB", "FB", "DM", "CM", "AM", "W", "ST"], fields: [f("gp", "Games", "GP"), f("gs", "Starts", "GS"), f("min", "Minutes", "MIN"), f("g", "Goals", "G"), f("a", "Assists", "A"), f("sh", "Shots", "SH"), f("sog", "Shots on goal", "SOG")] },
    { key: "keeper", label: "Goalkeeping", positions: ["GK"], fields: [f("gp", "Games", "GP"), f("min", "Minutes", "MIN"), f("sv", "Saves", "SV"), f("ga", "Goals against", "GA", { lowerBetter: true }), f("gaa", "Goals against avg", "GAA", { lowerBetter: true, decimals: 2 }), f("svPct", "Save %", "SV%", { decimals: 3 }), f("sho", "Shutouts", "SHO")] },
  ],
  card: [{ when: ["GK"], fields: ["keeper.gaa", "keeper.svPct", "keeper.sho", "keeper.sv"] }, { fields: ["field.g", "field.a", "field.gp", "field.min", "m.sprint30"] }],
  filters: [
    { param: "minGoals", label: "Min goals", field: "field.g", op: "min", placeholder: "8" },
    { param: "minAssists", label: "Min assists", field: "field.a", op: "min", placeholder: "5" },
    { param: "maxGaa", label: "Max GAA (keepers)", field: "keeper.gaa", op: "max", placeholder: "1.20" },
  ],
  sorts: [{ key: "goals", label: "Goals", field: "field.g", dir: "desc" }],
});

export const VOLLEYBALL: SportDef = {
  slug: "volleyball", name: "Volleyball", noun: "volleyball", athlete: "player", core: true, positionLabel: "Position",
  positions: [
    { code: "OH", label: "Outside hitter" }, { code: "OPP", label: "Opposite" }, { code: "MB", label: "Middle blocker" }, { code: "S", label: "Setter" },
    { code: "L", label: "Libero" }, { code: "DS", label: "Defensive specialist" },
  ],
  measurables: [t("reach", "Standing reach", "Reach", `7'10"`), t("approach", "Approach touch", "Appr", `10'1"`), t("block", "Block touch", "Block", `9'6"`), f("vertical", "Vertical", "Vert", { unit: "in", placeholder: "26" })],
  stats: [{ key: "season", label: "Season", fields: [
    f("sp", "Sets played", "SP"), f("k", "Kills", "K"), f("kps", "Kills per set", "K/S", { decimals: 2, placeholder: "3.45" }), f("hitPct", "Hitting %", "PCT", { decimals: 3, placeholder: ".285" }),
    f("ast", "Assists", "AST"), f("aps", "Assists per set", "A/S", { decimals: 2 }), f("dig", "Digs", "DIG"), f("dps", "Digs per set", "D/S", { decimals: 2 }),
    f("blk", "Total blocks", "BLK"), f("ace", "Aces", "ACE"),
  ] }],
  card: [
    { when: ["S"], fields: ["season.aps", "season.ast", "season.ace", "season.dps"] },
    { when: ["L", "DS"], fields: ["season.dps", "season.dig", "season.ace", "season.sp"] },
    { fields: ["season.kps", "season.hitPct", "season.blk", "season.ace", "m.approach"] },
  ],
  filters: [
    { param: "minKps", label: "Min kills / set", field: "season.kps", op: "min", placeholder: "2.5" },
    { param: "minHit", label: "Min hitting %", field: "season.hitPct", op: "min", placeholder: ".250" },
    { param: "minDps", label: "Min digs / set", field: "season.dps", op: "min", placeholder: "3" },
    { param: "minAps", label: "Min assists / set", field: "season.aps", op: "min", placeholder: "8" },
  ],
};

const tm = (key: string, label: string, short: string, placeholder: string) => f(key, label, short, { lowerBetter: true, text: true, placeholder });
const mark = (key: string, label: string, short: string, placeholder: string) => f(key, label, short, { text: true, placeholder });
export const TRACK: SportDef = {
  slug: "track-and-field", name: "Track & Field", noun: "track & field", athlete: "athlete", core: true, positionLabel: "Event group",
  positions: [
    { code: "SPR", label: "Sprints" }, { code: "HUR", label: "Hurdles" }, { code: "MID", label: "Middle distance" }, { code: "DIST", label: "Distance" },
    { code: "JMP", label: "Jumps" }, { code: "THR", label: "Throws" }, { code: "MULTI", label: "Multi-events" },
  ],
  measurables: [],
  stats: [
    { key: "track", label: "Track PRs", positions: ["SPR", "HUR", "MID", "DIST", "MULTI"], fields: [
      tm("m60", "60m", "60m", "6.92"), tm("m100", "100m", "100m", "10.65"), tm("m200", "200m", "200m", "21.70"), tm("m400", "400m", "400m", "48.10"),
      tm("m800", "800m", "800m", "1:52.40"), tm("m1500", "1500m", "1500m", "3:52.00"), tm("mile", "Mile", "Mile", "4:12.00"), tm("m5000", "5000m", "5K", "14:45.00"),
      tm("m10000", "10,000m", "10K", "31:10.00"), tm("steeple", "Steeplechase", "Steeple", "9:20.00"), tm("hurdlesShort", "100m / 110m hurdles", "Hurdles", "14.20"), tm("h400", "400m hurdles", "400H", "53.80"),
    ] },
    { key: "field", label: "Field PRs", positions: ["JMP", "THR", "MULTI"], fields: [
      mark("hj", "High jump", "HJ", `6'8"`), mark("pv", "Pole vault", "PV", `15'6"`), mark("lj", "Long jump", "LJ", `23'4"`), mark("tj", "Triple jump", "TJ", `48'2"`),
      mark("sp", "Shot put", "SP", "52'6\""), mark("discus", "Discus", "DT", "160'2\""), mark("hammer", "Hammer", "HT", "180'"), mark("jav", "Javelin", "JT", "190'"),
      mark("multi", "Heptathlon / Decathlon points", "Pts", "6200"),
    ] },
    { key: "honors", label: "Championships", fields: [t("njcaa", "Best NJCAA / state finish", "Nationals", "4th, 400m"), t("conf", "Conference / region finish", "Region", "1st, 200m")] },
  ],
  card: [{ firstFilled: true, fields: ["track.m100", "track.m200", "track.m400", "track.m800", "track.m1500", "track.mile", "track.m5000", "track.hurdlesShort", "track.h400", "field.hj", "field.pv", "field.lj", "field.tj", "field.sp", "field.discus", "field.hammer", "field.jav", "field.multi", "honors.njcaa"] }],
  filters: [
    { param: "max100", label: "Max 100m (s)", field: "track.m100", op: "max", placeholder: "10.80" },
    { param: "max400", label: "Max 400m (s)", field: "track.m400", op: "max", placeholder: "49.00" },
    { param: "max800", label: "Max 800m", field: "track.m800", op: "max", placeholder: "1:55" },
    { param: "max5k", label: "Max 5000m", field: "track.m5000", op: "max", placeholder: "15:30" },
  ],
};

export const WRESTLING: SportDef = {
  slug: "wrestling", name: "Wrestling", noun: "wrestling", athlete: "wrestler", core: true, positionLabel: "Weight class",
  positions: ["125", "133", "141", "149", "157", "165", "174", "184", "197", "285"].map((w) => ({ code: w, label: `${w} lb` })),
  positionGroups: [{ code: "LIGHT", label: "125-149", members: ["125", "133", "141", "149"] }, { code: "MIDW", label: "157-174", members: ["157", "165", "174"] }, { code: "UPPER", label: "184-285", members: ["184", "197", "285"] }],
  measurables: [],
  stats: [{ key: "season", label: "Season", fields: [
    f("w", "Wins", "W"), f("l", "Losses", "L", { lowerBetter: true }), f("fall", "Pins", "FALL"), f("tf", "Tech falls", "TF"), f("md", "Major decisions", "MD"),
    t("nationals", "NJCAA / state finish", "Nationals", "3rd"), t("region", "Region / district finish", "Region", "Champion"), t("hs", "High school best finish", "HS", "State 2nd"),
  ] }],
  card: [{ fields: ["season.w", "season.l", "season.fall", "season.nationals"] }],
  filters: [{ param: "minWins", label: "Min wins", field: "season.w", op: "min", placeholder: "20" }],
  sorts: [{ key: "wins", label: "Wins", field: "season.w", dir: "desc" }],
};

const generic = (slug: string, name: string, noun: string, core = false): SportDef => ({
  slug, name, noun, athlete: "athlete", core, positionLabel: "Position / event",
  positions: [{ code: "ATH", label: "Athlete" }],
  measurables: [],
  stats: [{ key: "results", label: "Results", fields: [
    t("event", "Event / specialty", "Event", "e.g. 200 free, singles, attack"), t("best", "Best mark / score / avg", "Best", "e.g. 74.2 stroke avg"),
    t("record", "Season record", "Record", "e.g. 18-4"), t("ranking", "Ranking / finish", "Finish", "e.g. NJCAA 6th"), t("honors", "Honors", "Honors", "e.g. All-Region"),
  ] }],
  card: [{ fields: ["results.best", "results.record", "results.ranking", "results.event"] }],
  filters: [],
});

export const SPORT_LIST: SportDef[] = [
  BASEBALL, SOFTBALL, FOOTBALL,
  hoops("mens-basketball", "Men's Basketball", "men's basketball"), hoops("womens-basketball", "Women's Basketball", "women's basketball"),
  soccer("mens-soccer", "Men's Soccer", "men's soccer"), soccer("womens-soccer", "Women's Soccer", "women's soccer"),
  VOLLEYBALL, TRACK, WRESTLING,
  generic("cross-country", "Cross Country", "cross country"), generic("golf", "Golf", "golf"), generic("tennis", "Tennis", "tennis"),
  generic("lacrosse", "Lacrosse", "lacrosse"), generic("swimming-and-diving", "Swimming & Diving", "swimming & diving"),
  generic("beach-volleyball", "Beach Volleyball", "beach volleyball"), generic("bowling", "Bowling", "bowling"),
  generic("other", "Other sports", "other sports"),
];
export const SPORTS: Record<string, SportDef> = Object.fromEntries(SPORT_LIST.map((s) => [s.slug, s]));
export const CORE_SPORTS = SPORT_LIST.filter((s) => s.core);
export const GENERIC = SPORTS.other;
export const isSport = (slug?: string | null): slug is string => !!slug && !!SPORTS[slug];
/** The sport's definition; unknown slugs fall back to the generic profile. */
export const sportOf = (slug?: string | null) => (slug && SPORTS[slug]) || GENERIC;
export const sportName = (slug?: string | null) => (slug && SPORTS[slug]?.name) || "Other sports";

/** Position codes a filter value stands for (a single position or a group like "P" = any pitcher). */
export function positionMembers(sport: SportDef, code: string) {
  const g = sport.positionGroups?.find((x) => x.code === code);
  return g ? g.members : [code];
}
export const positionLabel = (sport: SportDef, code: string) => sport.positions.find((p) => p.code === code)?.label || code;

/** Stat groups that apply to a player's positions (two-way players see both). */
export function groupsFor(sport: SportDef, positions: string[]) {
  return sport.stats.filter((g) => !g.positions || g.positions.some((c) => positions.includes(c)));
}

export const isPitcher = (pos: string) => pos === "RHP" || pos === "LHP";

export type StatBlock = Record<string, Record<string, string> | undefined>;

export function fmtStat(v: unknown, fd?: FieldDef) {
  if (v === null || v === undefined || v === "") return "—";
  const s = String(v).trim();
  if (!fd?.decimals || fd.text) return s;
  const n = Number(s);
  if (Number.isNaN(n)) return s;
  const out = n.toFixed(fd.decimals);
  return fd.decimals === 3 && n < 1 ? out.replace(/^0/, "") : out;
}

export const num = (v: unknown) => {
  const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : null;
};

/** Numeric value of a mark: "1:52.4" -> 112.4 s, ".345" -> 0.345, "6'8\"" or "6-8" -> 80 in. */
export function markValue(v: unknown): number | null {
  const s = String(v ?? "").trim();
  if (!s) return null;
  const time = s.match(/^(\d+):(\d{1,2}(?:\.\d+)?)$/);
  if (time) return Number(time[1]) * 60 + Number(time[2]);
  const ft = s.match(/^(\d+)\s*(?:'|ft|-)\s*(\d+(?:\.\d+)?)?\s*(?:"|in)?$/);
  if (ft && /['\-]|ft/.test(s)) return Number(ft[1]) * 12 + Number(ft[2] || 0);
  return num(s);
}

/** Read "m.key", "group.key" or "ops" from a player's measurables/stats. */
export function readField(p: { measurables: unknown; stats: unknown }, path: string): string | undefined {
  const m = (p.measurables || {}) as Record<string, string>;
  const st = (p.stats || {}) as StatBlock;
  if (path === "ops") {
    const o = num(st.hitting?.obp), s = num(st.hitting?.slg);
    if (o === null || s === null) return undefined;
    const norm = (x: number) => (x > 1.5 ? x / 1000 : x);
    return (norm(o) + norm(s)).toFixed(3).replace(/^0/, "");
  }
  const [g, k] = path.split(".");
  return g === "m" ? m[k] : st[g]?.[k];
}

export function fieldDef(sport: SportDef, path: string): FieldDef | undefined {
  if (path === "ops") return { key: "ops", label: "OPS", short: "OPS", decimals: 3 };
  const [g, k] = path.split(".");
  if (g === "m") return sport.measurables.find((x) => x.key === k);
  return sport.stats.find((x) => x.key === g)?.fields.find((x) => x.key === k);
}

/** Comparable number for filters/sorts (AVG typed as 345 means .345). */
export function compValue(p: { measurables: unknown; stats: unknown }, sport: SportDef, path: string) {
  const v = markValue(readField(p, path));
  if (v === null) return null;
  const fd = fieldDef(sport, path);
  return fd?.decimals === 3 && v >= 1 && v <= 1000 ? v / 1000 : v;
}

export const LEVELS = ["NJCAA D1", "NJCAA D2", "NJCAA D3", "NJCAA", "CCCAA", "NWAC"] as const;
export const LEVEL_NAMES: Record<string, string> = { "NJCAA D1": "NJCAA Division I", "NJCAA D2": "NJCAA Division II", "NJCAA D3": "NJCAA Division III", NJCAA: "NJCAA (single division)", CCCAA: "California Community College (CCCAA)", NWAC: "Northwest Athletic Conference (NWAC)" };
export const COACH_LEVELS = ["NCAA D1", "NCAA D2", "NCAA D3", "NAIA", "NJCAA", "Other"] as const;
export const CLASS_YEARS = ["Freshman", "Sophomore", "Redshirt Freshman", "Redshirt Sophomore", "Third year"] as const;
