import { ImageResponse } from "next/og";
import { prisma } from "@/lib/db";
import { ogFonts, C, MarkOG } from "../../_og/fonts";

export const runtime = "nodejs";
export const revalidate = 86400;
export const alt = "JUCO program on The JUCO Portal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const p = await prisma.program.findUnique({ where: { slug: (await params).slug } });
  const fonts = await ogFonts();
  const school = p?.school || "JUCO Program";
  const fs = school.length > 34 ? 70 : school.length > 22 ? 84 : 100;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.field, color: C.paper, padding: "56px 64px", fontFamily: "Inter" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: "Plex", fontSize: 20, letterSpacing: 4, opacity: 0.7 }}>{[p?.division, p?.conference && !p.conference.startsWith(p.division) ? p.conference : null, p?.state].filter(Boolean).join(" · ").toUpperCase()}</span>
          <MarkOG size={48} />
        </div>
        <span style={{ marginTop: 40, fontFamily: "Fraunces", fontSize: fs, lineHeight: 1, letterSpacing: -2 }}>{school}</span>
        <span style={{ fontFamily: "Fraunces", fontStyle: "italic", fontSize: 44, opacity: 0.75, marginTop: 8 }}>Baseball</span>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", borderTop: "1px solid rgba(243,239,230,.3)", paddingTop: 24 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: "Plex", fontSize: 18, letterSpacing: 3, opacity: 0.6 }}>HEAD COACH</span>
            <span style={{ fontFamily: "Fraunces", fontSize: 48 }}>{p?.headCoachName || "See program page"}</span>
          </div>
          <span style={{ display: "flex", background: C.paper, color: C.ink, borderRadius: 999, padding: "14px 26px", fontSize: 24 }}>Direct line on The JUCO Portal</span>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
