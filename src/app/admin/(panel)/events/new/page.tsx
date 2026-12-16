import { requireStaff } from "@/lib/cms/auth";
import EventForm from "@/components/admin/EventForm";

export default async function NewEvent() {
  const staff = await requireStaff();
  return (<div className="space-y-6"><h1 className="font-display text-3xl text-forest-deep">New event</h1>
    <EventForm canPublish={staff.canPublish} initial={{ id: null, title: "", slug: "", description: "", event_date: "", start_time: "", venue: "", cover_url: null, cover_alt: "", status: "draft", review_note: null }} /></div>);
}
