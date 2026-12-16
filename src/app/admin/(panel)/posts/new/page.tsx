import { requireStaff } from "@/lib/cms/auth";
import PostForm from "@/components/admin/PostForm";

export default async function NewPost() {
  const staff = await requireStaff();
  return (<div className="space-y-6"><h1 className="font-display text-3xl text-forest-deep">New article</h1>
    <PostForm canPublish={staff.canPublish} initial={{ id: null, title: "", slug: "", category: "Announcement", summary: "", cover_url: null, cover_alt: "", body_json: null, body_html: "", status: "draft", review_note: null }} /></div>);
}
