import { Section } from "@/components/Section";
import { Card } from "@/components/Page";
import Avatar from "@/components/leadership/Avatar";
import { leaders } from "@/lib/content";

export default function Leaders() {
  return (
    <Section eyebrow="Leadership" title="Meet your leaders" action={{ href: "/leadership", label: "All officers" }}>
      <ul className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {leaders.slice(0, 4).map((l) => (
          <li key={l.role}>
            <Card className="lift h-full p-4 text-center sm:p-6">
              <div className="mx-auto mb-4 w-fit"><Avatar label={l.role} /></div>
              <h3 className="text-base text-forest sm:text-lg">{l.role}</h3>
              <p className="mt-1 text-sm text-ink/70">{l.name}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}
