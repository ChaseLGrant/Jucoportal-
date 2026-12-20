import { ImageResponse } from "next/og";
import { ogFonts, C, MarkOG } from "./_og/fonts";
import { siteCounts } from "@/lib/data";

export const runtime = "nodejs";
export const revalidate = 86400;
export const alt = "The JUCO Portal: the transfer portal for junior college athletes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  const c = await siteCounts().catch(() => ({ programs: 516, schools: 516, withContacts: 0, players: 0, coaches: 0 }));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: C.paper, padding: "56px 64px", fontFamily: "Inter", color: C.ink }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `2px solid ${C.ink}`, paddingBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <MarkOG size={52} />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontFamily: "Plex", fontSize: 14, letterSpacing: 5, color: C.ink3 }}>THE</span>
              <span style={{ fontFamily: "Fraunces", fontSize: 34, lineHeight: 1 }}>JUCO <span style={{ fontStyle: "italic", marginLeft: 8 }}>Portal</span></span>
            </div>
          </div>
          <span style={{ fontFamily: "Plex", fontSize: 18, letterSpacing: 3, color: C.ink3 }}>EVERY SPORT · FREE FOR COACHES</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 44, fontFamily: "Fraunces", fontSize: 92, lineHeight: 0.98, letterSpacing: -3 }}>
          <span>Find your next <span style={{ fontStyle: "italic", color: C.field, marginLeft: 22, marginRight: 22 }}>JUCO</span> athlete.</span>
          <span>Call the coach today.</span>
        </div>
        <div style={{ display: "flex", marginTop: "auto", gap: 0, borderTop: `1px solid ${C.line}`, paddingTop: 24 }}>
          {[[c.schools, "junior colleges"], [c.withContacts, "coach direct lines"], c.players >= 25 ? [c.players, "athletes listed"] : ["10+", "sports"]].map(([n, l], i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", width: 300 }}>
              <span style={{ fontFamily: "Plex", fontSize: 52, color: i === 1 ? C.clay : C.ink }}>{String(n)}</span>
              <span style={{ fontSize: 22, color: C.ink3 }}>{l as string}</span>
            </div>
          ))}
          <div style={{ display: "flex", marginLeft: "auto", alignSelf: "flex-end", background: C.ink, color: C.paper, borderRadius: 999, padding: "14px 26px", fontSize: 24 }}>jucoportal</div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() }
  );
}
