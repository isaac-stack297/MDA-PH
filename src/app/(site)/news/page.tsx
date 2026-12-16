import Link from "next/link";
import Page from "@/components/Page";
import { Section, Placeholder } from "@/components/Section";
import PostCard from "@/components/news/PostCard";
import { whatsapp, TBC } from "@/lib/content";
import { getPosts } from "@/lib/cms/public";

export const metadata = {
  title: "News and statements",
  description: "Announcements, meeting notices and statements from the Mwaghavul community leadership in Port Harcourt.",
};

export default async function News() {
  const posts = await getPosts();
  const [latest, ...older] = posts;
  return (
    <Page bare accent="dusk" eyebrow="News" title="News and statements" intro="Announcements and notices from the community leadership.">
      <Section id="latest" eyebrow="Latest" title={latest ? "Newest post" : "Nothing posted yet"}>
        {latest ? (
          <PostCard post={latest} featured />
        ) : (
          <Placeholder>
            <p className="font-semibold text-clay-dark">No posts yet</p>
            <p className="mt-1 text-sm">The first announcement will appear here once leadership approves it.</p>
          </Placeholder>
        )}
      </Section>

      {older.length > 0 && (
        <Section id="earlier" tone="blush" eyebrow="Archive" title="Earlier posts">
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {older.map((p) => <li key={p.slug}><PostCard post={p} /></li>)}
          </ul>
        </Section>
      )}

      <Section id="how" tone={older.length > 0 ? "sand" : "paper"} eyebrow="About this page" title="How news is published">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3 text-lg leading-relaxed">
            <p>Every post is written by a community editor and approved by leadership before it appears here. Statements speak for the community, so nothing is published without that step.</p>
            <p>Dates, venues and names are checked before they go out. If something changes, we update the post and say so.</p>
          </div>
          <div className="space-y-3 text-lg leading-relaxed">
            <p>Have news for the community, such as a wedding, a bereavement, a graduation or a gathering? Send it to the leadership and they will decide how to share it.</p>
            <Link href="/contact" className="inline-block font-semibold text-clay-dark hover:underline">Send us news →</Link>
          </div>
        </div>
      </Section>

      <Section id="follow" tone="forest" eyebrow="Stay in touch" title="Never miss an announcement">
        <p className="max-w-2xl text-lg text-sand/85">New notices reach the community fastest on WhatsApp. Join the group, or check the events list for the next gathering.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {whatsapp ? (
            <a href={whatsapp} className="rounded-full bg-gold px-6 py-3 text-center font-semibold text-forest-deep transition hover:brightness-110">Join our WhatsApp group</a>
          ) : (
            <span className="rounded-full border border-dashed border-sand/40 px-6 py-3 text-center text-sand/80">WhatsApp group link: {TBC.toLowerCase()}</span>
          )}
          <Link href="/#events" className="rounded-full border border-sand/40 px-6 py-3 text-center font-semibold text-sand transition hover:bg-sand/10">See upcoming events</Link>
        </div>
      </Section>
    </Page>
  );
}
