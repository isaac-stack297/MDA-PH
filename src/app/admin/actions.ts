"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff, type Staff } from "@/lib/cms/auth";
import { checkUpload } from "@/lib/cms/media-rules";
import { deleteObject, headObject, presignUpload, publicUrl, r2Ready } from "@/lib/cms/r2";
import { isAllowedMediaUrl, sanitizeArticle } from "@/lib/cms/sanitize";
import { SLUG_RE, slugify } from "@/lib/cms/slug";

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string };
const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

const CATEGORIES = ["Announcement", "Meeting", "Culture", "Welfare", "Statement"];
export type Intent = "save" | "submit" | "publish" | "reject" | "unpublish";
type Status = "draft" | "pending" | "published";

// ---------- sign in / out ----------
export async function login(_: unknown, formData: FormData): Promise<{ error: string } | null> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "That email and password did not work." };
  redirect("/admin");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- shared workflow rules ----------
/** Works out the new status. Returns an error text when the person is not allowed. */
function nextStatus(intent: Intent, staff: Staff, current: Status | null): Status | string {
  const base: Status = current ?? "draft";
  switch (intent) {
    case "save": return base;
    case "submit": return base === "published" ? "Already published." : "pending";
    case "publish": return staff.canPublish ? "published" : "Only an approver can publish.";
    case "reject": return staff.canPublish ? "draft" : "Only an approver can send this back.";
    case "unpublish": return staff.canPublish ? "draft" : "Only an approver can unpublish.";
  }
}

function checkCover(url: string | null | undefined) {
  if (url && !isAllowedMediaUrl(url)) return "The cover image must come from the media library.";
  return null;
}

type Table = "posts" | "events" | "gallery_albums";
async function writeItem(table: Table, staff: Staff, id: string | null, fields: Record<string, unknown>, intent: Intent, note: string, tag: string): Promise<Result<{ id: string; status: Status }>> {
  const supabase = await createClient();
  let current: Status | null = null;
  if (id) {
    const { data } = await supabase.from(table).select("status").eq("id", id).maybeSingle();
    if (!data) return fail("This item was not found, or you cannot change it.");
    current = data.status;
  }
  const status = nextStatus(intent, staff, current);
  if (status !== "draft" && status !== "pending" && status !== "published") return fail(status);
  const row = { ...fields, status, review_note: intent === "reject" ? note.trim() || null : intent === "save" ? undefined : null };

  if (!id) {
    const { data, error } = await supabase.from(table).insert({ ...row, branch_id: staff.branchId }).select("id,status").single();
    if (error) return fail(explain(error));
    updateTag(tag);
    return { ok: true, id: data.id, status: data.status };
  }
  const { data, error } = await supabase.from(table).update(row).eq("id", id).select("id,status");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("You cannot change this item. Published items can only be changed by an approver.");
  updateTag(tag);
  return { ok: true, id: data[0].id, status: data[0].status };
}

function explain(e: { code?: string; message: string }) {
  if (e.code === "23505") return "That web address (slug) is already used. Change it and try again.";
  if (e.code === "23514") return "Some text is too long or in the wrong format.";
  if (e.code === "42501") return "You do not have permission to do that.";
  return "Could not save. Please try again.";
}

// ---------- posts ----------
export type PostInput = {
  id: string | null; title: string; slug: string; category: string; summary: string;
  cover_url: string | null; cover_alt: string; body_json: unknown; body_html: string;
  intent: Intent; note?: string;
};

export async function savePost(input: PostInput): Promise<Result<{ id: string; status: Status; slug: string }>> {
  const staff = await requireStaff();
  const title = input.title.trim();
  if (!title) return fail("Add a title first.");
  if (!CATEGORIES.includes(input.category)) return fail("Pick a category.");
  const slug = input.slug.trim() || slugify(title);
  if (!SLUG_RE.test(slug)) return fail("The web address can only use lowercase letters, numbers and dashes.");
  const coverErr = checkCover(input.cover_url);
  if (coverErr) return fail(coverErr);
  const html = sanitizeArticle(input.body_html || "");
  if (input.intent !== "save" && input.intent !== "reject" && input.intent !== "unpublish" && !html.replace(/<[^>]*>/g, "").trim() && !/<(img|video)/.test(html)) return fail("The article is empty.");
  const r = await writeItem("posts", staff, input.id, {
    title, slug, category: input.category, summary: input.summary.trim().slice(0, 400),
    cover_url: input.cover_url || null, cover_alt: input.cover_alt.trim(), body_json: input.body_json ?? null, body_html: html,
  }, input.intent, input.note ?? "", "posts");
  return r.ok ? { ...r, slug } : r;
}

export async function deletePost(id: string): Promise<Result> {
  await requireStaff();
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").delete().eq("id", id).select("id");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("You cannot delete this. Only drafts can be deleted by their author.");
  updateTag("posts");
  return { ok: true };
}

