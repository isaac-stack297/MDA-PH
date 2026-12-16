import Link from "next/link";
import { Section } from "@/components/Section";
import { Card } from "@/components/Page";
import Icon from "@/components/Icon";
import { findUs } from "@/lib/content";

const rows = [
  ["Meeting venue", findUs.venue, "pin"],
  ["Meeting time", findUs.time, "clock"],
  ["Phone", findUs.phone, "phone"],
  ["Email", findUs.email, "mail"],
];

export default function FindUs() {
  return (
    <Section eyebrow="Visit us" title="Where to find us" action={{ href: "/contact", label: "Contact page" }}>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(([k, v, icon]) => (
          <Card key={k} className="lift">
            <span aria-hidden className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-forest/10 text-forest"><Icon name={icon} className="h-6 w-6" /></span>
            <p className="text-xs font-bold uppercase tracking-wider text-clay-dark">{k}</p>
            <p className="mt-2 text-lg text-forest">{v}</p>
          </Card>
        ))}
      </div>
      <p className="mt-8 text-ink/80">New to Port Harcourt? <Link href="/contact#join" className="ulink font-bold text-clay-dark">Tell us you are coming</Link> and someone will welcome you.</p>
    </Section>
  );
}
