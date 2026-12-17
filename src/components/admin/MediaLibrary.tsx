"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteMedia, mediaUsage, updateMedia, type MediaRow } from "@/app/admin/actions";
import { ACCEPT, formatSize } from "@/lib/cms/media-rules";
import { uploadFile } from "./upload";
import { btnDanger, btnGhost, btnPrimary, Field, input, Notice } from "./ui";

type Job = { name: string; progress: number; error?: string; done?: boolean };

function Card({ m }: { m: MediaRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(m.title);
  const [alt, setAlt] = useState(m.alt);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() { setBusy(true); const r = await updateMedia(m.id, title, alt); setBusy(false); setMsg(r.ok ? "Saved." : r.error); }
  async function copy() {
    try { await navigator.clipboard.writeText(m.url); setMsg("Address copied."); } catch { setMsg("Could not copy. Select the address below."); }
  }
  async function del() {
    setBusy(true);
    const u = await mediaUsage(m.id);
    const used = u.ok && u.count > 0 ? `\n\nThis file is used in:\n- ${u.places.join("\n- ")}\n\nIt will show as a broken picture there.` : "";
    if (!u.ok || window.confirm(`Delete "${m.title || "this file"}" for good?${used}`)) {
      const r = await deleteMedia(m.id);
      if (r.ok) router.refresh(); else setMsg(r.error);
    }
    setBusy(false);
  }

  return (
    <li className="overflow-hidden rounded-2xl border border-forest/10 bg-white">
      {m.kind === "image"
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={m.url} alt={m.alt || m.title} loading="lazy" className="aspect-square w-full object-cover" />
        : m.kind === "video"
          ? <video src={m.url} controls preload="metadata" className="aspect-square w-full bg-ink object-cover" />
          : <a href={m.url} className="flex aspect-square items-center justify-center bg-sand font-semibold underline">PDF</a>}
      <div className="space-y-2 p-3">
        <p className="truncate text-sm font-semibold">{m.title || "Untitled"}</p>
        <p className="text-xs text-ink/70">{formatSize(m.size_bytes)}{m.width ? ` · ${m.width}×${m.height}` : ""}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={copy}>Copy address</button>
          <button type="button" className={btnGhost} aria-expanded={open} onClick={() => setOpen(!open)}>Details</button>
        </div>
        {open && (
          <div className="space-y-2">
            <Field label="Name"><input className={input} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} /></Field>
            <Field label="Describe it" hint="Used as the picture description for screen readers."><input className={input} value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} /></Field>
            <div className="flex gap-2">
              <button type="button" className={btnPrimary} disabled={busy} onClick={save}>Save</button>
              <button type="button" className={btnDanger} disabled={busy} onClick={del}>Delete</button>
            </div>
          </div>
        )}
        {msg && <p role="status" className="text-xs">{msg}</p>}
      </div>
    </li>
  );
}

export default function MediaLibrary({ items, r2Ready }: { items: MediaRow[]; r2Ready: boolean }) {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [drag, setDrag] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function upload(files: FileList | File[] | null) {
    if (!files || !files.length) return;
    const list = Array.from(files);
    setJobs(list.map((f) => ({ name: f.name, progress: 0 })));
    // One at a time keeps slow connections steady.
    for (let i = 0; i < list.length; i++) {
      const upd = (p: Partial<Job>) => setJobs((j) => j.map((x, k) => (k === i ? { ...x, ...p } : x)));
      try { await uploadFile(list[i], (progress) => upd({ progress })); upd({ progress: 1, done: true }); }
      catch (e) { upd({ error: (e as Error).message }); }
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {!r2Ready && <Notice kind="error">File storage is not set up yet, so uploads will not work. Follow SETUP-CMS.md to connect Cloudflare R2.</Notice>}
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); void upload(e.dataTransfer.files); }}
        className={`rounded-lg border-2 border-dashed p-10 text-center ${drag ? "border-forest bg-leaf/10" : "border-ink/30 bg-paper"}`}>
        <p className="mb-3 text-sm">Drop photos or videos here, or</p>
        <button type="button" className={btnPrimary} onClick={() => fileInput.current?.click()}>Choose files</button>
        <input ref={fileInput} type="file" multiple accept={ACCEPT} className="sr-only" aria-label="Choose files to upload" onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
        <p className="mt-3 text-xs text-ink/70">Photos up to 10 MB (made smaller automatically), videos up to 300 MB, PDFs up to 25 MB.</p>
      </div>

      {jobs.length > 0 && (
        <ul className="space-y-2" aria-live="polite">
          {jobs.map((j, i) => (
            <li key={i} className="rounded-2xl border border-forest/10 bg-white p-3 text-sm">
              <div className="flex justify-between gap-3"><span className="truncate">{j.name}</span><span>{j.error ? "Failed" : j.done ? "Done" : `${Math.round(j.progress * 100)}%`}</span></div>
              {j.error ? <p className="mt-1 text-red-800">{j.error}</p> : <progress className="mt-1 h-2 w-full" max={1} value={j.progress} aria-label={`Uploading ${j.name}`} />}
            </li>
          ))}
        </ul>
      )}

      {items.length === 0 ? <p>No files yet.</p> : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{items.map((m) => <Card key={m.id} m={m} />)}</ul>
      )}
    </div>
  );
}
