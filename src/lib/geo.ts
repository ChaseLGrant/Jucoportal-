export const STATES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
  BC: "British Columbia",
};

export const REGIONS: Record<string, string[]> = {
  West: ["CA", "OR", "WA", "NV", "ID", "UT", "CO", "MT", "WY", "AK", "HI", "BC"],
  Southwest: ["AZ", "NM", "TX", "OK"],
  Midwest: ["ND", "SD", "NE", "KS", "MN", "IA", "MO", "WI", "IL", "IN", "MI", "OH"],
  Southeast: ["AR", "LA", "MS", "AL", "TN", "KY", "GA", "FL", "SC", "NC"],
  Northeast: ["ME", "NH", "VT", "MA", "RI", "CT", "NY", "NJ", "PA", "DE", "MD", "VA", "WV", "DC"],
};
export const regionOf = (st?: string | null) =>
  (st && Object.entries(REGIONS).find(([, v]) => v.includes(st))?.[0]) || null;

export const stateSlug = (code: string) => STATES[code]?.toLowerCase().replace(/[^a-z]+/g, "-") || code.toLowerCase();
export const stateFromSlug = (slug: string) =>
  Object.keys(STATES).find((c) => stateSlug(c) === slug || c.toLowerCase() === slug) || null;

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const levelSlug = (l: string) => slugify(l);
