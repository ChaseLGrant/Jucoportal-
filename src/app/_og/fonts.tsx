import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(process.cwd(), "src/app/_og");
type W = 400 | 500 | 600 | 700 | 800;
let cache: Promise<{ name: string; data: Buffer; weight: W; style: "normal" | "italic" }[]> | null = null;
/** OG fonts (OFL, from google/fonts): "Display" = Barlow Condensed 600/700/800 + 800 italic, "Barlow" = body 400/500. */
export function ogFonts() {
  const f = (file: string, name: string, weight: W, style: "normal" | "italic" = "normal") =>
    readFile(join(dir, file)).then((data) => ({ name, data, weight, style }));
  cache ??= Promise.all([
    f("BarlowCondensed-SemiBold.ttf", "Display", 600),
    f("BarlowCondensed-Bold.ttf", "Display", 700),
    f("BarlowCondensed-ExtraBold.ttf", "Display", 800),
    f("BarlowCondensed-ExtraBoldItalic.ttf", "Display", 800, "italic"),
    f("Barlow-Regular.ttf", "Barlow", 400),
    f("Barlow-Medium.ttf", "Barlow", 500),
  ]);
  return cache;
}
// JUCO Portal brand: navy + gold from the official logo.
export const C = { paper: "#F6F5F1", paper2: "#ECEAE3", ink: "#0E1626", ink3: "#5E6779", field: "#0B1A33", clay: "#86620F", gold: "#C9971F", goldLight: "#F5D36B", line: "#D9D5CA" };

const MARK = "data:image/png;base64," + readFileSync(join(dir, "mark.png")).toString("base64");
const LOGO_LIGHT = "data:image/png;base64," + readFileSync(join(dir, "logo-light.png")).toString("base64");

/** The JUCO Portal "J" app mark (navy tile, gold J). */
export function MarkOG({ size = 44 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={MARK} width={size} height={size} alt="" />;
}
/** The full logo with white lettering, for navy backgrounds. 480x250 source. */
export function LogoLightOG({ height = 80 }: { height?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={LOGO_LIGHT} width={Math.round((480 / 250) * height)} height={height} alt="" />;
}
