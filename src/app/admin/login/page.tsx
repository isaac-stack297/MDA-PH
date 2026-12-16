import Link from "next/link";
import { redirect } from "next/navigation";
import { cmsEnabled } from "@/lib/cms/config";
import { getStaff } from "@/lib/cms/auth";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  const enabled = cmsEnabled();
  if (enabled && (await getStaff())) redirect("/admin");
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <h1 className="font-display text-3xl text-forest-deep">Staff sign in</h1>
      <p className="mb-6 mt-2 text-sm">For approved editors and officers only.</p>
      {enabled ? <LoginForm /> : (
        <p role="status" className="rounded-md border border-ink/20 bg-white p-4 text-sm">
          The content system is not connected yet. Add the Supabase settings to <code>.env.local</code> as described in SETUP-CMS.md, then restart the site.
        </p>
      )}
      <p className="mt-6 text-sm"><Link href="/" className="ulink">Back to the website</Link></p>
    </div>
  );
}
