import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { json, bad } from "@/lib/http";

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return bad("Not signed in.", 401);
  const pid = new URL(req.url).searchParams.get("playerId");
  const p = s.role === "ADMIN" && pid ? await prisma.player.findUnique({ where: { id: pid } }) : await prisma.player.findUnique({ where: { userId: s.uid } });
  if (!p) return bad("No player profile.", 404);
  const { dataUrl } = await req.json().catch(() => ({}));
  if (dataUrl === null) {
    await prisma.player.update({ where: { id: p.id }, data: { photo: null, photoType: null, photoUpdatedAt: new Date() } });
  } else {
    const m = typeof dataUrl === "string" && dataUrl.match(/^data:(image\/(?:jpeg|webp|png));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return bad("Upload a JPG, PNG or WebP image.");
    const buf = Buffer.from(m[2], "base64");
    if (buf.length > 600_000) return bad("That photo is too large. Try a smaller one.");
    await prisma.player.update({ where: { id: p.id }, data: { photo: buf, photoType: m[1], photoUpdatedAt: new Date() } });
  }
  revalidatePath(`/players/${p.slug}`); revalidatePath("/");
  return json({ ok: true });
}
