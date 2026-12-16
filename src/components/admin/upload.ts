import { abandonUpload, completeUpload, requestUpload } from "@/app/admin/actions";
import { checkUpload } from "@/lib/cms/media-rules";

/** Shrinks big photos in the browser (WebP, max 2000px) so uploads are fast on slow data. */
async function prepare(file: File): Promise<{ blob: Blob; type: string; name: string; width: number | null; height: number | null }> {
  const keep = { blob: file as Blob, type: file.type, name: file.name, width: null as number | null, height: null as number | null };
  if (!file.type.startsWith("image/") || file.type === "image/gif") return keep;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close?.();
    const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, "image/webp", 0.85));
    if (!blob || blob.type !== "image/webp") return { ...keep, width: w, height: h };
    if (scale === 1 && blob.size >= file.size) return { ...keep, width: w, height: h }; // already small
    return { blob, type: "image/webp", name: file.name.replace(/\.[^.]+$/, "") + ".webp", width: w, height: h };
  } catch { return keep; }
}

function put(url: string, blob: Blob, type: string, onProgress: (p: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PUT", url);
    x.setRequestHeader("Content-Type", type);
    x.setRequestHeader("Cache-Control", "public, max-age=31536000, immutable");
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => (x.status >= 200 && x.status < 300 ? resolve() : reject(new Error(`Storage refused the file (${x.status}).`)));
    x.onerror = () => reject(new Error("Network problem while uploading. Check your connection and try again."));
    x.send(blob);
  });
}

export type Uploaded = { url: string; kind: "image" | "video" | "document" };

/** Full upload: shrink, ask the server for permission, send to R2, confirm. Throws Error with a plain message. */
export async function uploadFile(file: File, onProgress: (p: number) => void = () => {}): Promise<Uploaded> {
  const p = await prepare(file);
  const rule = checkUpload(p.type, p.blob.size);
  if (!rule.ok) throw new Error(rule.error);
  const req = await requestUpload(p.name, p.type, p.blob.size);
  if (!req.ok) throw new Error(req.error);
  try {
    await put(req.uploadUrl, p.blob, p.type, onProgress);
  } catch (e) {
    await abandonUpload(req.id).catch(() => {});
    throw e;
  }
  const done = await completeUpload(req.id, p.width, p.height);
  if (!done.ok) throw new Error(done.error);
  return { url: done.url, kind: rule.kind };
}
