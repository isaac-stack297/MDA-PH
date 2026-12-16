"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Result } from "@/app/admin/actions";

/** Runs a server action, shows its message, and moves to the edit page after the first save. */
export function useSaver(listPath: string) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  function run<T extends { id?: string }>(fn: () => Promise<Result<T>>, okText: string, isNew: boolean) {
    setMsg(null);
    start(async () => {
      const r = await fn();
      if (!r.ok) { setMsg({ kind: "error", text: r.error }); return; }
      setMsg({ kind: "ok", text: okText });
      if (isNew && r.id) router.replace(`${listPath}/${r.id}`); else router.refresh();
    });
  }
  function remove(fn: () => Promise<Result>) {
    start(async () => {
      const r = await fn();
      if (!r.ok) setMsg({ kind: "error", text: r.error }); else router.replace(listPath);
    });
  }
  return { pending, msg, run, remove };
}

export const okText: Record<string, string> = {
  save: "Saved.", submit: "Submitted for approval.", publish: "Published.", reject: "Sent back to the writer.", unpublish: "Moved back to draft.",
};
