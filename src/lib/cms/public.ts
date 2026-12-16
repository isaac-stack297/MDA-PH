import { cacheLife, cacheTag } from "next/cache";
import { cmsEnabled, branchSlug } from "./config";
import { createPublicClient } from "@/lib/supabase/public";
import { events as staticEvents, posts as staticPosts, TBC, type Post } from "@/lib/content";

// Public reads. Anonymous, cached, and refreshed when staff save (updateTag in the admin actions).
// Without Supabase settings the site simply keeps showing the built-in content.

export type PublicEvent = { slug: string; title: string; date: string | null; time: string; venue: string; description: string; coverUrl?: string; coverAlt?: string };
export type PublicAlbum = { slug: string; title: string; description: string; date: string | null; coverUrl?: string; coverAlt?: string; count: number };
export type PublicAlbumItem = { id: string; kind: "image" | "video"; url: string; alt: string; caption: string };

type PostRow = { slug: string; title: string; category: Post["category"]; summary: string; body_html: string; cover_url: string | null; cover_alt: string | null; published_at: string | null; sample: boolean };
const toPost = (r: PostRow): Post => ({
  slug: r.slug, title: r.title, category: r.category, summary: r.summary, body: [], bodyHtml: r.body_html,
  date: (r.published_at ?? "").slice(0, 10), sample: r.sample || undefined,
  coverUrl: r.cover_url ?? undefined, coverAlt: r.cover_alt ?? undefined,
});
const POST_COLS = "slug,title,category,summary,body_html,cover_url,cover_alt,published_at,sample";

export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  if (!cmsEnabled()) return staticPosts;
  const sb = createPublicClient();
  const { data: b } = await sb.from("branches").select("id").eq("slug", branchSlug()).maybeSingle();
  if (!b) return staticPosts;
  const { data, error } = await sb.from("posts").select(POST_COLS).eq("branch_id", b.id).eq("status", "published").order("published_at", { ascending: false }).limit(100);
  if (error) return staticPosts;
  return (data as PostRow[]).map(toPost);
}

/** One article by address. Cached per address, so a newly published article is never missed because of an older cached list. */
export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag("posts");
  cacheLife("minutes");
  if (!cmsEnabled()) return staticPosts.find((p) => p.slug === slug) ?? null;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const sb = createPublicClient();
  const { data: b } = await sb.from("branches").select("id").eq("slug", branchSlug()).maybeSingle();
  if (!b) return null;
  const { data } = await sb.from("posts").select(POST_COLS).eq("branch_id", b.id).eq("slug", slug).eq("status", "published").maybeSingle();
  return data ? toPost(data as PostRow) : null;
}

export async function getEvents(): Promise<PublicEvent[]> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");
  const fallback = staticEvents.map((e) => ({ slug: "", title: e.title, date: e.date, time: "", venue: e.venue, description: e.note ?? "" }));
  if (!cmsEnabled()) return fallback;
  const sb = createPublicClient();
  const { data: b } = await sb.from("branches").select("id").eq("slug", branchSlug()).maybeSingle();
  if (!b) return fallback;
  const { data, error } = await sb.from("events").select("slug,title,event_date,start_time,venue,description,cover_url,cover_alt").eq("branch_id", b.id).eq("status", "published").order("event_date", { ascending: true }).limit(200);
  if (error) return fallback;
  return data.map((e) => ({ slug: e.slug, title: e.title, date: e.event_date, time: e.start_time ?? "", venue: e.venue || TBC, description: e.description, coverUrl: e.cover_url ?? undefined, coverAlt: e.cover_alt ?? undefined }));
}

export async function getAlbums(): Promise<PublicAlbum[]> {
  "use cache";
  cacheTag("gallery");
  cacheLife("minutes");
  if (!cmsEnabled()) return [];
  const sb = createPublicClient();
  const { data: b } = await sb.from("branches").select("id").eq("slug", branchSlug()).maybeSingle();
  if (!b) return [];
  const { data } = await sb.from("gallery_albums").select("id,slug,title,description,album_date,cover_url,cover_alt,gallery_items(count)").eq("branch_id", b.id).eq("status", "published").order("album_date", { ascending: false, nullsFirst: false }).limit(100);
  return (data ?? []).map((a: { slug: string; title: string; description: string; album_date: string | null; cover_url: string | null; cover_alt: string | null; gallery_items: { count: number }[] }) => ({
    slug: a.slug, title: a.title, description: a.description, date: a.album_date,
    coverUrl: a.cover_url ?? undefined, coverAlt: a.cover_alt ?? undefined, count: a.gallery_items?.[0]?.count ?? 0,
  }));
}

export async function getAlbum(slug: string): Promise<{ album: PublicAlbum; items: PublicAlbumItem[] } | null> {
  "use cache";
  cacheTag("gallery");
  cacheLife("minutes");
  if (!cmsEnabled()) return null;
  const sb = createPublicClient();
  const { data: a } = await sb.from("gallery_albums").select("id,slug,title,description,album_date,cover_url,cover_alt").eq("slug", slug).eq("status", "published").maybeSingle();
  if (!a) return null;
  const { data: items } = await sb.from("gallery_items").select("id,kind,url,alt,caption").eq("album_id", a.id).order("position");
  return {
    album: { slug: a.slug, title: a.title, description: a.description, date: a.album_date, coverUrl: a.cover_url ?? undefined, coverAlt: a.cover_alt ?? undefined, count: items?.length ?? 0 },
    items: (items ?? []) as PublicAlbumItem[],
  };
}

/** Events that have not passed yet (undated ones stay). The date check happens inside the cache, never during prerender. */
export async function getUpcomingEvents(): Promise<PublicEvent[]> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");
  const today = new Date().toISOString().slice(0, 10);
  return (await getEvents()).filter((e) => !e.date || e.date >= today);
}
export async function getPastEvents(): Promise<PublicEvent[]> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");
  const today = new Date().toISOString().slice(0, 10);
  return (await getEvents()).filter((e) => e.date && e.date < today).reverse();
}
