import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Page from "@/components/Page";
import { Placeholder } from "@/components/Section";
import PostCard from "@/components/news/PostCard";
import ShareButtons from "@/components/news/ShareButtons";
import { formatDate } from "@/lib/content";
import { getPost, getPosts } from "@/lib/cms/public";
import { sanitizeArticle } from "@/lib/cms/sanitize";

export async function generateStaticParams() {
  const posts = await getPosts();
  // Cache Components needs at least one entry; "_" is never a real post and shows the not-found page.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return post ? { title: post.title, description: post.summary } : { title: "News" };
}

export default async function Post({ params }: PageProps<"/news/[slug]">) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const posts = await getPosts();
  const i = posts.findIndex((p) => p.slug === slug);
  const newer = i > 0 ? posts[i - 1] : undefined;
  const older = i >= 0 ? posts[i + 1] : undefined;
  const more = posts.filter((p) => p.slug !== slug).slice(0, 3);
  const html = post.bodyHtml ? sanitizeArticle(post.bodyHtml) : null;
  const text = html ? html.replace(/<[^>]*>/g, " ") : post.body.join(" ");
  const minutes = Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));

  return (
    <Page bare accent="dusk" eyebrow={`${post.category} · ${formatDate(post.date)}`} title={post.title} intro={post.summary}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Breadcrumb" className="mx-auto mb-6 max-w-2xl text-sm text-ink/70">
          <Link href="/news" className="font-semibold text-clay-dark hover:underline">News</Link>
          <span aria-hidden> / </span>
          <span>{post.category}</span>
        </nav>

        <article className="mx-auto max-w-2xl">
          {post.sample && (
            <Placeholder className="mb-6">
              <p className="font-semibold text-clay-dark">Sample post</p>
              <p className="mt-1 text-sm">This is a placeholder to show the layout. It will be replaced by a real, approved announcement.</p>
            </Placeholder>
          )}
          <p className="mb-6 text-sm text-ink/70">
            <time dateTime={post.date}>{formatDate(post.date)}</time> · {minutes} min read
          </p>
          {post.coverUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.coverUrl} alt={post.coverAlt ?? ""} className="mb-6 w-full rounded-2xl" />
          )}
          {html ? (
            <div className="article text-lg leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <div className="space-y-5 text-lg leading-relaxed">
              {post.body.map((line) => <p key={line}>{line}</p>)}
            </div>
          )}
          <div className="mt-8 border-t border-forest/10 pt-6"><ShareButtons title={post.title} /></div>

          {(newer || older) && (
            <nav aria-label="More posts" className="mt-8 grid gap-3 sm:grid-cols-2">
              {newer ? (
                <Link href={`/news/${newer.slug}`} className="rounded-2xl border border-forest/15 p-4 transition hover:bg-forest/5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-clay-dark">← Newer</span>
                  <span className="mt-1 block text-forest">{newer.title}</span>
                </Link>
              ) : <span />}
              {older && (
                <Link href={`/news/${older.slug}`} className="rounded-2xl border border-forest/15 p-4 text-left transition hover:bg-forest/5 sm:text-right">
                  <span className="text-xs font-semibold uppercase tracking-wider text-clay-dark">Older →</span>
                  <span className="mt-1 block text-forest">{older.title}</span>
                </Link>
              )}
            </nav>
          )}
          <Link href="/news" className="mt-8 inline-block font-semibold text-clay-dark hover:underline">← All news</Link>
        </article>

        {more.length > 0 && (
          <section aria-labelledby="more-news" className="mt-14">
            <h2 id="more-news" className="mb-5 text-2xl text-forest">More from the community</h2>
            <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => <li key={p.slug}><PostCard post={p} /></li>)}
            </ul>
          </section>
        )}
      </div>
    </Page>
  );
}
