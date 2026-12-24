import Reveal from "@/components/Reveal";
import { communityStructure } from "@/lib/content";

// Shared viewBox coordinates (800 x 360) so the SVG lines and pills stay anchored together.
const VB_W = 800;
const VB_H = 360;
const hub = { x: 400, y: 100 }; // bottom-centre of the MDA RIVERS pill (pill sits above y=100)
const leftWing = { x: 200, y: 250 }; // top-centre of the Women Wing pill (pill sits below y=250)
const rightWing = { x: 600, y: 250 }; // top-centre of the Men Wing pill (pill sits below y=250)

const pctX = (x: number) => `${(x / VB_W) * 100}%`;
const pctY = (y: number) => `${(y / VB_H) * 100}%`;

export default function Network() {
  const { eyebrow, heading, intro, centre, wings } = communityStructure;
  const [firstWing, secondWing] = wings;
  const wingNodes = [
    { name: firstWing, ...leftWing },
    { name: secondWing, ...rightWing },
  ];

  return (
    <section className="relative bg-linear-to-b from-dusk to-forest text-sand">
      {/* zigzag top edge */}
      <svg aria-hidden viewBox="0 0 1200 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-3 w-full -translate-y-[calc(100%-1px)] text-dusk sm:h-5">
        <path fill="currentColor" d={`M0 20V14${Array.from({ length: 10 }, (_, i) => `L${i * 120 + 60} 2L${(i + 1) * 120} 14`).join("")}V20z`} />
      </svg>

      <div className="mx-auto max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pb-32 sm:pt-24">
        <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-marigold">
          <span aria-hidden className="h-0.5 w-6 rounded-full bg-current" />{eyebrow}
        </p>
        <h2 className="text-balance text-3xl leading-tight sm:text-4xl lg:text-5xl">{heading}</h2>
        <span aria-hidden className="mt-4 block h-1 w-14 rounded-full bg-marigold" />
        <p className="mt-8 max-w-2xl text-lg text-sand/90">{intro}</p>

        <Reveal>
          <figure className="mt-10 rounded-3xl border border-sand/20 bg-forest-deep/60 py-4 sm:py-6 md:px-6 md:py-8">
            <figcaption className="sr-only">
              {centre}, with two wings: {firstWing} and {secondWing}.
            </figcaption>
            <div aria-hidden="true" className="relative mx-auto h-60 w-full max-w-[800px] sm:h-72 md:h-auto md:aspect-[800/360]">
              <svg viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" fill="none" className="absolute inset-0 h-full w-full">
                {wingNodes.map((wing) => (
                  <line
                    key={wing.name}
                    x1={hub.x}
                    y1={hub.y}
                    x2={wing.x}
                    y2={wing.y}
                    className="stroke-gold/60"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>
              <div
                style={{ left: pctX(hub.x), top: pctY(hub.y) }}
                className="absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full border-2 border-gold bg-clay px-5 py-2.5 text-center text-sm font-bold tracking-wide text-sand shadow-lg sm:px-7 sm:py-3 sm:text-base"
              >
                {centre}
              </div>
              {wingNodes.map((wing) => (
                <div
                  key={wing.name}
                  style={{ left: pctX(wing.x), top: pctY(wing.y) }}
                  className="absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-gold/60 bg-forest-deep px-3.5 py-2 text-center text-sm font-semibold text-sand sm:px-6 sm:py-2.5 md:text-base"
                >
                  {wing.name}
                </div>
              ))}
            </div>
          </figure>
        </Reveal>
      </div>

      {/* soft layered wave into the next section */}
      <svg aria-hidden viewBox="0 0 1200 60" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-10 w-full text-sand/30 sm:h-16">
        <path fill="currentColor" d="M0 60V22C160 2 330 6 500 24s330 26 480 6 160-14 220-6v36z" />
      </svg>
    </section>
  );
}
