import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import PostForm from "@/components/admin/PostForm";

export default async function EditPost({ params }: PageProps<"/admin/posts/[id]">) {
  const { id } = await params;
  const staff = await requireStaff();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data: p } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (!p) notFound();
  return (<div className="space-y-6"><h1 className="font-display text-3xl text-forest-deep">Edit article</h1>
    <PostForm canPublish={staff.canPublish} initial={{ id: p.id, title: p.title, slug: p.slug, category: p.category, summary: p.summary, cover_url: p.cover_url, cover_alt: p.cover_alt ?? "", body_json: p.body_json, body_html: p.body_html, status: p.status, review_note: p.review_note }} /></div>);
}
