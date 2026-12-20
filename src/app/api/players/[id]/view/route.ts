import { prisma } from "@/lib/db";
import { json, limited, ipOf } from "@/lib/http";
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (limited("view:" + ipOf(req) + id, 3, 3600_000)) return json({ ok: true });
  await prisma.player.updateMany({ where: { id, published: true }, data: { views: { increment: 1 } } }).catch(() => {});
  return json({ ok: true });
}
