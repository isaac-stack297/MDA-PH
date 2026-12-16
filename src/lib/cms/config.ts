import "server-only";

// The CMS switches on when Supabase is configured. Without it the site keeps using src/lib/content.ts.
export const cmsEnabled = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) throw new Error("Supabase is not configured (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY).");
  return { url, anon };
}

export const branchSlug = () => process.env.CMS_BRANCH_SLUG || "port-harcourt";

/** Public address that serves files from the R2 bucket, without a trailing slash. */
export const mediaBase = () => (process.env.R2_PUBLIC_BASE_URL || "").replace(/\/+$/, "");

export function r2Env() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  const endpoint = process.env.R2_ENDPOINT || (accountId ? `https://${accountId}.r2.cloudflarestorage.com` : "");
  const publicBase = mediaBase();
  if (!accessKeyId || !secretAccessKey || !bucket || !endpoint || !publicBase) return null;
  return { endpoint, bucket, accessKeyId, secretAccessKey, publicBase };
}
