import Link from "next/link";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, StatusBadge } from "@/components/admin/ui";

export default async function PostsList() {
  await requireStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("posts").select("id,title,category,status,updated_at").order("updated_at", { ascending: false }).limit(200);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl text-forest-deep">Articles</h1><Link href="/admin/posts/new" className={btnPrimary}>New article</Link></div>
      {!data?.length ? <p>No articles yet.</p> : (
        <ul className="divide-y divide-ink/15 rounded-md border border-ink/20 bg-white">
          {data.map((p) => (
            <li key={p.id}><Link href={`/admin/posts/${p.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-sand">
              <span><span className="font-semibold">{p.title}</span><span className="block text-sm text-ink/70">{p.category}</span></span><StatusBadge status={p.status} />
            </Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}
