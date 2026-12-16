import { Section } from "@/components/Section";
import { Card } from "@/components/Page";
import { calendarLink } from "@/lib/content";
import { getUpcomingEvents } from "@/lib/cms/public";

export default async function Events() {
  const events = await getUpcomingEvents();
  return (
    <Section id="events" tone="dusk" eyebrow="Gatherings" title="Upcoming events" action={{ href: "/events", label: "All events" }}>
      {events.length === 0 && <p className="text-lg text-sand/90">No events are scheduled right now. Check back soon.</p>}
      <div className="grid gap-6 md:grid-cols-2">
        {events.map((e) => {
          const d = e.date ? new Date(e.date + "T00:00:00Z") : null;
          return (
            <Card key={e.slug || e.title} className="lift flex gap-5">
              <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border-t-[10px] border-clay bg-forest text-center text-sand shadow-md">
                {d ? (
                  <span><span className="block font-display text-4xl font-bold leading-none">{d.getUTCDate()}</span><span className="text-xs font-bold uppercase tracking-wider text-marigold">{d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</span></span>
                ) : (
                  <span className="px-1 text-xs font-bold uppercase tracking-wider text-marigold">Date TBC</span>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-xl text-forest sm:text-2xl">{e.title}</h3>
                <p className="mt-1 text-sm text-ink/75">Venue: {e.venue}</p>
                {e.time && <p className="mt-1 text-sm text-ink/75">Time: {e.time}</p>}
                {e.description && <p className="mt-1 text-sm text-ink/75">{e.description.length > 140 ? e.description.slice(0, 140) + "…" : e.description}</p>}
                {e.date && (
                  <a href={calendarLink(e.title, e.date, e.venue)} target="_blank" rel="noopener noreferrer" className="ulink mt-3 inline-block text-sm font-bold text-clay-dark">Add to calendar</a>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </Section>
  );
}
