import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import AlbumForm from "@/components/admin/AlbumForm";

export default async function EditAlbum({ params }: PageProps<"/admin/gallery/[id]">) {
  const { id } = await params;
  const staff = await requireStaff();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data: a } = await supabase.from("gallery_albums").select("*").eq("id", id).maybeSingle();
  if (!a) notFound();
  const { data: items } = await supabase.from("gallery_items").select("id,kind,url,alt,caption").eq("album_id", id).order("position");
  return (<div className="space-y-6"><div><Link href="/admin/gallery" className="ulink text-sm font-semibold text-clay-dark">Back to list</Link></div><PageHeader title="Edit album" />
    <AlbumForm canPublish={staff.canPublish} items={items ?? []} initial={{ id: a.id, title: a.title, slug: a.slug, description: a.description, album_date: a.album_date ?? "", cover_url: a.cover_url, cover_alt: a.cover_alt ?? "", status: a.status, review_note: a.review_note }} /></div>);
}
