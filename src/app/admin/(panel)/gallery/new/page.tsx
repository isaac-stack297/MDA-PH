import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/cms/auth";
import AlbumForm from "@/components/admin/AlbumForm";

export default async function NewAlbum() {
  const staff = await requireStaff();
  return (<div className="space-y-6"><div><Link href="/admin/gallery" className="ulink text-sm font-semibold text-clay-dark">Back to list</Link></div><PageHeader title="New album" text="Save the album, then add photos." />
    <AlbumForm canPublish={staff.canPublish} items={[]} initial={{ id: null, title: "", slug: "", description: "", album_date: "", cover_url: null, cover_alt: "", status: "draft", review_note: null }} /></div>);
}
