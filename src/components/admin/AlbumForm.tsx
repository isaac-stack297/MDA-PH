"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addGalleryItems, deleteAlbum, removeGalleryItem, saveAlbum, updateGalleryItem, type Intent } from "@/app/admin/actions";
import { slugify } from "@/lib/cms/slug";
import CoverField from "./CoverField";
import MediaPicker from "./MediaPicker";
import WorkflowBar, { type Status } from "./WorkflowBar";
import { btnDanger, btnGhost, btnPrimary, Field, input, Notice, panel } from "./ui";
import { okText, useSaver } from "./useSaver";

export type AlbumData = {
  id: string | null; title: string; slug: string; description: string; album_date: string;
  cover_url: string | null; cover_alt: string; status: Status; review_note: string | null;
};
export type ItemData = { id: string; kind: "image" | "video"; url: string; alt: string; caption: string };

function ItemRow({ item, disabled }: { item: ItemData; disabled: boolean }) {
  const router = useRouter();
  const [alt, setAlt] = useState(item.alt);
  const [caption, setCaption] = useState(item.caption);
  const [msg, setMsg] = useState("");
  const [busy, go] = useTransition();
  return (
    <li className="grid gap-3 rounded-2xl border border-forest/10 bg-white p-3 sm:grid-cols-[8rem_1fr]">
      {item.kind === "image"
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={item.url} alt={alt} className="aspect-square w-full rounded object-cover sm:w-32" />
        : <video src={item.url} className="aspect-square w-full rounded bg-ink object-cover sm:w-32" controls preload="metadata" />}
      <div className="space-y-2">
        <Field label="Description of the picture"><input className={input} value={alt} maxLength={300} disabled={disabled} onChange={(e) => setAlt(e.target.value)} /></Field>
        <Field label="Caption (optional)"><input className={input} value={caption} maxLength={500} disabled={disabled} onChange={(e) => setCaption(e.target.value)} /></Field>
        {!disabled && (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btnGhost} disabled={busy} onClick={() => go(async () => { const r = await updateGalleryItem(item.id, alt, caption); setMsg(r.ok ? "Saved." : r.error); })}>Save</button>
            <button type="button" className={btnDanger} disabled={busy} onClick={() => { if (window.confirm("Remove this from the album? The file stays in the media library.")) go(async () => { const r = await removeGalleryItem(item.id); if (r.ok) router.refresh(); else setMsg(r.error); }); }}>Remove</button>
            {msg && <span role="status" className="text-sm">{msg}</span>}
          </div>
        )}
      </div>
    </li>
  );
}

export default function AlbumForm({ initial, items, canPublish }: { initial: AlbumData; items: ItemData[]; canPublish: boolean }) {
  const router = useRouter();
  const [d, setD] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [picking, setPicking] = useState(false);
  const [addMsg, setAddMsg] = useState("");
  const { pending, msg, run, remove } = useSaver("/admin/gallery");
  const locked = initial.status === "published" && !canPublish;
  const set = <K extends keyof AlbumData>(k: K, v: AlbumData[K]) => setD((p) => ({ ...p, [k]: v }));
  const act = (intent: Intent, note?: string) => run(() => saveAlbum({ ...d, intent, note }), okText[intent], !d.id);

  return (
    <div className="space-y-8">
      <form onSubmit={(e) => e.preventDefault()} className="grid gap-6 items-start lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={`${panel} space-y-5`}>
          <Field label="Album title">
            <input className={input} value={d.title} maxLength={200} disabled={locked}
              onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} />
          </Field>
          <Field label="Date (optional)"><input type="date" className={input} value={d.album_date} disabled={locked} onChange={(e) => set("album_date", e.target.value)} /></Field>
          <Field label="About this album"><textarea className={input} rows={4} maxLength={2000} value={d.description} disabled={locked} onChange={(e) => set("description", e.target.value)} /></Field>
        </div>
        <aside className={`${panel} space-y-4 lg:sticky lg:top-6`}>
          {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
          <WorkflowBar status={initial.status} canPublish={canPublish} busy={pending} reviewNote={initial.review_note}
            onAction={act} onDelete={d.id ? () => remove(() => deleteAlbum(d.id!)) : undefined} />
          <Field label="Web address" hint={`/gallery/${d.slug || "…"}`}>
            <input className={input} value={d.slug} disabled={locked} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
          </Field>
          {!locked && <CoverField url={d.cover_url} alt={d.cover_alt} onChange={(u, a) => setD((p) => ({ ...p, cover_url: u, cover_alt: a }))} />}
        </aside>
      </form>

      <section aria-labelledby="photos" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 id="photos" className="font-display text-xl text-forest-deep">Photos and videos ({items.length})</h2>
          {d.id && !locked && <button type="button" className={btnPrimary} onClick={() => setPicking(true)}>Add from library</button>}
        </div>
        {!d.id && <Notice kind="info">Save the album first, then you can add photos.</Notice>}
        {addMsg && <Notice kind="error">{addMsg}</Notice>}
        <ul className="space-y-3">{items.map((i) => <ItemRow key={i.id} item={i} disabled={locked} />)}</ul>
      </section>

      {picking && d.id && (
        <MediaPicker multiple title="Add to album" onClose={() => setPicking(false)}
          onPick={async (rows) => {
            setPicking(false); setAddMsg("");
            const usable = rows.filter((r) => r.kind === "image" || r.kind === "video");
            const r = await addGalleryItems(d.id!, usable.map((m) => ({ url: m.url, kind: m.kind as "image" | "video", alt: m.alt || m.title })));
            if (!r.ok) setAddMsg(r.error); else router.refresh();
          }} />
      )}
    </div>
  );
}
