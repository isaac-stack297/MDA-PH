import { Section } from "@/components/Section";
import { Card } from "@/components/Page";
import Icon from "@/components/Icon";
import { pillars } from "@/lib/content";

const look = [
  { icon: "users", chip: "bg-forest text-marigold" },
  { icon: "sun", chip: "bg-clay text-white" },
  { icon: "heart", chip: "bg-dusk text-marigold" },
];

export default function Pillars() {
  return (
    <Section title="What we stand for" eyebrow="Our values">
      <div className="grid gap-6 md:grid-cols-3">
        {pillars.map((p, i) => {
          const l = look[i % look.length];
          return (
            <Card key={p.title} className="lift">
              <span aria-hidden className={`mb-5 grid h-14 w-14 place-items-center rounded-2xl ${l.chip}`}><Icon name={l.icon} className="h-7 w-7" /></span>
              <h3 className="text-2xl text-forest">{p.title}</h3>
              <p className="mt-3 text-ink/80">{p.text}</p>
            </Card>
          );
        })}
      </div>
    </Section>
  );
}
