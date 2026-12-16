"use client";
import { useState } from "react";
import type { Intent } from "@/app/admin/actions";
import { btnDanger, btnGhost, btnPrimary, Field, input, Notice, StatusBadge } from "./ui";

export type Status = "draft" | "pending" | "published";

/** Which buttons a person sees depends on their role and the item's status. The server re-checks all of it. */
export default function WorkflowBar({ status, canPublish, busy, reviewNote, onAction, onDelete }: {
  status: Status; canPublish: boolean; busy: boolean; reviewNote?: string | null;
  onAction: (intent: Intent, note?: string) => void; onDelete?: () => void;
}) {
  const [note, setNote] = useState("");
  const [sendingBack, setSendingBack] = useState(false);
  const locked = status === "published" && !canPublish;

  return (
    <div className="space-y-3 rounded-md border border-ink/20 bg-paper p-4">
      <div className="flex items-center gap-2"><span className="text-sm font-semibold">Status:</span><StatusBadge status={status} /></div>
      {reviewNote && status === "draft" && <Notice kind="info">Sent back with a note: {reviewNote}</Notice>}
      {locked && <Notice kind="info">This is published. Only an approver can change it.</Notice>}
      {status === "pending" && !canPublish && <Notice kind="info">Waiting for an approver. You can still keep editing.</Notice>}

      {sendingBack && (
        <div className="space-y-2">
          <Field label="Note for the writer" hint="Say what needs to change.">
            <textarea className={input} rows={3} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <div className="flex gap-2">
            <button type="button" className={btnPrimary} disabled={busy || !note.trim()} onClick={() => onAction("reject", note)}>Send back</button>
            <button type="button" className={btnGhost} onClick={() => setSendingBack(false)}>Cancel</button>
          </div>
        </div>
      )}

      {!locked && !sendingBack && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} disabled={busy} onClick={() => onAction("save")}>
            {status === "published" ? "Save changes" : "Save draft"}
          </button>
          {status === "draft" && <button type="button" className={btnPrimary} disabled={busy} onClick={() => onAction("submit")}>Submit for approval</button>}
          {canPublish && status !== "published" && <button type="button" className={btnPrimary} disabled={busy} onClick={() => onAction("publish")}>Publish now</button>}
          {canPublish && status === "pending" && <button type="button" className={btnGhost} disabled={busy} onClick={() => setSendingBack(true)}>Send back</button>}
          {canPublish && status === "published" && <button type="button" className={btnGhost} disabled={busy} onClick={() => onAction("unpublish")}>Unpublish</button>}
          {onDelete && (status !== "published" || canPublish) && (
            <button type="button" className={btnDanger} disabled={busy} onClick={() => { if (window.confirm("Delete this for good? This cannot be undone.")) onDelete(); }}>Delete</button>
          )}
        </div>
      )}
    </div>
  );
}
