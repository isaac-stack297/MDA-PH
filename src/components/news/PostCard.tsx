import Link from "next/link";
import { Card } from "@/components/Page";
import Icon from "@/components/Icon";
import { formatDate, type Post } from "@/lib/content";

const media: Record<Post["category"], string> = {
  Announcement: "from-clay to-marigold",
  Meeting: "from-forest to-leaf",
  Culture: "from-dusk to-clay",
  Welfare: "from-leaf to-gold",
  Statement: "from-dusk-deep to-forest",
};

export default function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  return (
    <Link href={`/news/${post.slug}`} className="group block h-full">
      <Card className={`card-media lift h-full overflow-hidden p-0 ${featured ? "sm:grid sm:grid-cols-[0.8fr_1.2fr]" : ""}`}>
        <div aria-hidden className={`relative grid place-items-center overflow-hidden bg-linear-to-br text-sand/80 ${media[post.category]} ${featured ? "h-32 sm:h-full" : "h-28"}`}>
          {post.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.coverUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <>
              <span className="pattern-dots absolute inset-0" />
              <Icon name="spark" className="relative h-9 w-9 transition group-hover:scale-110" />
            </>
          )}
        </div>
        <div className={featured ? "p-6 sm:p-8" : "p-6"}>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-wider">
            <span className="rounded-full bg-forest/10 px-3 py-1 text-forest">{post.category}</span>
            <time dateTime={post.date} className="text-clay-dark">{formatDate(post.date)}</time>
            {post.sample && <span className="text-ink/70">Sample</span>}
          </p>
          <h2 className={`mt-3 text-forest ${featured ? "text-2xl sm:text-3xl" : "text-xl"}`}>{post.title}</h2>
          <p className="mt-2 text-ink/80">{post.summary}</p>
          <span className="mt-4 inline-block font-bold text-clay-dark group-hover:underline">Read more →</span>
        </div>
      </Card>
    </Link>
  );
}
