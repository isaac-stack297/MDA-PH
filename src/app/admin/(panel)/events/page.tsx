import Link from "next/link";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, StatusBadge } from "@/components/admin/ui";

export default async function EventsList() {
  await requireStaff();
  const supabase = await createClient();
  const { data } = await supabase.from("events").select("id,title,event_date,status").order("event_date", { ascending: false }).limit(200);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-3xl text-forest-deep">Events</h1><Link href="/admin/events/new" className={btnPrimary}>New event</Link></div>
      {!data?.length ? <p>No events yet.</p> : (
        <ul className="divide-y divide-ink/15 rounded-md border border-ink/20 bg-white">
          {data.map((e) => (<li key={e.id}><Link href={`/admin/events/${e.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 hover:bg-sand">
            <span><span className="font-semibold">{e.title}</span><span className="block text-sm text-ink/70">{e.event_date}</span></span><StatusBadge status={e.status} /></Link></li>))}
        </ul>)}
    </div>
  );
}
