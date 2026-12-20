import { ImageResponse } from "next/og";
import { prisma } from "@/lib/db";
import { ogFonts, C, LogoLightOG } from "../../_og/fonts";
import { SPORT_LIST, sportOf } from "@/lib/sports";

export const runtime = "nodejs";
export const revalidate = 86400;
export const alt = "JUCO program on JUCO Portal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const order = Object.fromEntries(SPORT_LIST.map((s, i) => [s.slug, i]));
  let rows = await prisma.program.findMany({ where: { schoolSlug: slug } });
  if (!rows.length) rows = await prisma.program.findMany({ where: { slug } });
  rows.sort((a, b) => (order[a.sport] ?? 99) - (order[b.sport] ?? 99));
  const p = rows[0];
  const sports = rows.map((r) => sportOf(r.sport).name);
  const coach = rows.find((r) => r.headCoachName);
  const fonts = await ogFonts();
  const school = p?.school || "JUCO Program";
  const fs = school.length > 34 ? 70 : school.length > 22 ? 84 : 100;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.field, color: C.paper, padding: "56px 64px", fontFamily: "Inter" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "Plex", fontSize: 20, letterSpacing: 4, opacity: 0.7 }}>{[p?.association, p?.city, p?.state].filter(Boolean).join(" · ").toUpperCase()}</span>
          <LogoLightOG height={70} />
        </div>
        <span style={{ marginTop: 40, fontFamily: "Fraunces", fontSize: fs, lineHeight: 1, letterSpacing: -2 }}>{school}</span>
        <span style={{ fontFamily: "Fraunces", fontStyle: "italic", fontSize: 44, opacity: 0.75, marginTop: 8 }}>{sports.length > 3 ? `${sports.slice(0, 3).join(", ")} & more` : sports.join(" · ") || "Athletics"}</span>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderTop: "2px solid rgba(201,151,31,.6)", paddingTop: 24 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "Plex", fontSize: 18, letterSpacing: 3, opacity: 0.6 }}>{coach ? `HEAD ${sportOf(coach.sport).name.toUpperCase()} COACH` : "HEAD COACHES"}</span>
            <span style={{ fontFamily: "Fraunces", fontSize: 48 }}>{coach?.headCoachName || "See program page"}</span>
          </div>
          <span style={{ display: "flex", background: C.gold, color: C.field, borderRadius: 999, padding: "14px 26px", fontSize: 24 }}>Direct line on JUCO Portal</span>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
