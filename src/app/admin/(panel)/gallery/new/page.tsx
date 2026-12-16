import { requireStaff } from "@/lib/cms/auth";
import AlbumForm from "@/components/admin/AlbumForm";

export default async function NewAlbum() {
  const staff = await requireStaff();
  return (<div className="space-y-6"><h1 className="font-display text-3xl text-forest-deep">New album</h1>
    <AlbumForm canPublish={staff.canPublish} items={[]} initial={{ id: null, title: "", slug: "", description: "", album_date: "", cover_url: null, cover_alt: "", status: "draft", review_note: null }} /></div>);
}
