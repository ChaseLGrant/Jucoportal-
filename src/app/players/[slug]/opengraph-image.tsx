import { ImageResponse } from "next/og";
import { prisma } from "@/lib/db";
import { ogFonts, C, MarkOG } from "../../_og/fonts";
import { keyLine, publicPlayerSelect, schoolOf, heightStr } from "@/lib/data";
import { sportOf, positionLabel } from "@/lib/sports";

export const runtime = "nodejs";
export const revalidate = 3600;
export const alt = "JUCO Portal player card";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await prisma.player.findFirst({ where: { slug, published: true }, select: { ...publicPlayerSelect, photo: true } });
  const fonts = await ogFonts();
  if (!p) return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%", background: C.paper }} />, { ...size, fonts });
  const photo = p.photo && p.photoType ? `data:${p.photoType};base64,${Buffer.from(p.photo).toString("base64")}` : null;
  const line = keyLine(p);
  const sport = sportOf(p.sport);
  const pos = positionLabel(sport, p.primaryPosition);
  const meta = [p.program?.division, p.program?.state, heightStr(p.heightIn), p.weightLb ? `${p.weightLb} LB` : null, sport.handed && p.bats && p.throws ? `${p.bats}/${p.throws}` : null].filter(Boolean).join("  ·  ");
  const longest = Math.max(p.firstName.length, p.lastName.length);
  const nameSize = longest > 12 ? 84 : longest > 9 ? 100 : 116;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.paper, fontFamily: "Barlow", color: C.ink }}>
        <div style={{ width: 430, height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: C.field, position: "relative" }}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} width={430} height={630} style={{ objectFit: "cover", width: 430, height: 630 }} alt="" />
          ) : (
            <span style={{ fontFamily: "Display", fontWeight: 800, fontStyle: "italic", fontSize: 240, color: C.paper, letterSpacing: -4 }}>{p.firstName[0]}{p.lastName[0]}</span>
          )}
          <div style={{ position: "absolute", left: 28, top: 28, display: "flex", background: C.gold, color: C.field, fontFamily: "Display", fontWeight: 700, fontSize: 34, letterSpacing: 1, padding: "4px 16px", borderRadius: 8 }}>{p.primaryPosition}</div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "44px 52px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: "Display", fontWeight: 600, fontSize: 24, letterSpacing: 1.5, color: p.status === "COMMITTED" ? C.clay : C.field }}>
              {sport.name.toUpperCase()} · {p.status === "COMMITTED" ? "COMMITTED" : `AVAILABLE${p.transferTerm || p.gradYear ? ` · ${String(p.transferTerm || p.gradYear).toUpperCase()}` : ""}`}
            </span>
            <MarkOG size={40} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22, fontFamily: "Display", fontWeight: 800, fontSize: nameSize, lineHeight: 0.9, letterSpacing: -1, textTransform: "uppercase" }}>
            <span>{p.firstName}</span><span style={{ fontStyle: "italic", color: C.field }}>{p.lastName}</span>
          </div>
          <span style={{ marginTop: 18, fontSize: 30, fontWeight: 500 }}>{pos} · {schoolOf(p)}</span>
          <span style={{ marginTop: 6, fontFamily: "Display", fontWeight: 600, fontSize: 22, letterSpacing: 1.3, color: C.ink3 }}>{meta.toUpperCase()}</span>
          <div style={{ display: "flex", marginTop: "auto", border: `1.5px solid ${C.ink}`, borderRadius: 14 }}>
            {(line.length ? line : [{ label: "LISTED ON", value: "JUCO PORTAL" }]).map((s, i) => (
              <div key={s.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", padding: "14px 6px", borderLeft: i ? `1px solid ${C.line}` : "none" }}>
                <span style={{ fontFamily: "Display", fontWeight: 600, fontSize: 20, color: C.ink3, letterSpacing: 1.2 }}>{s.label}</span>
                <span style={{ fontFamily: "Display", fontWeight: 700, fontSize: s.value.length > 6 ? 34 : 44, lineHeight: 1, marginTop: 4 }}>{s.value}</span>
              </div>
            ))}
          </div>
          <span style={{ marginTop: 16, fontSize: 20, color: C.ink3 }}>Stats, video &amp; the coach&rsquo;s direct line on JUCO Portal</span>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
