import Link from "next/link";
import Toc from "@/components/Toc";
import Page, { Card } from "@/components/Page";
import { Section, Placeholder } from "@/components/Section";
import { cultureReviewed, phrases } from "@/lib/content";

export const metadata = {
  title: "Culture and language",
  description: "The Mwaghavul language, the Puus Kaat festival, age-grade traditions and how our community in Port Harcourt keeps its heritage alive.",
};

const toc = [
  ["language", "Our language"],
  ["puus-kaat", "Puus Kaat"],
  ["traditions", "Traditions"],
  ["words", "Words and phrases"],
  ["keeping-alive", "Keeping it alive"],
  ["share", "Share with us"],
  ["read-more", "Read more"],
];

const glance = [
  ["Name", "Mwaghavul names both the language and the people. Older writings call it Sura."],
  ["Family", "West Chadic (A3), part of the Afro-Asiatic family"],
  ["Close relatives", "Ngas and Kofyar, and the neighbouring Mupun"],
  ["Heartland", "Mangu and Panyam, Plateau State"],
];

const topics = [
  ["Dance and attire", "Traditional dress and the dances worn and performed at festivals."],
  ["Food and farming", "Staple foods, farming seasons and the hunting heritage."],
  ["Greetings and names", "How people greet, and the meaning of Mwaghavul names."],
  ["Marriage and family", "Customs around marriage, family roles and community support."],
];

const readings = [
  { title: "Mwaghavul (Sura): Culture", by: "Texas State University, Minority and Minoritized Languages and Cultures", note: "Free overview of festivals and social life.", href: "https://pressbooks.txst.edu/minoritylanguages/?p=139" },
  { title: "Mwaghavul (Sura): Introduction", by: "Texas State University", note: "The language family, its neighbours and its place in schools and society.", href: "https://pressbooks.txst.edu/minoritylanguages/?p=131" },
];

