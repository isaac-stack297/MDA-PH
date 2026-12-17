import type { ReactNode } from "react";

export const input = "w-full rounded-xl border border-forest/20 bg-white px-3.5 py-2.5 text-base text-ink focus:border-forest disabled:bg-sand";
export const btn = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition disabled:opacity-50";
export const btnPrimary = `${btn} bg-forest text-white hover:bg-forest-deep`;
export const btnGhost = `${btn} border border-forest/25 bg-white text-forest hover:bg-sand`;
export const btnDanger = `${btn} border border-red-700 bg-white text-red-800 hover:bg-red-50`;

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/70">{hint}</span>}
    </label>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    draft: "bg-sand text-ink", pending: "bg-marigold/40 text-ink", published: "bg-leaf/20 text-forest-deep",
  };
  const label: Record<string, string> = { draft: "Draft", pending: "Waiting for approval", published: "Published" };
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status] ?? map.draft}`}>{label[status] ?? status}</span>;
}

export function Notice({ kind, children }: { kind: "error" | "ok" | "info"; children: ReactNode }) {
  const c = kind === "error" ? "border-red-700 bg-red-50 text-red-900" : kind === "ok" ? "border-leaf bg-leaf/10 text-forest-deep" : "border-ink/20 bg-sand text-ink";
  return <p role={kind === "error" ? "alert" : "status"} className={`rounded-xl border px-3 py-2 text-sm ${c}`}>{children}</p>;
}

export const panel = "rounded-2xl border border-forest/10 bg-paper p-5 shadow-sm sm:p-6";

export function PageHeader({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl text-forest">{title}</h1>
        {text && <p className="mt-1 text-ink/70">{text}</p>}
      </div>
      {children}
    </div>
  );
}
