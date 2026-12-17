import Link from "next/link";
import Icon from "@/components/Icon";
import { requireStaff } from "@/lib/cms/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader, panel, StatusBadge } from "@/components/admin/ui";

const kinds = [["posts", "posts", "Article"], ["events", "events", "Event"], ["gallery_albums", "gallery", "Album"]];
const actions = [["/admin/posts/new", "Write an article", "edit"], ["/admin/events/new", "Add an event", "calendar"], ["/admin/gallery/new", "Create an album", "camera"], ["/admin/media", "Upload files", "spark"]];

export default async function Dashboard() {
  const staff = await requireStaff();
  const supabase = await createClient();
  const rows = (await Promise.all(kinds.map(async ([table, path, kind]) => {
    const { data } = await supabase.from(table).select("*").in("status", ["draft", "pending"]).order("updated_at", { ascending: false }).limit(100);
    return (data ?? []).map((r) => ({ id: r.id as string, title: r.title as string, status: r.status as string, note: r.review_note as string | null, at: String(r.updated_at), href: `/admin/${path}/${r.id}`, kind }));
  }))).flat().sort((a, b) => b.at.localeCompare(a.at));

  const pending = rows.filter((r) => r.status === "pending");
  const drafts = rows.filter((r) => r.status === "draft");
  const returned = drafts.filter((r) => r.note);
  const stats = staff.canPublish
    ? [["Waiting for your approval", pending.length], ["Drafts in progress", drafts.length], ["Sent back", returned.length]]
    : [["Drafts", drafts.length], ["Sent back for changes", returned.length], ["With an approver", pending.length]];
  const queues = staff.canPublish
    ? [{ title: "Review queue", empty: "Nothing is waiting for approval.", items: pending }, { title: "Drafts", empty: "No drafts.", items: drafts }]
    : [{ title: "Continue writing", empty: "No drafts. Start something new above.", items: [...returned, ...drafts.filter((r) => !r.note)] }, { title: "With an approver", empty: "Nothing has been submitted.", items: pending }];

  return (
    <div className="space-y-8">
      <PageHeader title={staff.canPublish ? "Approver dashboard" : "Editor dashboard"} text={staff.canPublish ? "Check what has been submitted, then publish it or send it back." : "Write, save drafts and submit them for approval."} />
      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, n], i) => (
          <div key={label} className={`rounded-2xl p-5 ${i === 0 ? "bg-forest text-sand" : "bg-blush text-forest-deep"}`}>
            <dt className="text-sm font-semibold">{label}</dt><dd className="mt-2 font-display text-4xl">{n}</dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {actions.map(([href, label, icon]) => (
          <Link key={href} href={href} className={`${panel} flex flex-col gap-3 font-semibold text-forest hover:border-marigold`}><Icon name={icon} className="h-6 w-6 text-clay" />{label}</Link>
        ))}
      </div>
      {queues.map((q) => (
        <section key={q.title} className={panel}>
          <h2 className="text-xl text-forest">{q.title}</h2>
          {!q.items.length ? <p className="mt-3 text-ink/70">{q.empty}</p> : (
            <ul className="mt-2 divide-y divide-forest/10">
              {q.items.slice(0, 8).map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="flex items-center justify-between gap-3 py-3 hover:bg-sand">
                    <span className="min-w-0"><span className="block truncate font-semibold">{r.title}</span><span className="block truncate text-sm text-ink/60">{r.kind}{r.status === "draft" && r.note ? `, sent back: ${r.note}` : ""}</span></span>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
