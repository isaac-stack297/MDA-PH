import Link from "next/link";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary } from "@/components/admin/ui";

export default async function Dashboard() {
  const staff = await requireStaff();
  const supabase = await createClient();
  const count = async (t: string, status: string) =>
    (await supabase.from(t).select("id", { count: "exact", head: true }).eq("status", status)).count ?? 0;
  const [pp, pe, pa, dp] = await Promise.all([count("posts", "pending"), count("events", "pending"), count("gallery_albums", "pending"), count("posts", "draft")]);
  const waiting = pp + pe + pa;
  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl text-forest-deep">Dashboard</h1>
      {staff.canPublish && (
        <p className="rounded-md border border-ink/20 bg-white p-4">
          {waiting ? <><strong>{waiting}</strong> item{waiting > 1 ? "s" : ""} waiting for your approval ({pp} articles, {pe} events, {pa} albums).</> : "Nothing is waiting for approval."}
        </p>
      )}
      <p>You have {dp} draft article{dp === 1 ? "" : "s"} in the system.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {[["/admin/posts/new", "Write an article"], ["/admin/events/new", "Add an event"], ["/admin/gallery/new", "Create a photo album"], ["/admin/media", "Upload photos and videos"]].map(([h, l]) =>
          <Link key={h} href={h} className={btnPrimary}>{l}</Link>)}
      </div>
    </div>
  );
}
