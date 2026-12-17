import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import EventForm from "@/components/admin/EventForm";

export default async function EditEvent({ params }: PageProps<"/admin/events/[id]">) {
  const { id } = await params;
  const staff = await requireStaff();
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const { data: e } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (!e) notFound();
  return (<div className="space-y-6"><div><Link href="/admin/events" className="ulink text-sm font-semibold text-clay-dark">Back to list</Link></div><PageHeader title="Edit event" />
    <EventForm canPublish={staff.canPublish} initial={{ id: e.id, title: e.title, slug: e.slug, description: e.description, event_date: e.event_date, start_time: e.start_time ?? "", venue: e.venue, cover_url: e.cover_url, cover_alt: e.cover_alt ?? "", status: e.status, review_note: e.review_note }} /></div>);
}
