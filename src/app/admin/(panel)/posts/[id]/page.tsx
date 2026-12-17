import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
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
  return (<div className="space-y-6"><div><Link href="/admin/posts" className="ulink text-sm font-semibold text-clay-dark">Back to list</Link></div><PageHeader title="Edit article" />
    <PostForm canPublish={staff.canPublish} initial={{ id: p.id, title: p.title, slug: p.slug, category: p.category, summary: p.summary, cover_url: p.cover_url, cover_alt: p.cover_alt ?? "", body_json: p.body_json, body_html: p.body_html, status: p.status, review_note: p.review_note }} /></div>);
}
