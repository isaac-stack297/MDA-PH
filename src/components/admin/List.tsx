import Link from "next/link";
import Icon from "@/components/Icon";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, PageHeader, panel, StatusBadge } from "./ui";

const filters = [["", "All"], ["draft", "Drafts"], ["pending", "Waiting"], ["published", "Published"]];

export default async function List({ table, base, title, newLabel, icon, status = "" }: {
  table: "posts" | "events" | "gallery_albums"; base: string; title: string; newLabel: string; icon: string; status?: string;
}) {
  const supabase = await createClient();
  let q = supabase.from(table).select("*").order("updated_at", { ascending: false }).limit(200);
  if (filters.some(([v]) => v && v === status)) q = q.eq("status", status);
  const { data } = await q;
  return (
    <div className="space-y-6">
      <PageHeader title={title}><Link href={`${base}/new`} className={btnPrimary}>{newLabel}</Link></PageHeader>
      <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
        {filters.map(([v, l]) => (
          <Link key={l} href={v ? `${base}?status=${v}` : base} aria-current={v === status ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold ${v === status ? "bg-forest text-white" : "bg-paper text-forest hover:bg-blush"}`}>{l}</Link>
        ))}
      </nav>
      {!data?.length ? <p className={`${panel} text-center text-ink/70`}>Nothing here yet. Choose “{newLabel}” to start.</p> : (
        <ul className={`${panel} divide-y divide-forest/10 !py-2`}>
          {data.map((r) => (
            <li key={r.id}>
              <Link href={`${base}/${r.id}`} className="flex items-center gap-4 rounded-xl py-3 hover:bg-sand">
                {r.cover_url
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={r.cover_url} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                  : <span className="grid h-14 w-20 shrink-0 place-items-center rounded-lg bg-blush text-clay"><Icon name={icon} /></span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-forest">{r.title}</span>
                  <span className="block text-sm text-ink/60">{r.category ?? r.event_date ?? r.album_date ?? ""}</span>
                </span>
                <StatusBadge status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
