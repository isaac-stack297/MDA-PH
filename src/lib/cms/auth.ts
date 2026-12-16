import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { branchSlug, cmsEnabled } from "./config";

export type Staff = {
  userId: string;
  email: string;
  branchId: string;
  roles: string[];
  canPublish: boolean; // approver or super admin
};

const STAFF_ROLES = ["editor", "approver", "branch_admin", "super_admin"];

/** Who is signed in, and what may they do here. Always asks the server, never trusts the browser. */
export const getStaff = cache(async (): Promise<Staff | null> => {
  if (!cmsEnabled()) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: branch } = await supabase.from("branches").select("id").eq("slug", branchSlug()).maybeSingle();
  if (!branch) return null;
  const { data: rows } = await supabase.from("roles").select("role").eq("user_id", user.id).eq("branch_id", branch.id);
  const roles = (rows ?? []).map((r: { role: string }) => r.role).filter((r: string) => STAFF_ROLES.includes(r));
  if (roles.length === 0) return null;
  return {
    userId: user.id,
    email: user.email ?? "",
    branchId: branch.id,
    roles,
    canPublish: roles.includes("approver") || roles.includes("super_admin"),
  };
});

export async function requireStaff(): Promise<Staff> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  return staff;
}
