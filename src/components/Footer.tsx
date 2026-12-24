import Image from "next/image";
import Link from "next/link";
import mwaghavulLogo from "../../public/brand/mwaghavul-logo.png";
import Icon from "./Icon";
import { nav, site, whatsapp } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="relative mt-0 bg-forest-deep bg-linear-to-b from-forest-deep to-dusk-deep text-sand">
      <svg aria-hidden viewBox="0 0 1200 60" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-5 w-full -translate-y-[calc(100%-1px)] text-forest-deep sm:h-8">
        <path fill="currentColor" d="M0 60V28C150 4 300 0 460 22s300 38 440 14 220-28 300-12v36z" />
      </svg>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="block h-16 w-16 shrink-0 aspect-square overflow-hidden rounded-full ring-2 ring-marigold">
              <Image
                src={mwaghavulLogo}
                alt=""
                width={64}
                height={64}
                sizes="64px"
                className="h-full w-full object-contain"
              />
            </span>
            <p className="font-display text-xl font-semibold text-marigold">{site.name}</p>
          </div>
          <p className="mt-4 max-w-xs text-sm text-sand/80">Keeping our people, language and culture connected, wherever we live.</p>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-bold uppercase tracking-wider text-marigold">Pages</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {nav.map(([href, label]) => <li key={href}><Link href={href} className="ulink text-sand/90 hover:text-marigold">{label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-marigold">Part of</p>
          <p className="mt-4 text-sm text-sand/90">Mwaghavul Development Association (MDA)</p>
          <p className="mt-1 text-xs text-sand/70">Official affiliation to be confirmed.</p>
        </div>
      </div>
      <div className="border-t border-sand/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-sand/70 sm:flex-row sm:px-6">
          <span>© {site.name}</span>
          <a href="#main" className="ulink font-semibold text-sand/90 hover:text-marigold">Back to top ↑</a>
        </div>
      </div>
      {whatsapp && (
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="fixed bottom-4 right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-leaf text-white shadow-xl ring-4 ring-white/70 transition hover:scale-105">
          <span className="sr-only">Join our WhatsApp group</span>
          <Icon name="whatsapp" className="h-7 w-7" />
        </a>
      )}
    </footer>
  );
}
