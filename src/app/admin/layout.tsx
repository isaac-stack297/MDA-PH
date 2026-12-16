import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

// Everything under /admin depends on who is signed in, so it is always rendered per request, never ahead of time.
async function Dynamic({ children }: { children: ReactNode }) {
  await connection();
  return <>{children}</>;
}

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-screen bg-sand/40">
      <Suspense fallback={<p className="p-6">Loading…</p>}><Dynamic>{children}</Dynamic></Suspense>
    </div>
  );
}
