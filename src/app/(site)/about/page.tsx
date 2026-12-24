import Link from "next/link";
import Toc from "@/components/Toc";
import Page, { Card } from "@/components/Page";
import { Section, Placeholder } from "@/components/Section";
import { aboutReviewed, network } from "@/lib/content";

export const metadata = {
  title: "About",
  description: "Who the Mwaghavul people are, their story, the Mishkaham chieftaincy, the Mwaghavul Development Association and our community in Port Harcourt.",
};

const toc = [
  ["people", "Who we are"],
  ["story", "Our story"],
  ["mishkaham", "The Mishkaham"],
  ["culture", "Culture"],
  ["mda", "The MDA"],
  ["port-harcourt", "Port Harcourt"],
  ["read-more", "Read more"],
];

const glance = [
  ["Language", "Mwaghavul, a West Chadic language of the Afro-Asiatic family"],
  ["Related to", "Ngas, Mupun and Kofyar"],
  ["Homeland", "Around Mangu and Panyam, Plateau State"],
  ["Main hometown", "Mangu"],
  ["Speakers", "Estimates range from about 150,000 to 295,000, depending on the source and year"],
];

const timeline: { when: string; title: string; body: React.ReactNode }[] = [
  {
    when: "Long ago",
    title: "A Plateau homeland",
    body: "The rocky hills and caves of the Jos Plateau gave natural refuge. Farming and hunting sustained the people.",
  },
  {
    when: "Origins",
    title: "Many accounts, no single story",
    body: "Oral histories differ. Some say the Mwaghavul have always lived on the Plateau, while others describe a migration from elsewhere. Scholars say more research is needed, and elders hold knowledge that is not yet written down.",
  },
  {
    when: "Around 1909",
    title: "Colonial rule",
    body: "The Mwaghavul resisted colonial incursions. British forces pacified the Plateau around 1909, and a new system of administration followed.",
  },
  {
    when: "Colonial period",
    title: "The paramount chieftaincy",
    body: (<>The title of Mishkaham Mwaghavul unites the people under one paramount chief. <Link href="#mishkaham" className="font-semibold text-clay hover:underline">Read about the Mishkaham</Link>.</>),
  },
  {
    when: "Today",
    title: "At home and across Nigeria and the world",
    body: (<>Mwaghavul families live on the Plateau and in cities including Lagos and Port Harcourt, and abroad. <Link href="#port-harcourt" className="font-semibold text-clay hover:underline">See our Port Harcourt community</Link>.</>),
  },
];

const readings = [
  { title: "Towards a Mwaghavul History: an Exploration", by: "Joseph Dahip, Xlibris, 2011", note: "A book-length history of the Mwaghavul people.", href: null },
  { title: "Mwaghavul (Sura)", by: "Texas State University, Minority and Minoritized Languages and Cultures", note: "A free online overview of the language, culture and festivals.", href: "https://pressbooks.txst.edu/minoritylanguages/chapter/introduction-2/" },
];

