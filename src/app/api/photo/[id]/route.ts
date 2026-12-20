import { prisma } from "@/lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.player.findUnique({ where: { id }, select: { photo: true, photoType: true, published: true } });
  if (!p?.photo || !p.photoType) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(p.photo), { headers: {
    "content-type": p.photoType, "cache-control": "public, max-age=86400, s-maxage=31536000, immutable",
  } });
}
