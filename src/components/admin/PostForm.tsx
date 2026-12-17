"use client";
import { useState } from "react";
import { deletePost, savePost, type Intent } from "@/app/admin/actions";
import { slugify } from "@/lib/cms/slug";
import CoverField from "./CoverField";
import RichEditor, { type EditorJSON } from "./RichEditor";
import WorkflowBar, { type Status } from "./WorkflowBar";
import { Field, input, Notice, panel } from "./ui";
import { okText, useSaver } from "./useSaver";

export type PostData = {
  id: string | null; title: string; slug: string; category: string; summary: string;
  cover_url: string | null; cover_alt: string; body_json: EditorJSON | null; body_html: string;
  status: Status; review_note: string | null;
};
const CATS = ["Announcement", "Meeting", "Culture", "Welfare", "Statement"];

export default function PostForm({ initial, canPublish }: { initial: PostData; canPublish: boolean }) {
  const [d, setD] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const { pending, msg, run, remove } = useSaver("/admin/posts");
  const locked = initial.status === "published" && !canPublish;
  const set = <K extends keyof PostData>(k: K, v: PostData[K]) => setD((p) => ({ ...p, [k]: v }));

  const act = (intent: Intent, note?: string) =>
    run(() => savePost({ ...d, id: d.id, intent, note }), okText[intent], !d.id);

  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-6 items-start lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className={`${panel} space-y-5`}>
        <Field label="Title">
          <input className={input} value={d.title} maxLength={200} disabled={locked}
            onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} />
        </Field>
        <Field label="Short summary" hint="Shown on cards and in search results. Up to 400 characters.">
          <textarea className={input} rows={2} maxLength={400} value={d.summary} disabled={locked} onChange={(e) => set("summary", e.target.value)} />
        </Field>
        <div>
          <span className="mb-1 block text-sm font-semibold">Article</span>
          <RichEditor initialJSON={d.body_json} initialHTML={d.body_html} disabled={locked}
            onChange={(json, html) => setD((p) => ({ ...p, body_json: json, body_html: html }))} />
        </div>
      </div>
      <aside className={`${panel} space-y-4 lg:sticky lg:top-6`}>
        {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
        <WorkflowBar status={initial.status} canPublish={canPublish} busy={pending} reviewNote={initial.review_note}
          onAction={act} onDelete={d.id ? () => remove(() => deletePost(d.id!)) : undefined} />
        <Field label="Category">
          <select className={input} value={d.category} disabled={locked} onChange={(e) => set("category", e.target.value)}>
            {CATS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Web address" hint={`/news/${d.slug || "…"}`}>
          <input className={input} value={d.slug} disabled={locked} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
        </Field>
        {!locked && <CoverField url={d.cover_url} alt={d.cover_alt} onChange={(u, a) => setD((p) => ({ ...p, cover_url: u, cover_alt: a }))} />}
      </aside>
    </form>
  );
}
