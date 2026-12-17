import { logout } from "../actions";
import { requireStaff } from "@/lib/cms/auth";
import Nav from "@/components/admin/Nav";

export default async function Panel({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff();
  return (
    <div className="on-light lg:grid lg:min-h-screen lg:grid-cols-[16rem_1fr]">
      <header className="bg-forest-deep p-4 text-sand lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <p className="mb-4 font-display text-lg text-marigold lg:mb-8">Mwaghavul PH <span className="block font-sans text-xs text-sand/70">Staff area</span></p>
        <Nav />
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-sand/15 pt-4 text-sm lg:mt-auto lg:block">
          <p className="min-w-0 truncate">{staff.email}<span className="block text-xs text-marigold">{staff.canPublish ? "Approver" : "Editor"}</span></p>
          <form action={logout} className="lg:mt-3"><button className="min-h-10 rounded-full border border-sand/30 px-4 font-semibold hover:bg-white/10">Sign out</button></form>
        </div>
      </header>
      <div className="min-w-0 px-4 py-8 sm:px-8"><div className="mx-auto max-w-5xl">{children}</div></div>
    </div>
  );
}