export default function Culture() {
  return (
    <Page bare accent="sun" eyebrow="Culture" title="Our culture and language" intro="What binds Mwaghavul people together, wherever we live.">
      <Toc items={toc} />

      <Section id="language" eyebrow="Language" title="Mwaghavul, our mother tongue">
        {!cultureReviewed && (
          <Placeholder className="mb-8">
            <p className="font-semibold text-clay-dark">Awaiting review by fluent speakers and elders</p>
            <p className="mt-1 text-sm">This page draws on published sources. Speakers and elders will check and correct it before it is final.</p>
          </Placeholder>
        )}
        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4 text-lg leading-relaxed">
            <p>Mwaghavul is spoken mainly around Mangu and Panyam on the Jos Plateau. It belongs to the West Chadic branch of the Afro-Asiatic family, and shares that branch with Ngas and Kofyar.</p>
            <p>It is a minority language, surrounded by larger ones. Scholars note that it is not the language of teaching in the local state schools, and that English and other languages carry more prestige. That is why passing it on at home matters.</p>
          </div>
          <Card>
            <h3 className="text-xl text-forest">At a glance</h3>
            <dl className="mt-3 space-y-3 text-sm">
              {glance.map(([k, v]) => (
                <div key={k}><dt className="font-semibold text-clay-dark">{k}</dt><dd className="text-ink/80">{v}</dd></div>
              ))}
            </dl>
          </Card>
        </div>
        <p className="mt-6 text-ink/75">For the people and their history, see <Link href="/about#people" className="font-semibold text-clay hover:underline">About</Link>.</p>
      </Section>

      <Section id="puus-kaat" tone="blush" eyebrow="Festival" title="Puus Kaat">
        <div className="grid items-start gap-8 md:grid-cols-[1.3fr_1fr]">
          <div className="space-y-4 text-lg leading-relaxed">
            <p><strong className="text-forest">Puus Kaat</strong> is an annual cultural festival, and the most important in the Mwaghavul calendar. Its name means a day of gathering, or a meeting day.</p>
            <p>It is celebrated in Mangu, our main hometown, and it reflects the farming and hunting way of life. Today it also brings Mwaghavul people home to reunite, and it is sometimes celebrated by those living far away.</p>
            <p>Puus Kaat is not only a celebration. Scholars also describe a spiritual side to it, which elders are best placed to explain.</p>
          </div>
          <div className="space-y-4">
            <Placeholder>
              <p className="font-semibold text-clay-dark">Photos and next date to be added</p>
              <p className="mt-1 text-sm">Pictures from past festivals, and how Port Harcourt families take part, will go here.</p>
            </Placeholder>
            <Card>
              <h3 className="text-xl text-forest">Gatherings near you</h3>
              <p className="mt-2 text-ink/75">See upcoming community events in Port Harcourt.</p>
              <Link href="/#events" className="mt-4 inline-block font-semibold text-clay hover:underline">See events →</Link>
            </Card>
          </div>
        </div>
      </Section>

      <Section id="traditions" eyebrow="Way of life" title="Traditions and community life">
        <div className="max-w-3xl space-y-4 text-lg leading-relaxed">
          <p>Mwaghavul society has traditionally been organised into age groups, according to when people were born. Some knowledge is also passed on within societies whose practices are for members, and this site will respect that.</p>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {topics.map(([title, text]) => (
            <li key={title}>
              <Placeholder className="h-full">
                <p className="font-semibold text-clay-dark">{title}: to be added</p>
                <p className="mt-1 text-sm">{text} Written by or checked with elders before it appears.</p>
              </Placeholder>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="words" tone="forest" eyebrow="Mwaghavul words" title="Words and phrases">
        {phrases.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {phrases.map((p) => (
              <li key={p.mwaghavul} className="rounded-2xl border border-sand/20 bg-forest p-5">
                <p className="font-display text-3xl text-sand">{p.mwaghavul}</p>
                <p className="mt-1 text-sand/85">{p.english}</p>
                <p className="mt-3 text-xs text-gold">{p.checkedBy}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="max-w-2xl space-y-4 text-lg text-sand/85">
            <p>Greetings and everyday phrases are coming soon. Every word will be spelled and explained by a fluent speaker before it is published.</p>
            <p>Do you speak Mwaghavul and want to help? We would be glad to hear from you.</p>
            <Link href="/contact" className="inline-block rounded-full bg-gold px-6 py-3 font-semibold text-forest-deep transition hover:brightness-110">Offer to help</Link>
          </div>
        )}
      </Section>

      <Section id="keeping-alive" eyebrow="Heritage" title="Keeping our heritage alive">
        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <h3 className="text-xl text-forest">Why it matters</h3>
            <p className="mt-2 text-ink/80">A language and culture continue for as long as they serve the people who carry them. Scholars point to young people as the ones who can bring Mwaghavul into music, media and everyday talk.</p>
          </Card>
          <Placeholder>
            <p className="font-semibold text-clay-dark">Our activities in Port Harcourt: to be confirmed</p>
            <p className="mt-1 text-sm">Language practice, cultural days, and youth and Women Wing programmes will be listed here once the leaders confirm them.</p>
          </Placeholder>
        </div>
        <p className="mt-6 text-ink/75">Meet the <Link href="/leadership#wings" className="font-semibold text-clay hover:underline">Women Wing and Youth Wing</Link>.</p>
      </Section>

      <Section id="share" tone="paper" eyebrow="Contribute" title="Share what you know">
        <p className="max-w-2xl text-lg leading-relaxed">This page grows with the community. If you have photos, stories, songs, proverbs or words to share, or can help check what is published here, please get in touch. Nothing goes live until elders or fluent speakers have approved it.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact" className="rounded-full bg-clay px-6 py-3 text-center font-semibold text-white transition hover:bg-clay-dark">Contact us</Link>
          <Link href="/news" className="rounded-full border border-forest/25 px-6 py-3 text-center font-semibold text-forest transition hover:bg-forest/5">Read the news</Link>
        </div>
      </Section>

      <Section id="read-more" eyebrow="Sources" title="Read more">
        <ul className="grid gap-4 md:grid-cols-2">
          {readings.map((r) => (
            <li key={r.title}>
              <Card className="h-full">
                <h3 className="text-lg text-forest">{r.title}</h3>
                <p className="mt-1 text-sm text-ink/60">{r.by}</p>
                <p className="mt-2 text-ink/80">{r.note}</p>
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-semibold text-clay hover:underline">Open the source ↗</a>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  );
}
