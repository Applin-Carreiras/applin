import type { BlogPost } from "@/lib/seo/blog";
import MinimalistArticleCarousel from "@/components/editorial/MinimalistArticleCarousel";

interface BlogHubClusterSectionProps {
  id: string;
  title: string;
  description: string;
  posts: readonly BlogPost[];
}

export default function BlogHubClusterSection({ id, title, description, posts }: BlogHubClusterSectionProps) {
  if (!posts.length) return null;
  return (
    <section className="border-t border-border pt-10" aria-labelledby={`${id}-title`}>
      <MinimalistArticleCarousel
        articles={posts}
        badge="Tema"
        title={title}
        titleId={`${id}-title`}
        subtitle={description}
        ariaLabel={`Artigos do tema ${title}`}
        headingLevel="h2"
      />
    </section>
  );
}
