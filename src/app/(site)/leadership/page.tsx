import Link from "next/link";
import Toc from "@/components/Toc";
import Page, { Card } from "@/components/Page";
import { Section, Placeholder } from "@/components/Section";
import Avatar from "@/components/leadership/Avatar";
import { leadershipReviewed, officers, wings, whatsapp, TBC } from "@/lib/content";

export const metadata = {
  title: "Leadership",
  description: "The Mishkaham, officers, Women Wing and Youth Wing serving the Mwaghavul community in Port Harcourt.",
};

const toc = [
  ["mishkaham", "The Mishkaham"],
  ["officers", "Officers"],
  ["wings", "Women and Youth"],
  ["elders", "Elders"],
  ["selection", "How leaders are chosen"],
  ["reach-us", "Reach the leadership"],
];

export default function Leadership() {
  return (
    <Page bare accent="leaf" eyebrow="Leadership" title="The people who serve our community" intro="The Mishkaham and officers leading the Mwaghavul community in Port Harcourt.">
      <Toc items={toc} />

      <Section id="mishkaham" eyebrow="Head of the community" title="Our Mishkaham">
        {!leadershipReviewed && (
          <Placeholder className="mb-8">
            <p className="font-semibold text-clay-dark">Awaiting confirmation by the Mishkaham</p>
            <p className="mt-1 text-sm">Names, offices and photos on this page are placeholders until the Mishkaham confirms the officer list.</p>
          </Placeholder>
        )}
        <div className="grid items-start gap-6 md:grid-cols-[auto_1fr] md:gap-10">
          <div className="mx-auto md:mx-0"><Avatar label="M" size="lg" /></div>
          <div className="space-y-4">
            <div>
              <h3 className="text-2xl text-forest">Name to be confirmed</h3>
              <p className="text-ink/70">Mishkaham, Port Harcourt</p>
            </div>
            <Placeholder>
              <p className="font-semibold text-clay-dark">Biography and photo to be added</p>
              <p className="mt-1 text-sm">A short profile, written or approved by the Mishkaham himself, goes here.</p>
            </Placeholder>
            <p className="text-ink/75">
              Want to know what the title means? <Link href="/about#mishkaham" className="font-semibold text-clay hover:underline">Read about the Mishkaham</Link>. See his welcome on the <Link href="/#welcome" className="font-semibold text-clay hover:underline">home page</Link>.
            </p>
          </div>
        </div>
      </Section>

      <Section id="officers" tone="blush" eyebrow="The executive" title="Officers">
        <p className="mb-6 max-w-2xl text-ink/75">The officers who run the community&apos;s day-to-day work. The list of offices below is a starting point and will follow the community&apos;s own constitution.</p>
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {officers.map((o) => (
            <li key={o.role}>
              <Card className="h-full p-4 text-center sm:p-6">
                <div className="mx-auto mb-3 w-fit"><Avatar label={o.role} /></div>
                <h3 className="text-base text-forest sm:text-lg">{o.role}</h3>
                <p className="mt-1 text-sm text-ink/60">{o.name ?? "Name to be confirmed"}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="wings" eyebrow="Wings" title="Women Wing and Youth Wing">
        <div className="grid gap-5 md:grid-cols-2">
          {wings.map((w) => (
            <Card key={w.title}>
              <div className="flex items-center gap-4">
                <Avatar label={w.title} />
                <div>
                  <h3 className="text-xl text-forest">{w.title}</h3>
                  <p className="text-sm text-ink/60">{w.role}: {w.name ?? "Name to be confirmed"}</p>
                </div>
              </div>
              <p className="mt-4 text-ink/75">{w.text}</p>
            </Card>
          ))}
        </div>
        <p className="mt-6 text-ink/75">The wings are also part of the wider association. <Link href="/about#mda" className="font-semibold text-clay hover:underline">See the MDA and its branches</Link>.</p>
      </Section>

      <Section id="elders" tone="paper" eyebrow="Counsel" title="Council of elders">
        <Placeholder>
          <p className="font-semibold text-clay-dark">Elders to be added</p>
          <p className="mt-1 text-sm">If the community has a council of elders or board of trustees, its members and role will be listed here.</p>
        </Placeholder>
      </Section>

      <Section id="selection" eyebrow="Governance" title="How leaders are chosen">
        <Placeholder>
          <p className="font-semibold text-clay-dark">Process to be confirmed</p>
          <p className="mt-1 text-sm">How officers are chosen, how long they serve and how members take part will be set out here once the community supplies its constitution.</p>
        </Placeholder>
      </Section>

      <Section id="reach-us" tone="forest" eyebrow="Get in touch" title="Reach the leadership">
        <p className="max-w-2xl text-lg text-sand/85">Have a question, a welfare need or an idea for the community? Send a message and the right officer will respond.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact" className="rounded-full bg-gold px-6 py-3 text-center font-semibold text-forest-deep transition hover:brightness-110">Contact us</Link>
          {whatsapp ? (
            <a href={whatsapp} className="rounded-full border border-sand/40 px-6 py-3 text-center font-semibold text-sand transition hover:bg-sand/10">Join our WhatsApp group</a>
          ) : (
            <span className="rounded-full border border-dashed border-sand/40 px-6 py-3 text-center text-sand/80">WhatsApp group link: {TBC.toLowerCase()}</span>
          )}
          <Link href="/#join" className="rounded-full border border-sand/40 px-6 py-3 text-center font-semibold text-sand transition hover:bg-sand/10">Become a member</Link>
        </div>
      </Section>
    </Page>
  );
}
