import { Section } from "@/components/Section";
import PostCard from "@/components/news/PostCard";
import { getPosts } from "@/lib/cms/public";

export default async function News() {
  const posts = await getPosts();
  return (
    <Section tone="paper" eyebrow="Stay informed" title="Latest news" action={{ href: "/news", label: "All news" }}>
      {posts.length === 0 ? <p className="text-lg">No news has been published yet. Check back soon.</p> : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 3).map((p) => <li key={p.slug}><PostCard post={p} /></li>)}
        </ul>
      )}
    </Section>
  );
}
