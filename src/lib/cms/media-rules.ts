// Shared by the browser (to explain limits early) and the server (which enforces them).
export type MediaKind = "image" | "video" | "document";

export const MB = 1024 * 1024;

const TYPES: Record<string, { kind: MediaKind; ext: string }> = {
  "image/jpeg": { kind: "image", ext: "jpg" },
  "image/png": { kind: "image", ext: "png" },
  "image/webp": { kind: "image", ext: "webp" },
  "image/gif": { kind: "image", ext: "gif" },
  "video/mp4": { kind: "video", ext: "mp4" },
  "video/webm": { kind: "video", ext: "webm" },
  "application/pdf": { kind: "document", ext: "pdf" },
};

export const LIMITS: Record<MediaKind, number> = { image: 10 * MB, video: 300 * MB, document: 25 * MB };

export const ACCEPT = Object.keys(TYPES).join(",");

export function checkUpload(contentType: string, size: number):
  | { ok: true; kind: MediaKind; ext: string }
  | { ok: false; error: string } {
  const t = TYPES[contentType];
  if (!t) return { ok: false, error: "This file type is not allowed. Use JPG, PNG, WebP, GIF, MP4, WebM or PDF." };
  if (!Number.isFinite(size) || size <= 0) return { ok: false, error: "The file is empty." };
  if (size > LIMITS[t.kind]) return { ok: false, error: `Too large. ${t.kind === "video" ? "Videos" : t.kind === "image" ? "Images" : "PDFs"} can be up to ${LIMITS[t.kind] / MB} MB.` };
  return { ok: true, kind: t.kind, ext: t.ext };
}

export const formatSize = (b: number) => (b >= MB ? `${(b / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
