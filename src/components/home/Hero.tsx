import Image from "next/image";
import Link from "next/link";
import mwaghavulLogo from "../../../public/brand/mwaghavul-logo.png";
import Hills from "@/components/Hills";
import { site } from "@/lib/content";

export default function Hero() {
  const [first, ...rest] = site.name.split(", ");
  return (
    <section className="hero-sky relative overflow-hidden text-sand">
      <div aria-hidden className="pattern-dots absolute inset-0" />
      <div aria-hidden className="float absolute -left-10 top-24 h-36 w-36 rounded-full bg-marigold/15 blur-2xl" />
      <div aria-hidden className="drift absolute right-1/3 top-12 hidden h-3 w-3 rounded-full bg-marigold sm:block" />
      <div aria-hidden className="float absolute bottom-40 left-1/4 hidden h-2.5 w-2.5 rotate-45 bg-sand/60 sm:block" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-36 pt-12 sm:px-6 sm:pb-44 sm:pt-20 lg:grid-cols-[1.4fr_1fr] lg:gap-8 lg:pt-24 xl:gap-12">
        <div className="order-2 lg:order-1">
          <p className="mb-5 inline-flex rounded-full border border-sand/25 bg-black/25 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-marigold">Mwaghavul Development Association</p>
          <h1 className="text-balance text-5xl leading-[1.04] sm:text-6xl lg:text-7xl">
            <span>{first}, </span>
            <span className="block text-marigold">{rest.join(", ")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-sand/90 sm:text-xl">Keeping our people, language and culture connected, even though far from the Plateau.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact#join" className="rounded-full bg-marigold px-8 py-4 text-center font-bold text-forest-deep shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0">Join the community</Link>
            <Link href="/about" className="rounded-full border-2 border-sand/50 px-8 py-4 text-center font-bold transition hover:-translate-y-0.5 hover:bg-sand/10 active:translate-y-0">Our story</Link>
          </div>
        </div>
        <div className="order-1 mx-auto flex shrink-0 items-center justify-center rounded-full bg-sand/10 p-6 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.6)] motion-safe:animate-[fadein_0.8s_ease-out] lg:order-2">
          <Image
            src={mwaghavulLogo}
            alt="Mwaghavul community emblem"
            width={680}
            height={680}
            sizes="(min-width: 1024px) 340px, (min-width: 640px) 260px, 200px"
            preload
            className="h-[200px] w-[200px] aspect-square shrink-0 rounded-full object-contain sm:h-[260px] sm:w-[260px] lg:h-[340px] lg:w-[340px]"
          />
        </div>
      </div>
      <Hills className="absolute inset-x-0 bottom-0 h-24 w-full sm:h-36" front="text-paper" mid="text-leaf/60" back="text-white/10" />
    </section>
  );
}
