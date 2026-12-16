import Page from "@/components/Page";
import { Card } from "@/components/Page";
import { Section } from "@/components/Section";
import { calendarLink, formatDate } from "@/lib/content";
import { getPastEvents, getUpcomingEvents, type PublicEvent } from "@/lib/cms/public";

export const metadata = { title: "Events", description: "Upcoming gatherings of the Mwaghavul community in Port Harcourt." };

function EventCard({ e }: { e: PublicEvent }) {
  return (
    <Card className="overflow-hidden p-0">
      {e.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.coverUrl} alt={e.coverAlt ?? ""} loading="lazy" className="aspect-video w-full object-cover" />
      )}
      <div className="p-6">
        <p className="text-sm font-bold uppercase tracking-wider text-clay-dark">{e.date ? <time dateTime={e.date}>{formatDate(e.date)}</time> : "Date to be confirmed"}{e.time ? ` · ${e.time}` : ""}</p>
        <h2 className="mt-2 text-2xl text-forest">{e.title}</h2>
        <p className="mt-1 text-sm text-ink/75">Venue: {e.venue}</p>
        {e.description && <p className="mt-3 whitespace-pre-line text-lg leading-relaxed">{e.description}</p>}
        {e.date && <a href={calendarLink(e.title, e.date, e.venue)} target="_blank" rel="noopener noreferrer" className="ulink mt-4 inline-block text-sm font-bold text-clay-dark">Add to calendar</a>}
      </div>
    </Card>
  );
}

export default async function Events() {
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents()]);
  return (
    <Page bare accent="dusk" eyebrow="Gatherings" title="Events" intro="Meetings, celebrations and community gatherings.">
      <Section id="upcoming" eyebrow="Coming up" title="Upcoming events">
        {upcoming.length === 0 ? <p className="text-lg">No events are scheduled right now. Check back soon.</p> : (
          <ul className="grid gap-6 md:grid-cols-2">{upcoming.map((e) => <li key={e.slug || e.title}><EventCard e={e} /></li>)}</ul>
        )}
      </Section>
      {past.length > 0 && (
        <Section id="past" tone="sand" eyebrow="Archive" title="Past events">
          <ul className="grid gap-6 md:grid-cols-2">{past.map((e) => <li key={e.slug}><EventCard e={e} /></li>)}</ul>
        </Section>
      )}
    </Page>
  );
}
