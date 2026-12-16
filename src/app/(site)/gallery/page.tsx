import Link from "next/link";
import Page, { Card } from "@/components/Page";
import { Section, Placeholder } from "@/components/Section";
import { formatDate } from "@/lib/content";
import { getAlbums } from "@/lib/cms/public";

export const metadata = { title: "Gallery", description: "Photos and videos from Mwaghavul community life in Port Harcourt." };

export default async function Gallery() {
  const albums = await getAlbums();
  return (
    <Page bare accent="clay" eyebrow="Gallery" title="Photo gallery" intro="Moments from community life.">
      <Section id="albums" eyebrow="Albums" title="Browse by occasion">
        {albums.length === 0 ? (
          <Placeholder><p className="font-semibold text-clay-dark">No albums yet</p><p className="mt-1 text-sm">Photos will appear here once leadership approves an album.</p></Placeholder>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((a) => (
              <li key={a.slug}>
                <Link href={`/gallery/${a.slug}`} className="group block h-full">
                  <Card className="lift h-full overflow-hidden p-0">
                    {a.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.coverUrl} alt={a.coverAlt ?? ""} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    ) : <div aria-hidden className="aspect-[4/3] w-full bg-linear-to-br from-forest to-leaf" />}
                    <div className="p-5">
                      <h2 className="text-xl text-forest group-hover:underline">{a.title}</h2>
                      <p className="mt-1 text-sm text-ink/75">{a.date ? formatDate(a.date) + " · " : ""}{a.count} item{a.count === 1 ? "" : "s"}</p>
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </Page>
  );
}
