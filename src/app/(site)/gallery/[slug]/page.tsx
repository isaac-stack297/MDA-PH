import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { formatDate } from "@/lib/content";
import { getAlbum, getAlbums } from "@/lib/cms/public";

export async function generateStaticParams() {
  const albums = await getAlbums();
  return albums.length ? albums.map((a) => ({ slug: a.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/gallery/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = await getAlbum(slug);
  return r ? { title: r.album.title, description: r.album.description || undefined } : { title: "Gallery" };
}

export default async function Album({ params }: PageProps<"/gallery/[slug]">) {
  const { slug } = await params;
  const r = await getAlbum(slug);
  if (!r) notFound();
  const { album, items } = r;
  return (
    <Page bare accent="clay" eyebrow={album.date ? formatDate(album.date) : "Gallery"} title={album.title} intro={album.description || undefined}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <Link href="/gallery" className="mb-6 inline-block font-semibold text-clay-dark hover:underline">← All albums</Link>
        {items.length === 0 ? <p className="text-lg">This album has no photos yet.</p> : (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {items.map((i) => (
              <li key={i.id} className="overflow-hidden rounded-xl bg-sand">
                {i.kind === "image" ? (
                  <a href={i.url} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={i.url} alt={i.alt} loading="lazy" className="aspect-square w-full object-cover" />
                  </a>
                ) : <video src={i.url} controls preload="metadata" className="aspect-square w-full bg-ink object-cover" />}
                {i.caption && <p className="p-2 text-sm">{i.caption}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  );
}
