import { NextResponse } from "next/server";

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  NextResponse.json(data, { status, headers: { "cache-control": "no-store", ...headers } });
export const bad = (error: string, status = 400) => json({ error }, status);

const hits = new Map<string, number[]>();
/** Best-effort per-instance limiter (serverless instances each keep their own window). */
export function limited(key: string, max = 10, windowMs = 60_000) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  return arr.length > max;
}
export const ipOf = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";

export const str = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const optStr = (v: unknown, max = 200) => { const s = str(v, max); return s || null; };
export const optInt = (v: unknown, min = 0, max = 10000) => { const n = parseInt(String(v ?? ""), 10); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
export const optFloat = (v: unknown, min = 0, max = 10000) => { const n = parseFloat(String(v ?? "")); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
