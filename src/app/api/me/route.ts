import { getSession } from "@/lib/auth";
import { json } from "@/lib/http";
export const dynamic = "force-dynamic";
export async function GET() {
  const s = await getSession();
  return json({ user: s ? { name: s.name, role: s.role } : null });
}
