import Link from "next/link";
import { PageHeader } from "@/components/admin/ui";
import { requireStaff } from "@/lib/cms/auth";
import EventForm from "@/components/admin/EventForm";

export default async function NewEvent() {
  const staff = await requireStaff();
  return (<div className="space-y-6"><div><Link href="/admin/events" className="ulink text-sm font-semibold text-clay-dark">Back to list</Link></div><PageHeader title="New event" text="Save a draft at any time." />
    <EventForm canPublish={staff.canPublish} initial={{ id: null, title: "", slug: "", description: "", event_date: "", start_time: "", venue: "", cover_url: null, cover_alt: "", status: "draft", review_note: null }} /></div>);
}
