"use client";
export function LogoutButton({ className = "text-sm text-ink-3 underline" }: { className?: string }) {
  return <button className={className} onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/"; }}>Sign out</button>;
}
