import Link from "next/link";
import { logout } from "../actions";
import { requireStaff } from "@/lib/cms/auth";
import { btnGhost } from "@/components/admin/ui";

const links = [["/admin", "Dashboard"], ["/admin/posts", "Articles"], ["/admin/events", "Events"], ["/admin/gallery", "Gallery"], ["/admin/media", "Media library"]];

export default async function Panel({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff();
  return (
    <>
      <header className="border-b border-ink/15 bg-forest-deep text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <nav aria-label="Admin" className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
            {links.map(([h, l]) => <Link key={h} href={h} className="py-2 underline-offset-4 hover:underline">{l}</Link>)}
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden sm:inline">{staff.email} · {staff.canPublish ? "Approver" : "Editor"}</span>
            <form action={logout}><button className={`${btnGhost} !min-h-9`}>Sign out</button></form>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
    </>
  );
}
