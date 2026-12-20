import { prisma } from "@/lib/db";
import { json, bad, str, optStr, limited, ipOf } from "@/lib/http";
export async function POST(req: Request) {
  if (limited("corr:" + ipOf(req), 5, 600_000)) return bad("Too many reports. Try again later.", 429);
  const b = await req.json().catch(() => ({}));
  const message = str(b.message, 1500);
  if (message.length < 5) return bad("Tell us what changed.");
  const contact = optStr(b.contact, 200);
  await prisma.correction.create({ data: { programId: optStr(b.programId, 40), playerId: optStr(b.playerId, 40), message, contact, isTest: /^\[?test/i.test(message) } });
  return json({ ok: true });
}
