import { Section, Placeholder } from "@/components/Section";
import Icon from "@/components/Icon";
import Photo from "@/components/Photo";
import { welcome } from "@/lib/content";

export default function Welcome() {
  return (
    <Section id="welcome" tone="paper" eyebrow="Welcome" title="A word from our Mishkaham">
      <div className="grid items-center gap-10 md:grid-cols-[240px_1fr] md:gap-14">
        <div className="relative mx-auto w-44 md:w-full">
          <span aria-hidden className="absolute -inset-2.5 rounded-full bg-linear-to-br from-marigold to-clay" />
          <Photo ratio="aspect-square" className="rounded-full border-4 border-paper">
            <div aria-hidden className="grid h-full w-full place-items-center bg-linear-to-br from-forest to-leaf font-display text-6xl font-bold text-marigold">M</div>
          </Photo>
        </div>
        {welcome.message ? (
          <figure className="relative">
            <Icon name="quote" className="mb-3 h-12 w-12 text-clay/40" />
            <blockquote className="text-balance font-display text-2xl leading-relaxed text-forest sm:text-3xl">“{welcome.message}”</blockquote>
            <figcaption className="mt-5 font-semibold text-clay-dark">{welcome.by}</figcaption>
          </figure>
        ) : (
          <Placeholder className="md:p-8">
            <p className="font-semibold text-clay-dark">Welcome message to be added</p>
            <p className="mt-1">A short greeting from {welcome.by}, with his photo, goes here once he approves the words.</p>
          </Placeholder>
        )}
      </div>
    </Section>
  );
}
