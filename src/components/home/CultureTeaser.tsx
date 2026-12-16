import Link from "next/link";
import { Section } from "@/components/Section";
import Icon from "@/components/Icon";
import { phrase } from "@/lib/content";

export default function CultureTeaser() {
  return (
    <Section tone="blush" eyebrow="Our heritage" title="Language and culture">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl rounded-bl-md bg-forest p-8 text-sand shadow-xl">
          <div aria-hidden className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-marigold/25 blur-xl" />
          <Icon name="quote" className="absolute right-6 top-6 h-10 w-10 text-sand/25" />
          <p className="relative text-xs font-bold uppercase tracking-[0.2em] text-marigold">Mwaghavul word</p>
          {phrase ? (
            <>
              <p className="relative mt-4 font-display text-5xl font-semibold">{phrase.mwaghavul}</p>
              <p className="relative mt-2 text-sand/85">{phrase.english}</p>
            </>
          ) : (
            <p className="relative mt-4 text-lg text-sand/90">Words and phrases are coming soon. Each one is checked by fluent speakers before it appears here.</p>
          )}
        </div>
        <div className="rounded-3xl bg-paper p-8 shadow-xl">
          <span aria-hidden className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-clay text-white"><Icon name="sun" className="h-7 w-7" /></span>
          <h3 className="text-2xl text-forest sm:text-3xl">Puus Kaat festival</h3>
          <p className="mt-3 text-ink/80">A festival that brings Mwaghavul people home, including some from the diaspora.</p>
          <Link href="/culture" className="ulink mt-6 inline-block font-bold text-clay-dark">Explore our culture →</Link>
        </div>
      </div>
    </Section>
  );
}
