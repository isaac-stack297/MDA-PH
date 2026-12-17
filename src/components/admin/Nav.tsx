"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";

const links = [["/admin", "Dashboard", "sun"], ["/admin/posts", "Articles", "edit"], ["/admin/events", "Events", "calendar"], ["/admin/gallery", "Gallery", "camera"], ["/admin/media", "Media library", "spark"]];

export default function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {links.map(([href, label, icon]) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${on ? "bg-marigold text-forest-deep" : "text-sand/85 hover:bg-white/10"}`}>
            <Icon name={icon} className="h-5 w-5" />{label}
          </Link>
        );
      })}
    </nav>
  );
}
