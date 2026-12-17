import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { r2Ready } from "@/lib/cms/r2";
import MediaLibrary from "@/components/admin/MediaLibrary";

export default async function MediaPage() {
  await requireStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("media").select("id,url,kind,title,alt,width,height,size_bytes,content_type,created_at").eq("status", "ready").order("created_at", { ascending: false }).limit(300);
  return (<div className="space-y-6"><PageHeader title="Media library" text="Photos, videos and PDFs for articles, events and albums." />
    <MediaLibrary items={data ?? []} r2Ready={r2Ready()} /></div>);
}
