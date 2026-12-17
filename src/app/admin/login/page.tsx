import Hills from "@/components/Hills";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cmsEnabled } from "@/lib/cms/config";
import { getStaff } from "@/lib/cms/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const enabled = cmsEnabled();
  if (enabled && (await getStaff())) redirect("/admin");
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative flex flex-col justify-between overflow-hidden bg-forest-deep p-8 text-sand lg:p-12">
        <p className="font-display text-xl text-marigold">Mwaghavul Community, Port Harcourt</p>
        <p className="relative z-10 max-w-md py-10 font-display text-3xl leading-tight lg:pb-48 lg:text-5xl">Keeping our people informed and connected.</p>
        <Hills className="absolute inset-x-0 bottom-0 hidden h-48 w-full lg:block" back="text-leaf/30" mid="text-clay/60" front="text-marigold" />
      </div>
      <div className="on-light flex items-center justify-center bg-sand px-4 py-12">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl text-forest">Staff sign in</h1>
          <p className="mb-6 mt-2 text-sm text-ink/70">For approved editors and officers only.</p>
          {enabled ? <LoginForm /> : (
            <p role="status" className="rounded-xl border border-ink/20 bg-white p-4 text-sm">
              The content system is not connected yet. Add the Supabase settings to <code>.env.local</code> as described in SETUP-CMS.md, then restart the site.
            </p>
          )}
          <p className="mt-6 text-sm"><Link href="/" className="ulink">Back to the website</Link></p>
        </div>
      </div>
    </div>
  );
}
