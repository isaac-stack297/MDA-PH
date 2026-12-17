import { requireStaff } from "@/lib/cms/auth";
import List from "@/components/admin/List";

export default async function EventsList({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff();
  const { status } = await searchParams;
  return <List table="events" base="/admin/events" title="Events" newLabel="New event" icon="calendar" status={status} />;
}
