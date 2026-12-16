import Link from "next/link";
import Hills from "@/components/Hills";
import Photo from "@/components/Photo";
import { site } from "@/lib/content";

function HeroArt() {
  return (
    <svg aria-hidden viewBox="0 0 400 440" className="h-full w-full">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2a4e" />
          <stop offset=".45" stopColor="#a84b23" />
          <stop offset="1" stopColor="#f2b134" />
        </linearGradient>
        <radialGradient id="glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff3c4" stopOpacity=".95" />
          <stop offset="1" stopColor="#f2b134" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="440" fill="url(#sky)" />
      <circle cx="262" cy="232" r="120" fill="url(#glow)" />
      <circle cx="262" cy="232" r="46" fill="#fff3c4" />
      <path d="M70 90q8-9 16 0M110 64q7-8 14 0M150 100q6-7 12 0" stroke="#f7f2e9" strokeOpacity=".7" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M0 292c50-52 100-60 150-24s90 14 130-30 80-20 120 4v198H0z" fill="#2f7a52" />
      <ellipse cx="318" cy="276" rx="34" ry="20" fill="#14513a" />
      <ellipse cx="344" cy="288" rx="22" ry="14" fill="#12402b" />
      <path d="M0 346c70-46 130-46 192-8s122 10 208-26v128H0z" fill="#12402b" />
      <ellipse cx="92" cy="338" rx="30" ry="17" fill="#0b2a1c" />
      <path d="M0 398c90-30 180-20 260 6s100 6 140-10v46H0z" fill="#0b2a1c" />
    </svg>
  );
}

export default function Hero() {
  const [first, ...rest] = site.name.split(", ");
  return (
    <section className="hero-sky relative overflow-hidden text-sand">
      <div aria-hidden className="pattern-dots absolute inset-0" />
      <div aria-hidden className="float absolute -left-10 top-24 h-36 w-36 rounded-full bg-marigold/15 blur-2xl" />
      <div aria-hidden className="drift absolute right-1/3 top-12 hidden h-3 w-3 rounded-full bg-marigold sm:block" />
      <div aria-hidden className="float absolute bottom-40 left-1/4 hidden h-2.5 w-2.5 rotate-45 bg-sand/60 sm:block" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-36 pt-14 sm:px-6 sm:pb-44 sm:pt-24 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-sand/25 bg-black/25 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-marigold">Mwaghavul Development Association</p>
          <h1 className="text-balance text-5xl leading-[1.04] sm:text-6xl lg:text-7xl">
            <span>{first}, </span>
            <span className="block text-marigold">{rest.join(", ")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-sand/90 sm:text-xl">Keeping our people, language and culture connected, far from the Plateau.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact#join" className="rounded-full bg-marigold px-8 py-4 text-center font-bold text-forest-deep shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0">Join the community</Link>
            <Link href="/about" className="rounded-full border-2 border-sand/50 px-8 py-4 text-center font-bold transition hover:-translate-y-0.5 hover:bg-sand/10 active:translate-y-0">Our story</Link>
          </div>
        </div>
        <div className="relative mx-auto hidden w-full max-w-sm sm:block lg:max-w-none">
          <div aria-hidden className="absolute -bottom-4 -right-4 h-full w-full rounded-3xl border-4 border-marigold/80" />
          <Photo ratio="aspect-[10/11]" className="rounded-3xl border-4 border-sand/20 shadow-2xl"><HeroArt /></Photo>
        </div>
      </div>
      <Hills className="absolute inset-x-0 bottom-0 h-24 w-full sm:h-36" front="text-paper" mid="text-leaf/60" back="text-white/10" />
    </section>
  );
}
