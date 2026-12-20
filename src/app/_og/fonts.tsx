import { readFile } from "node:fs/promises";
import { join } from "node:path";

const dir = join(process.cwd(), "src/app/_og");
let cache: Promise<{ name: string; data: Buffer; weight: 400 | 500; style: "normal" | "italic" }[]> | null = null;
export function ogFonts() {
  cache ??= Promise.all([
    readFile(join(dir, "Fraunces.ttf")).then((data) => ({ name: "Fraunces", data, weight: 400 as const, style: "normal" as const })),
    readFile(join(dir, "Fraunces-Italic.ttf")).then((data) => ({ name: "Fraunces", data, weight: 400 as const, style: "italic" as const })),
    readFile(join(dir, "PlexMono.ttf")).then((data) => ({ name: "Plex", data, weight: 500 as const, style: "normal" as const })),
    readFile(join(dir, "InterTight.ttf")).then((data) => ({ name: "Inter", data, weight: 500 as const, style: "normal" as const })),
  ]);
  return cache;
}
export const C = { paper: "#F3EFE6", paper2: "#EAE4D6", ink: "#15140F", ink3: "#6B6658", field: "#123B2C", clay: "#B4461C", line: "#D6CDB9" };

export function MarkOG({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect x="1" y="1" width="30" height="30" rx="7" fill="#123B2C" />
      <path d="M16 7.5 24.5 16 16 24.5 7.5 16Z" fill="none" stroke="#F3EFE6" strokeWidth="1.8" />
      <rect x="14.4" y="22.9" width="3.2" height="3.2" transform="rotate(45 16 24.5)" fill="#B4461C" />
      <circle cx="16" cy="16" r="1.6" fill="#F3EFE6" />
    </svg>
  );
}
