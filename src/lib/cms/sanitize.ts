import "server-only";
import sanitizeHtml from "sanitize-html";
import { mediaBase } from "./config";

/** Is this URL one we are willing to show as an image/video? Our R2 bucket, or this site's own files. */
export function isAllowedMediaUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  const base = mediaBase();
  if (!base) return false;
  if (!url.startsWith(base + "/")) return false;
  try { new URL(url); return true; } catch { return false; }
}

/**
 * Staff write rich text, but only a small safe subset ever reaches visitors.
 * Run this when saving AND when rendering, so a row written around the app is still harmless.
 */
export function sanitizeArticle(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "h2", "h3", "strong", "em", "u", "s", "a", "ul", "ol", "li", "blockquote", "hr", "img", "video", "code", "pre"],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "width", "height", "loading", "decoding"],
      video: ["src", "poster", "controls", "preload", "playsinline"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"], video: ["http", "https"] },
    allowProtocolRelative: false,
    transformTags: {
      a: (tag, attribs) => {
        const external = /^https?:/i.test(attribs.href ?? "");
        return { tagName: "a", attribs: { ...attribs, ...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {}) } };
      },
      img: (tag, attribs) => ({ tagName: "img", attribs: { ...attribs, loading: "lazy", decoding: "async" } }),
      video: (tag, attribs) => ({ tagName: "video", attribs: { ...attribs, controls: "controls", preload: "metadata", playsinline: "playsinline" } }),
    },
    exclusiveFilter: (frame) =>
      ((frame.tag === "img" || frame.tag === "video") && !isAllowedMediaUrl(frame.attribs.src)) ||
      (frame.tag === "p" && !frame.text.trim() && !frame.mediaChildren.length),
  });
}
