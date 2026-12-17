import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/cms/auth";
import PostForm from "@/components/admin/PostForm";

export default async function NewPost() {
  const staff = await requireStaff();
  return (<div className="space-y-6"><div><Link href="/admin/posts" className="ulink text-sm font-semibold text-clay-dark">Back to list</Link></div><PageHeader title="New article" text="Save a draft at any time." />
    <PostForm canPublish={staff.canPublish} initial={{ id: null, title: "", slug: "", category: "Announcement", summary: "", cover_url: null, cover_alt: "", body_json: null, body_html: "", status: "draft", review_note: null }} /></div>);
}
