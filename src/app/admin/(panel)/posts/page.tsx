import { requireStaff } from "@/lib/cms/auth";
import List from "@/components/admin/List";

export default async function PostsList({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireStaff();
  const { status } = await searchParams;
  return <List table="posts" base="/admin/posts" title="Articles" newLabel="New article" icon="edit" status={status} />;
}
