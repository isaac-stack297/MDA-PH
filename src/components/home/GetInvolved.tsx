import Link from "next/link";
import { Section } from "@/components/Section";
import { Card } from "@/components/Page";
import Icon from "@/components/Icon";
import { whatsapp } from "@/lib/content";

const routes = [
  { title: "Join", text: "Register as a member of the Port Harcourt community.", href: "/contact#join", cta: "Register interest", icon: "userplus", card: "bg-clay text-white", body: "text-white/90", btn: "bg-paper text-clay-dark hover:bg-white" },
  { title: "Give", text: "Pay dues and support welfare projects. Online giving is coming soon.", href: null, cta: "Coming soon", icon: "heart", card: "bg-forest text-sand", body: "text-sand/90", btn: "" },
  { title: "Volunteer", text: "Offer your time and skills to events and community work.", href: "/contact", cta: "Offer to help", icon: "spark", card: "bg-dusk text-sand", body: "text-sand/90", btn: "bg-marigold text-forest-deep hover:brightness-105" },
] as const;

export default function GetInvolved() {
  return (
    <Section id="join" tone="paper" eyebrow="Take part" title="Get involved">
      <div className="grid gap-6 md:grid-cols-3">
        {routes.map((r) => (
          <Card key={r.title} className={`lift flex flex-col ${r.card}`}>
            <span aria-hidden className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-white/15"><Icon name={r.icon} className="h-7 w-7" /></span>
            <h3 className="text-3xl">{r.title}</h3>
            <p className={`mt-3 flex-1 ${r.body}`}>{r.text}</p>
            {r.href ? (
              <Link href={r.href} className={`mt-7 rounded-full px-5 py-3.5 text-center font-bold transition hover:-translate-y-0.5 ${r.btn}`}>{r.cta}</Link>
            ) : (
              <span aria-disabled className="mt-7 rounded-full border-2 border-dashed border-sand/50 px-5 py-3.5 text-center font-bold text-sand/90">{r.cta}</span>
            )}
          </Card>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-3xl bg-forest bg-linear-to-r from-forest to-leaf p-7 text-sand shadow-xl sm:flex-row">
        <p className="flex items-center gap-3 text-xl font-display font-semibold"><Icon name="whatsapp" className="h-8 w-8 shrink-0 text-marigold" />Prefer WhatsApp? Join our community group.</p>
        {whatsapp ? (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="rounded-full bg-marigold px-7 py-3.5 font-bold text-forest-deep transition hover:-translate-y-0.5 hover:brightness-105">Join WhatsApp group</a>
        ) : (
          <span className="rounded-full border-2 border-dashed border-sand/50 px-6 py-3 text-sm font-semibold text-sand/90">Group link coming soon</span>
        )}
      </div>
    </Section>
  );
}
