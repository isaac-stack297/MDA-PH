import Link from "next/link";
import Toc from "@/components/Toc";
import Page, { Card } from "@/components/Page";
import { Section } from "@/components/Section";
import ContactForm from "@/components/contact/ContactForm";
import { channels, findUs, TBC, whatsapp } from "@/lib/content";

export const metadata = {
  title: "Contact and membership",
  description: "Join the Mwaghavul community in Port Harcourt, send a message to the leadership, or find our meeting venue.",
};

const toc = [
  ["reach-us", "Reach us"],
  ["join", "Join"],
  ["message", "Send a message"],
  ["wider", "Wider family"],
];

const known = (v: string) => v && v !== TBC;
const digits = (v: string) => v.replace(/[^\d+]/g, "");

function Detail({ label, value, href, linkText }: { label: string; value: string; href?: string; linkText?: string }) {
  const ok = known(value);
  return (
    <Card>
      <p className="text-xs font-semibold uppercase tracking-wider text-clay-dark">{label}</p>
      {ok ? (
        href ? (
          <a href={href} className="mt-2 block break-words text-lg font-semibold text-forest hover:underline">{linkText ?? value}</a>
        ) : (
          <p className="mt-2 break-words text-lg text-forest">{value}</p>
        )
      ) : (
        <p className="mt-2 text-lg text-ink/60">{TBC}</p>
      )}
    </Card>
  );
}

export default function Contact() {
  const phoneOk = known(findUs.phone);
  const emailOk = known(findUs.email) || Boolean(channels.email);
  const email = known(findUs.email) ? findUs.email : channels.email;
  return (
    <Page bare accent="forest" eyebrow="Contact" title="Contact and membership" intro="Join the community, ask a question, or find us in Port Harcourt.">
      <Toc items={toc} />

      <Section id="reach-us" eyebrow="Get in touch" title="Reach us and find us">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Meeting venue" value={findUs.venue} href={channels.mapLink || undefined} linkText={`${findUs.venue} (open map)`} />
          <Detail label="Meeting time" value={findUs.time} />
          <Detail label="Phone" value={findUs.phone} href={phoneOk ? `tel:${digits(findUs.phone)}` : undefined} />
          <Detail label="Email" value={emailOk ? email : TBC} href={emailOk ? `mailto:${email}` : undefined} />
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {whatsapp ? (
            <a href={whatsapp} className="rounded-full bg-clay px-6 py-3 text-center font-semibold text-white transition hover:bg-clay-dark">Join our WhatsApp group</a>
          ) : (
            <span className="rounded-full border-2 border-dashed border-clay/40 px-6 py-3 text-center text-ink/70">WhatsApp group link: {TBC.toLowerCase()}</span>
          )}
          <Link href="/#events" className="rounded-full border border-forest/25 px-6 py-3 text-center font-semibold text-forest transition hover:bg-forest/5">See upcoming events</Link>
        </div>
      </Section>

      <Section id="join" tone="blush" eyebrow="Membership" title="Join the community">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div className="space-y-4 text-lg leading-relaxed">
            <p>If you are a Mwaghavul son or daughter in Port Harcourt, or a family member or friend, we would love to know you.</p>
            <p>Tell us a little about yourself. A leader will get in touch. New to the city? Tick the box and someone will help you settle in.</p>
            <p className="text-base text-ink/70">Online registration with a member account is coming. For now, this form prepares a message you send to the leadership.</p>
            <p className="text-base">Dues and giving are coming soon. See <Link href="/leadership" className="font-semibold text-clay-dark hover:underline">who leads us</Link>.</p>
          </div>
          <Card className="sm:p-8"><ContactForm variant="join" channels={channels} /></Card>
        </div>
      </Section>

      <Section id="message" eyebrow="Questions and notices" title="Send a message">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
          <div className="space-y-4 text-lg leading-relaxed">
            <p>Have a question for the leadership, a welfare need, or news you would like shared? Write to us here.</p>
            <p className="text-base text-ink/70">For news about weddings, bereavements, graduations and gatherings, see <Link href="/news" className="font-semibold text-clay-dark hover:underline">how news is published</Link>.</p>
          </div>
          <Card className="sm:p-8"><ContactForm variant="message" channels={channels} /></Card>
        </div>
      </Section>

      <Section id="wider" tone="forest" eyebrow="Beyond Port Harcourt" title="Part of the wider Mwaghavul family">
        <p className="max-w-2xl text-lg text-sand/85">Looking for the Mwaghavul Development Association, or a branch in another city? Our About page explains how the branches fit together.</p>
        <Link href="/about#mda" className="mt-6 inline-block rounded-full bg-gold px-6 py-3 font-semibold text-forest-deep transition hover:brightness-110">See the MDA and its branches</Link>
      </Section>
    </Page>
  );
}
