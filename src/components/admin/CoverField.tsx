"use client";
import { useState } from "react";
import MediaPicker from "./MediaPicker";
import { btnGhost, Field, input } from "./ui";

export default function CoverField({ url, alt, onChange }: { url: string | null; alt: string; onChange: (url: string | null, alt: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <span className="block text-sm font-semibold">Cover image</span>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="aspect-video w-full max-w-sm rounded-md border border-ink/15 object-cover" />
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btnGhost} onClick={() => setOpen(true)}>{url ? "Change image" : "Choose image"}</button>
        {url && <button type="button" className={btnGhost} onClick={() => onChange(null, "")}>Remove</button>}
      </div>
      {url && (
        <Field label="Describe the image" hint="For people using screen readers, and when the picture does not load.">
          <input className={input} value={alt} maxLength={300} onChange={(e) => onChange(url, e.target.value)} />
        </Field>
      )}
      {open && <MediaPicker kind="image" title="Choose a cover image" onClose={() => setOpen(false)}
        onPick={([m]) => { onChange(m.url, alt || m.alt); setOpen(false); }} />}
    </div>
  );
}
