import { Section } from "@/components/Section";
import { network } from "@/lib/content";

export default function Network() {
  return (
    <Section tone="forest" eyebrow="One family" title="Part of the wider Mwaghavul family">
      <p className="max-w-2xl text-lg text-sand/90">The Mwaghavul Development Association is the apex body of the Mwaghavul people, with branches at home and abroad.</p>
      <ul className="mt-8 flex flex-wrap gap-3">
        {network.map((b) => (
          <li key={b.name} className={`flex items-center gap-2 rounded-full border-2 px-5 py-3 text-sm font-semibold ${b.here ? "border-marigold bg-marigold text-forest-deep shadow-lg" : "border-sand/30 bg-sand/5 text-sand"}`}>
            <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${b.here ? "bg-clay" : "bg-marigold"}`} />
            {b.name}{b.here && <span className="ml-1 text-xs font-bold">· You are here</span>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
