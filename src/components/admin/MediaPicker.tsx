"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { listMedia, type MediaRow } from "@/app/admin/actions";
import { ACCEPT } from "@/lib/cms/media-rules";
import { uploadFile } from "./upload";
import { btnGhost, btnPrimary, Notice } from "./ui";

/** A popup to choose a file from the library, or upload a new one on the spot. */
export default function MediaPicker({ kind, multiple = false, title, onPick, onClose }: {
  kind?: "image" | "video"; multiple?: boolean; title: string;
  onPick: (items: MediaRow[]) => void; onClose: () => void;
}) {
  const [items, setItems] = useState<MediaRow[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string>("");
  const [chosen, setChosen] = useState<string[]>([]);
  const dialog = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const r = await listMedia(kind);
    if (r.ok) setItems(r.items); else setError(r.error);
  }, [kind]);
  useEffect(() => {
    let live = true;
    listMedia(kind).then((r) => { if (!live) return; if (r.ok) setItems(r.items); else setError(r.error); });
    return () => { live = false; };
  }, [kind]);
  useEffect(() => {
    dialog.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    for (const f of Array.from(files)) {
      try {
        setBusy(`Uploading ${f.name}…`);
        await uploadFile(f);
      } catch (e) { setError((e as Error).message); }
    }
    setBusy("");
    await load();
  }

  const toggle = (id: string) => setChosen((c) => (multiple ? (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]) : [id]));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60 p-0 sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-t-xl bg-paper shadow-xl sm:rounded-xl">
        <div className="flex items-center justify-between gap-3 border-b border-ink/15 p-4">
          <h2 className="font-display text-xl text-forest-deep">{title}</h2>
          <button type="button" onClick={onClose} className={btnGhost}>Close</button>
        </div>
        <div className="space-y-3 overflow-y-auto p-4">
          <label className={`${btnGhost} cursor-pointer`}>
            Upload new file{multiple ? "s" : ""}
            <input type="file" className="sr-only" multiple={multiple} accept={kind === "video" ? "video/mp4,video/webm" : kind === "image" ? "image/jpeg,image/png,image/webp,image/gif" : ACCEPT} onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
          </label>
          {busy && <Notice kind="info">{busy}</Notice>}
          {error && <Notice kind="error">{error}</Notice>}
          {items === null && !error && <p className="text-sm">Loading…</p>}
          {items?.length === 0 && <p className="text-sm">Nothing here yet. Upload a file above.</p>}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items?.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => toggle(m.id)} aria-pressed={chosen.includes(m.id)}
                  className={`block w-full overflow-hidden rounded-md border-2 text-left ${chosen.includes(m.id) ? "border-forest" : "border-transparent"} bg-sand`}>
                  {m.kind === "image"
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={m.url} alt={m.alt || m.title} loading="lazy" className="aspect-square w-full object-cover" />
                    : <span className="flex aspect-square w-full items-center justify-center text-sm font-semibold">{m.kind === "video" ? "Video" : "PDF"}</span>}
                  <span className="block truncate px-2 py-1 text-xs">{m.title || "Untitled"}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex justify-end gap-2 border-t border-ink/15 p-4">
          <button type="button" className={btnPrimary} disabled={!chosen.length}
            onClick={() => onPick(items!.filter((m) => chosen.includes(m.id)))}>
            {multiple && chosen.length > 1 ? `Use ${chosen.length} files` : "Use this file"}
          </button>
        </div>
      </div>
    </div>
  );
}
