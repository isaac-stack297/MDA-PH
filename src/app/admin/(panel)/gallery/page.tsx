import Link from "next/link";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, StatusBadge } from "@/components/admin/ui";

export default async function GalleryList() {
  await requireStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("gallery_albums").select("id,title,album_date,status").order("created_at", { ascending: false }).limit(200);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl text-forest-deep">Photo gallery</h1><Link href="/admin/gallery/new" className={btnPrimary}>New album</Link></div>
      {!data?.length ? <p>No albums yet.</p> : (
        <ul className="divide-y divide-ink/15 rounded-md border border-ink/20 bg-white">
          {data.map((a) => (<li key={a.id}><Link href={`/admin/gallery/${a.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-sand">
            <span className="font-semibold">{a.title}</span><StatusBadge status={a.status} /></Link></li>))}
        </ul>)}
    </div>
  );
}
