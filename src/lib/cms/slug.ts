export function slugify(input: string, max = 80): string {
  const s = input
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, max).replace(/-+$/g, "");
  return s || "untitled";
}
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