// ---------- events ----------
export type EventInput = {
  id: string | null; title: string; slug: string; description: string; event_date: string;
  start_time: string; venue: string; cover_url: string | null; cover_alt: string; intent: Intent; note?: string;
};

export async function saveEvent(input: EventInput): Promise<Result<{ id: string; status: Status }>> {
  const staff = await requireStaff();
  const title = input.title.trim();
  if (!title) return fail("Add a title first.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.event_date)) return fail("Choose the date of the event.");
  const slug = input.slug.trim() || slugify(title);
  if (!SLUG_RE.test(slug)) return fail("The web address can only use lowercase letters, numbers and dashes.");
  const coverErr = checkCover(input.cover_url);
  if (coverErr) return fail(coverErr);
  return writeItem("events", staff, input.id, {
    title, slug, description: input.description.trim(), event_date: input.event_date,
    start_time: input.start_time.trim() || null, venue: input.venue.trim(),
    cover_url: input.cover_url || null, cover_alt: input.cover_alt.trim(),
  }, input.intent, input.note ?? "", "events");
}

export async function deleteEvent(id: string): Promise<Result> {
  await requireStaff();
  const supabase = await createClient();
  const { data, error } = await supabase.from("events").delete().eq("id", id).select("id");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("You cannot delete this event.");
  updateTag("events");
  return { ok: true };
}

// ---------- gallery ----------
export type AlbumInput = {
  id: string | null; title: string; slug: string; description: string; album_date: string;
  cover_url: string | null; cover_alt: string; intent: Intent; note?: string;
};

export async function saveAlbum(input: AlbumInput): Promise<Result<{ id: string; status: Status }>> {
  const staff = await requireStaff();
  const title = input.title.trim();
  if (!title) return fail("Add a title first.");
  const slug = input.slug.trim() || slugify(title);
  if (!SLUG_RE.test(slug)) return fail("The web address can only use lowercase letters, numbers and dashes.");
  if (input.album_date && !/^\d{4}-\d{2}-\d{2}$/.test(input.album_date)) return fail("The date is not valid.");
  const coverErr = checkCover(input.cover_url);
  if (coverErr) return fail(coverErr);
  const r = await writeItem("gallery_albums", staff, input.id, {
    title, slug, description: input.description.trim(), album_date: input.album_date || null,
    cover_url: input.cover_url || null, cover_alt: input.cover_alt.trim(),
  }, input.intent, input.note ?? "", "gallery");
  return r;
}

export async function deleteAlbum(id: string): Promise<Result> {
  await requireStaff();
  const supabase = await createClient();
  const { data, error } = await supabase.from("gallery_albums").delete().eq("id", id).select("id");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("You cannot delete this album.");
  updateTag("gallery");
  return { ok: true };
}

export async function addGalleryItems(albumId: string, items: { url: string; kind: "image" | "video"; alt: string }[]): Promise<Result> {
  await requireStaff();
  if (!items.length) return fail("Choose at least one file.");
  if (items.some((i) => !isAllowedMediaUrl(i.url) || (i.kind !== "image" && i.kind !== "video"))) return fail("Only files from the media library can be added.");
  const supabase = await createClient();
  const { data: last } = await supabase.from("gallery_items").select("position").eq("album_id", albumId).order("position", { ascending: false }).limit(1);
  let pos = (last?.[0]?.position ?? -1) + 1;
  const { error } = await supabase.from("gallery_items").insert(items.map((i) => ({ album_id: albumId, kind: i.kind, url: i.url, alt: i.alt.slice(0, 300), position: pos++ })));
  if (error) return fail(explain(error));
  updateTag("gallery");
  return { ok: true };
}

export async function updateGalleryItem(id: string, alt: string, caption: string): Promise<Result> {
  await requireStaff();
  const supabase = await createClient();
  const { data, error } = await supabase.from("gallery_items").update({ alt: alt.slice(0, 300), caption: caption.slice(0, 500) }).eq("id", id).select("id");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("You cannot change this item.");
  updateTag("gallery");
  return { ok: true };
}

export async function removeGalleryItem(id: string): Promise<Result> {
  await requireStaff();
  const supabase = await createClient();
  const { data, error } = await supabase.from("gallery_items").delete().eq("id", id).select("id");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("You cannot remove this item.");
  updateTag("gallery");
  return { ok: true };
}

// ---------- media library (files live in Cloudflare R2) ----------
export async function requestUpload(name: string, contentType: string, size: number): Promise<Result<{ id: string; uploadUrl: string; url: string }>> {
  const staff = await requireStaff();
  if (!r2Ready()) return fail("File storage (Cloudflare R2) is not set up yet. See SETUP-CMS.md.");
  const check = checkUpload(contentType, size);
  if (!check.ok) return fail(check.error);
  const now = new Date();
  const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${check.ext}`;
  const url = publicUrl(key);
  const supabase = await createClient();
  const { data, error } = await supabase.from("media").insert({
    branch_id: staff.branchId, object_key: key, url, kind: check.kind, content_type: contentType, size_bytes: size,
    title: name.replace(/\.[^.]+$/, "").slice(0, 200), status: "pending",
  }).select("id").single();
  if (error) return fail(explain(error));
  const uploadUrl = await presignUpload(key, contentType, size);
  return { ok: true, id: data.id, uploadUrl, url };
}

export async function completeUpload(id: string, width: number | null, height: number | null): Promise<Result<{ url: string }>> {
  await requireStaff();
  const supabase = await createClient();
  const { data: row } = await supabase.from("media").select("id,object_key,url,size_bytes,content_type,status").eq("id", id).maybeSingle();
  if (!row) return fail("Upload not found.");
  const head = await headObject(row.object_key);
  if (!head) return fail("The file did not arrive. Please try again.");
  if (head.size !== Number(row.size_bytes) || head.contentType !== row.content_type) {
    await deleteObject(row.object_key).catch(() => {});
    await supabase.from("media").delete().eq("id", id);
    return fail("The uploaded file did not match what was approved, so it was removed.");
  }
  const dim = (n: number | null) => (n && n > 0 && n < 20000 ? Math.round(n) : null);
  const { error } = await supabase.from("media").update({ status: "ready", width: dim(width), height: dim(height) }).eq("id", id);
  if (error) return fail(explain(error));
  updateTag("media");
  return { ok: true, url: row.url };
}

export async function abandonUpload(id: string): Promise<void> {
  await requireStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("media").select("object_key,status").eq("id", id).maybeSingle();
  if (!data || data.status !== "pending") return;
  await deleteObject(data.object_key).catch(() => {});
  await supabase.from("media").delete().eq("id", id);
}

export async function updateMedia(id: string, title: string, alt: string): Promise<Result> {
  await requireStaff();
  const supabase = await createClient();
  const { data, error } = await supabase.from("media").update({ title: title.slice(0, 200), alt: alt.slice(0, 300) }).eq("id", id).select("id");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("Could not update this file.");
  return { ok: true };
}

/** Where a file is used. Counted on the server, so the warning can be trusted. */
export async function mediaUsage(id: string): Promise<Result<{ count: number; places: string[] }>> {
  await requireStaff();
  const supabase = await createClient();
  const { data: m } = await supabase.from("media").select("url").eq("id", id).maybeSingle();
  if (!m) return fail("File not found.");
  const places: string[] = [];
  const like = `%${m.url.replace(/[%_\\]/g, "\\$&")}%`;
  const [p1, p2, e, a, g] = await Promise.all([
    supabase.from("posts").select("title").ilike("body_html", like),
    supabase.from("posts").select("title").eq("cover_url", m.url),
    supabase.from("events").select("title").eq("cover_url", m.url),
    supabase.from("gallery_albums").select("title").eq("cover_url", m.url),
    supabase.from("gallery_items").select("album_id").eq("url", m.url),
  ]);
  p1.data?.forEach((r) => places.push(`Article: ${r.title}`));
  p2.data?.forEach((r) => places.push(`Article cover: ${r.title}`));
  e.data?.forEach((r) => places.push(`Event: ${r.title}`));
  a.data?.forEach((r) => places.push(`Album cover: ${r.title}`));
  if (g.data?.length) places.push(`${g.data.length} gallery photo${g.data.length > 1 ? "s" : ""}`);
  return { ok: true, count: places.length, places: [...new Set(places)] };
}

export async function deleteMedia(id: string): Promise<Result> {
  await requireStaff();
  const supabase = await createClient();
  const { data: m } = await supabase.from("media").select("object_key").eq("id", id).maybeSingle();
  if (!m) return fail("File not found.");
  const { data, error } = await supabase.from("media").delete().eq("id", id).select("id");
  if (error) return fail(explain(error));
  if (!data?.length) return fail("You cannot delete this file.");
  await deleteObject(m.object_key).catch(() => {});
  updateTag("media");
  return { ok: true };
}

export type MediaRow = { id: string; url: string; kind: "image" | "video" | "document"; title: string; alt: string; width: number | null; height: number | null; size_bytes: number; content_type: string; created_at: string };

export async function listMedia(kind?: "image" | "video"): Promise<Result<{ items: MediaRow[] }>> {
  await requireStaff();
  const supabase = await createClient();
  let q = supabase.from("media").select("id,url,kind,title,alt,width,height,size_bytes,content_type,created_at").eq("status", "ready").order("created_at", { ascending: false }).limit(200);
  if (kind) q = q.eq("kind", kind);
  const { data, error } = await q;
  if (error) return fail("Could not load the media library.");
  return { ok: true, items: (data ?? []) as MediaRow[] };
}
