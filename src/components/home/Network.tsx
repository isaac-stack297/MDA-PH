import Reveal from "@/components/Reveal";
import { network } from "@/lib/content";

// Positions (% of the panel) for the branches around the headquarters, in list order.
const slots = [[18, 66], [22, 20], [78, 20], [82, 66]];
const hub = [50, 36];

export default function Network() {
  let next = 0;
  const nodes = network.map((b) => {
    const hq = b.name.includes("HQ");
    const [x, y] = hq ? hub : b.here ? [50, 82] : slots[next++ % slots.length];
    return { ...b, hq, x, y };
  });

  return (
    <section className="relative bg-linear-to-b from-dusk to-forest text-sand">
      {/* zigzag top edge */}
      <svg aria-hidden viewBox="0 0 1200 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-3 w-full -translate-y-[calc(100%-1px)] text-dusk sm:h-5">
        <path fill="currentColor" d={`M0 20V14${Array.from({ length: 10 }, (_, i) => `L${i * 120 + 60} 2L${(i + 1) * 120} 14`).join("")}V20z`} />
      </svg>

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pb-32 sm:pt-24">
        <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-marigold">
          <span aria-hidden className="h-0.5 w-6 rounded-full bg-current" />One family
        </p>
        <h2 className="text-balance text-3xl leading-tight sm:text-4xl lg:text-5xl">Part of the wider Mwaghavul family</h2>
        <span aria-hidden className="mt-4 block h-1 w-14 rounded-full bg-marigold" />
        <p className="mt-8 max-w-2xl text-lg text-sand/90">The Mwaghavul Development Association is the apex body of the Mwaghavul people, with branches at home and abroad.</p>

        <Reveal>
          <div className="relative mt-10 h-72 rounded-3xl border border-sand/20 bg-forest-deep/60 sm:h-96">
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" className="absolute inset-0 h-full w-full">
              <ellipse cx="50" cy="51" rx="33" ry="33" className="stroke-gold/35" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
              {nodes.filter((n) => !n.hq).map((n) => (
                <line key={n.name} x1={hub[0]} y1={hub[1]} x2={n.x} y2={n.y} className={n.here ? "stroke-marigold" : "stroke-gold/55"} strokeWidth={n.here ? 3 : 1.5} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <ul>
              {nodes.map((n) => (
                <li key={n.name} style={{ left: `${n.x}%`, top: `${n.y}%` }} className={`absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border-2 text-center font-semibold ${
                  n.here ? "border-sand bg-marigold px-4 py-2.5 text-xs text-forest-deep shadow-lg sm:px-7 sm:py-3 sm:text-base"
                  : n.hq ? "border-gold bg-clay px-4 py-2 text-xs text-sand shadow-lg sm:px-7 sm:py-3 sm:text-base"
                  : "border-gold/60 bg-forest-deep px-3 py-1.5 text-xs text-sand sm:px-5 sm:py-2 sm:text-sm"}`}>
                  {n.name}{n.here && " · You are here"}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      {/* soft layered wave into the next section */}
      <svg aria-hidden viewBox="0 0 1200 60" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full text-sand/30 sm:h-16">
        <path fill="currentColor" d="M0 60V22C160 2 330 6 500 24s330 26 480 6 160-14 220-6v36z" />
      </svg>
    </section>
  );
}
