import Link from "next/link";
import { announcement } from "@/lib/content";

export default function Announcement() {
  if (!announcement) return null;
  return (
    <div className="bg-marigold bg-linear-to-r from-marigold via-gold to-marigold text-forest-deep">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2.5 text-center text-sm font-semibold sm:px-6">
        <span className="flex items-center gap-2"><span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-clay" />{announcement.text}</span>
        <Link href={announcement.href} className="ulink font-bold">{announcement.label} →</Link>
      </div>
    </div>
  );
}
