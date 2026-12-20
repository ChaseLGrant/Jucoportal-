import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { json, bad, str, optStr } from "@/lib/http";
import { ensureProgram, schoolHref } from "@/lib/data";
import { isSport } from "@/lib/sports";
import { slugify } from "@/lib/geo";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const s = await getSession();
  if (s?.role !== "ADMIN") return bad("Admins only.", 403);
  const b = await req.json().catch(() => ({}));
  const id = str(b.id, 40);
  switch (b.action) {
    case "player.publish": {
      const p = await prisma.player.update({ where: { id }, data: { published: !!b.value } });
      revalidatePath(`/players/${p.slug}`); revalidatePath("/"); revalidatePath(`/${p.sport}`); revalidatePath("/sitemap.xml"); return json({ ok: true });
    }
    case "player.feature": {
      const p = await prisma.player.update({ where: { id }, data: { featured: !!b.value } });
      revalidatePath(`/players/${p.slug}`); revalidatePath("/"); return json({ ok: true });
    }
    case "player.delete": {
      const p = await prisma.player.findUnique({ where: { id } });
      if (!p) return bad("Not found", 404);
      if (p.userId) await prisma.user.delete({ where: { id: p.userId } }); else await prisma.player.delete({ where: { id } });
      revalidatePath("/"); revalidatePath(`/players/${p.slug}`); revalidatePath(`/${p.sport}`); revalidatePath("/sitemap.xml"); return json({ ok: true });
    }
    case "coach.verify": {
      await prisma.coachProfile.update({ where: { id }, data: { verified: !!b.value } }); return json({ ok: true });
    }
    case "user.delete": {
      if (id === s.uid) return bad("You can't delete your own account here.");
      await prisma.user.delete({ where: { id } }); return json({ ok: true });
    }
    case "program.update":
    case "program.addSport": {
      // addSport: `id` is any program row at the school; creates (or reuses) that school's row for `sport`.
      let pid = id;
      if (b.action === "program.addSport") {
        if (!isSport(b.sport)) return bad("Pick a sport.");
        const row = await ensureProgram(id, b.sport);
        if (!row) return bad("School not found", 404);
        pid = row.id;
      }
      const f = b.fields || {};
      const data: Record<string, unknown> = {};
      for (const k of ["headCoachName", "headCoachTitle", "headCoachEmail", "headCoachPhone", "athleticsPhone", "coachSourceUrl", "athleticsUrl"]) if (k in f) data[k] = optStr(f[k], 300);
      if ("division" in f && optStr(f.division, 40)) data.division = optStr(f.division, 40);
      if ("conference" in f) { data.conference = optStr(f.conference, 120); data.conferenceSlug = data.conference ? slugify(String(data.conference)) : null; }
      if (["headCoachName", "headCoachEmail", "headCoachPhone"].some((k) => k in f)) { data.coachCheckedAt = new Date(); data.sourceNote = "Coach: official athletics staff page (entered by admin)."; }
      const p = await prisma.program.update({ where: { id: pid }, data });
      revalidatePath(schoolHref(p)); revalidatePath("/programs"); revalidatePath(`/${p.sport}`); revalidatePath("/sitemap.xml");
      return json({ ok: true, id: p.id });
    }
    case "program.delete": {
      const p = await prisma.program.findUnique({ where: { id }, include: { _count: { select: { players: true } } } });
      if (!p) return bad("Not found", 404);
      if (p._count.players) return bad("Athletes are linked to this program. Move them first.");
      await prisma.program.delete({ where: { id } });
      revalidatePath(schoolHref(p)); revalidatePath("/programs"); revalidatePath("/sitemap.xml"); return json({ ok: true });
    }
    case "correction.resolve": {
      await prisma.correction.update({ where: { id }, data: { resolved: true } }); return json({ ok: true });
    }
    default: return bad("Unknown action");
  }
}
