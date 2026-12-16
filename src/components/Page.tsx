import Hills from "./Hills";

type Accent = "forest" | "clay" | "leaf" | "sun" | "dusk";

export default function Page({ title, eyebrow, intro, children, bare = false, accent = "forest" }: { title: string; eyebrow?: string; intro?: string; children: React.ReactNode; bare?: boolean; accent?: Accent }) {
  return (
    <>
      <section className={`banner-${accent} relative overflow-hidden text-sand`}>
        <div aria-hidden className="pattern-dots absolute inset-0" />
        <div aria-hidden className="float absolute -right-10 top-8 hidden h-40 w-40 rounded-full bg-marigold/30 blur-2xl sm:block" />
        <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-14 sm:px-6 sm:pb-36 sm:pt-20">
          {eyebrow && (
            <p className="mb-4 inline-flex rounded-full border border-sand/25 bg-black/25 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-marigold">{eyebrow}</p>
          )}
          <h1 className="max-w-3xl text-balance text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-lg text-sand sm:text-xl">{intro}</p>}
        </div>
        <Hills className="absolute inset-x-0 bottom-0 h-16 w-full sm:h-24" />
      </section>
      {bare ? children : <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">{children}</div>}
    </>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  // A bg- class passed in replaces the default light background.
  const bg = /(^|\s)bg-/.test(className) ? "" : "bg-paper";
  // A p- class passed in replaces the default padding.
  const pad = /(^|\s)p-/.test(className) ? "" : "p-6";
  return <div className={`card rounded-2xl border border-forest/10 ${bg} ${pad} ${className}`}>{children}</div>;
}
