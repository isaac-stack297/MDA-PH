"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import mwaghavulLogo from "../../public/brand/mwaghavul-logo.png";
import Icon from "./Icon";
import { nav, site } from "@/lib/content";

function Logo({ onClick, preload = false }: { onClick?: () => void; preload?: boolean }) {
  return (
    <Link href="/" onClick={onClick} className="flex shrink-0 items-center gap-3">
      <span className="block h-12 w-12 shrink-0 aspect-square overflow-hidden rounded-full ring-2 ring-marigold lg:h-14 lg:w-14">
        <Image
          src={mwaghavulLogo}
          alt="Mwaghavul community emblem"
          width={56}
          height={56}
          sizes="(min-width: 1024px) 56px, 48px"
          preload={preload}
          className="h-full w-full object-contain"
        />
      </span>
      <span className="font-display text-lg font-semibold leading-tight text-forest">
        {site.short}
        <span className="hidden font-sans text-xs font-normal text-ink/70 sm:block">Plateau people, Niger Delta home</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();
  const menuBtn = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function close() {
    setOpen(false);
    menuBtn.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const focusables = () => Array.from(drawer.current?.querySelectorAll<HTMLElement>("a[href], button") ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); menuBtn.current?.focus(); return; }
      if (e.key !== "Tab") return;
      const f = focusables();
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <>
      <header className={`on-light sticky top-0 z-40 border-b border-forest/10 bg-paper/90 backdrop-blur transition-shadow ${scrolled ? "shadow-[0_8px_24px_-14px_rgba(18,64,43,.45)]" : ""}`}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6 lg:py-2">
          <Logo preload />

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.map(([href, label]) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link href={href} aria-current={active ? "page" : undefined}
                      className={`block rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-forest text-sand shadow-sm" : "text-ink/80 hover:bg-forest/10 hover:text-forest"}`}>
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <Link href="/contact#join" className="hidden rounded-full bg-clay px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-clay-dark lg:inline-block">Join</Link>

          <button ref={menuBtn} type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-menu"
            className="grid h-11 w-11 place-items-center rounded-full border border-forest/25 bg-paper text-forest transition hover:bg-forest hover:text-sand lg:hidden">
            <span className="sr-only">Open menu</span>
            <Icon name="menu" className="h-6 w-6" />
          </button>
        </div>
      </header>

      {open && (
        <div id="mobile-menu" ref={drawer} role="dialog" aria-modal="true" aria-label="Menu" className="on-light fixed inset-0 z-50 lg:hidden">
          <div aria-hidden onClick={close} className="fade-in absolute inset-0 bg-forest-deep/60 backdrop-blur-sm" />
          <div className="drawer-in absolute right-0 top-0 flex h-full w-[min(88vw,22rem)] flex-col overflow-y-auto bg-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-forest/10 p-4">
              <Logo onClick={() => setOpen(false)} />
              <button type="button" onClick={close} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-forest/25 text-forest">
                <span className="sr-only">Close menu</span>
                <Icon name="close" className="h-6 w-6" />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex-1 px-4 py-2">
              <ul>
                {nav.map(([href, label]) => {
                  const active = isActive(href);
                  return (
                    <li key={href}>
                      <Link href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined}
                        className={`flex items-center justify-between border-b border-forest/10 py-4 font-display text-2xl font-semibold ${active ? "text-clay-dark" : "text-forest"}`}>
                        {label}
                        <Icon name="arrow" className="h-5 w-5 opacity-60" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
            <div className="space-y-3 p-4">
              <Link href="/contact#join" onClick={() => setOpen(false)} className="block rounded-full bg-clay px-6 py-3.5 text-center font-bold text-white">Join the community</Link>
              <p className="text-center text-xs text-ink/70">{site.name}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
