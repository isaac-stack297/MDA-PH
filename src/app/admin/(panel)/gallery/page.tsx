import { requireStaff } from "@/lib/cms/auth";
import List from "@/components/admin/List";

export default async function GalleryList({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff();
  const { status } = await searchParams;
  return <List table="gallery_albums" base="/admin/gallery" title="Photo gallery" newLabel="New album" icon="camera" status={status} />;
}
