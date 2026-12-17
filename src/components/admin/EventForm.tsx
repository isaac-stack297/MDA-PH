"use client";
import { useState } from "react";
import { deleteEvent, saveEvent, type Intent } from "@/app/admin/actions";
import { slugify } from "@/lib/cms/slug";
import CoverField from "./CoverField";
import WorkflowBar, { type Status } from "./WorkflowBar";
import { Field, input, Notice, panel } from "./ui";
import { okText, useSaver } from "./useSaver";

export type EventData = {
  id: string | null; title: string; slug: string; description: string; event_date: string; start_time: string;
  venue: string; cover_url: string | null; cover_alt: string; status: Status; review_note: string | null;
};

export default function EventForm({ initial, canPublish }: { initial: EventData; canPublish: boolean }) {
  const [d, setD] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const { pending, msg, run, remove } = useSaver("/admin/events");
  const locked = initial.status === "published" && !canPublish;
  const set = <K extends keyof EventData>(k: K, v: EventData[K]) => setD((p) => ({ ...p, [k]: v }));
  const act = (intent: Intent, note?: string) => run(() => saveEvent({ ...d, intent, note }), okText[intent], !d.id);

  return (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-6 items-start lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className={`${panel} space-y-5`}>
        <Field label="Event name">
          <input className={input} value={d.title} maxLength={200} disabled={locked}
            onChange={(e) => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Date"><input type="date" className={input} value={d.event_date} disabled={locked} onChange={(e) => set("event_date", e.target.value)} /></Field>
          <Field label="Time" hint="For example 4:00 PM"><input className={input} value={d.start_time} maxLength={40} disabled={locked} onChange={(e) => set("start_time", e.target.value)} /></Field>
        </div>
        <Field label="Venue"><input className={input} value={d.venue} maxLength={300} disabled={locked} onChange={(e) => set("venue", e.target.value)} /></Field>
        <Field label="Details"><textarea className={input} rows={8} maxLength={5000} value={d.description} disabled={locked} onChange={(e) => set("description", e.target.value)} /></Field>
      </div>
      <aside className={`${panel} space-y-4 lg:sticky lg:top-6`}>
        {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
        <WorkflowBar status={initial.status} canPublish={canPublish} busy={pending} reviewNote={initial.review_note}
          onAction={act} onDelete={d.id ? () => remove(() => deleteEvent(d.id!)) : undefined} />
        <Field label="Web address" hint="Used in the page address.">
          <input className={input} value={d.slug} disabled={locked} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
        </Field>
        {!locked && <CoverField url={d.cover_url} alt={d.cover_alt} onChange={(u, a) => setD((p) => ({ ...p, cover_url: u, cover_alt: a }))} />}
      </aside>
    </form>
  );
}