export default function About() {
  return (
    <Page bare accent="clay" eyebrow="About" title="The Mwaghavul people" intro="A people of the Jos Plateau, and a community at home in Port Harcourt.">
      <Toc items={toc} />

      <Section id="people" eyebrow="Who we are" title="A people of the Jos Plateau">
        {!aboutReviewed && (
          <Placeholder className="mb-8">
            <p className="font-semibold text-clay-dark">Awaiting review by community elders</p>
            <p className="mt-1 text-sm">This history is drawn from published sources. It will be checked and corrected by the elders before it is final.</p>
          </Placeholder>
        )}
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-5 text-lg leading-relaxed">
            <p>The Mwaghavul are an ethnic group of Plateau State in north-central Nigeria. Their homeland lies around Mangu and Panyam, and Mangu is regarded as their main hometown.</p>
            <p>They speak Mwaghavul, a West Chadic language of the Afro-Asiatic family. Mupun is a closely related dialect, and Ngas and Kofyar are related languages.</p>
            <p>Wherever we live today, the same threads tie us together: our language, our festivals, our chiefs and our care for one another.</p>
          </div>
          <Card className="self-start bg-forest text-sand">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">At a glance</p>
            <dl className="mt-4 space-y-4 text-sm">
              {glance.map(([k, v]) => (
                <div key={k}><dt className="text-sand/60">{k}</dt><dd className="mt-0.5 text-base">{v}</dd></div>
              ))}
            </dl>
          </Card>
        </div>
      </Section>

      <Section id="story" tone="blush" eyebrow="History" title="Our story">
        <ol className="relative ml-3 space-y-8 border-l-2 border-forest/20 pl-8">
          {timeline.map((t) => (
            <li key={t.title} className="relative">
              <span aria-hidden className="absolute -left-10.25 top-1.5 h-4 w-4 rounded-full border-4 border-paper bg-clay" />
              <p className="text-xs font-semibold uppercase tracking-wider text-clay">{t.when}</p>
              <h3 className="mt-1 text-xl text-forest">{t.title}</h3>
              <p className="mt-2 max-w-2xl text-ink/75">{t.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="mishkaham" eyebrow="Leadership" title="The Mishkaham">
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <p className="text-lg leading-relaxed">Mishkaham is the title of a Mwaghavul chief. The Mishkaham Mwaghavul is the paramount ruler, and the title is also held by chiefs in different places where Mwaghavul people live.</p>
          </Card>
          <Card className="bg-forest text-sand">
            <h3 className="text-2xl">Our Mishkaham in Port Harcourt</h3>
            <p className="mt-2 text-sand/85">He leads the Mwaghavul community in Port Harcourt, working with a team of officers.</p>
            <Link href="/leadership" className="mt-5 inline-block font-semibold text-gold hover:underline">Meet our leaders →</Link>
          </Card>
        </div>
      </Section>

      <Section id="culture" tone="paper" eyebrow="Heritage" title="Festival and tradition">
        <div className="grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4 text-lg leading-relaxed">
            <p><strong className="text-forest">Puus Kaat</strong> is the great annual festival, held in Mangu. Its name roughly means a day of gathering. It welcomes the rains and gives thanks for harvest, with dance, music, crafts and hunting displays.</p>
            <p>People travel home for it, including many who live far away.</p>
          </div>
          <Card>
            <h3 className="text-xl text-forest">More on our culture</h3>
            <p className="mt-2 text-ink/75">Festivals, language and customs.</p>
            <Link href="/culture" className="mt-4 inline-block font-semibold text-clay hover:underline">Explore culture →</Link>
          </Card>
        </div>
      </Section>

      <Section id="mda" eyebrow="The wider family" title="Mwaghavul Development Association">
        <p className="max-w-3xl text-lg leading-relaxed">The MDA is the apex body of the Mwaghavul people, based in Mangu. It has branches at home and abroad with sub-groups such as the Men Wing and the Women Wing.</p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {network.map((b) => (
            <li key={b.name} className={`rounded-full border px-5 py-2.5 text-sm font-medium ${b.here ? "border-clay bg-clay text-white" : "border-forest/20 text-forest"}`}>
              {b.name}{b.here && <span className="ml-2 text-xs">· This community</span>}
            </li>
          ))}
        </ul>
        <Placeholder className="mt-8">
          <p className="font-semibold text-clay-dark">Constitution and history of the MDA to be added</p>
          <p className="mt-1 text-sm">Founding date, aims and constitution will be published here once supplied by the association.</p>
        </Placeholder>
      </Section>

      <Section id="port-harcourt" tone="paper" eyebrow="Home away from home" title="Our community in Port Harcourt">
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Placeholder>
            <p className="font-semibold text-clay-dark">Our community&apos;s story to be added</p>
            <p className="mt-1 text-sm">How the Port Harcourt community began, who its founders were, and what it has achieved. Elders and officers will supply this.</p>
          </Placeholder>
          <Card>
            <h3 className="text-xl text-forest">Be part of it</h3>
            <p className="mt-2 text-ink/75">Register your interest, or follow our announcements.</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href="/contact" className="rounded-full bg-clay px-5 py-3 text-center font-semibold text-white transition hover:bg-clay-dark">Join the community</Link>
              <Link href="/news" className="rounded-full border border-forest/25 px-5 py-3 text-center font-semibold text-forest transition hover:bg-forest/5">Read the news</Link>
            </div>
          </Card>
        </div>
      </Section>

      <Section id="read-more" eyebrow="Go deeper" title="Further reading">
        <ul className="grid gap-5 md:grid-cols-2">
          {readings.map((r) => (
            <li key={r.title}>
              <Card className="h-full">
                <h3 className="text-xl text-forest">{r.title}</h3>
                <p className="mt-1 text-sm text-ink/60">{r.by}</p>
                <p className="mt-2 text-ink/75">{r.note}</p>
                {r.href && <a href={r.href} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block font-semibold text-clay hover:underline">Read online →</a>}
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  );
}
