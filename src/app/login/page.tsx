import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: true }, alternates: { canonical: "/login" } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const n = (await searchParams).next;
  return (
    <div className="bg-paper-2"><div className="wrap grid min-h-[70vh] place-items-center py-16">
      <div className="w-full max-w-md rounded-xl border border-line bg-white p-6 shadow-sm sm:p-8">
        <p className="eyebrow">Welcome back</p>
        <h1 className="h-display mt-3 text-5xl">Sign in</h1>
        <div className="mt-8"><LoginForm next={n && n.startsWith("/") ? n : undefined} /></div>
        <p className="mt-6 text-center text-[13px] text-ink-3">Forgot your password? Email the portal team from the address on your account and we&rsquo;ll reset it.</p>
      </div>
    </div></div>
  );
}
