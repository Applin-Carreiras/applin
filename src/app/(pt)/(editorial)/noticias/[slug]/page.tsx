import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getBlogStaticParams, buildBlogArticleMetadata } from '@/lib/seo/blog';
import BlogArticleLayout from '@/components/blog/BlogArticleLayout';
import BlogBlockRenderer from '@/components/blog/BlogBlockRenderer';
import StructuredData, { buildBlogPostingStructuredData } from '@/components/seo/StructuredData';
import { resolveArticleBySlug } from '@/lib/editorial/articleService';

export const dynamicParams = true;

export async function generateStaticParams() {
  return getBlogStaticParams('pt-BR', undefined, ['news']);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveArticleBySlug('pt-BR', slug);

  if (resolved && resolved.post.status === 'published' && resolved.post.type !== 'news') {
    return {
      metadataBase: new URL("https://applin.com.br"),
      title: resolved.post.title,
      alternates: {
        canonical: `https://applin.com.br/blog/${slug}`,
      },
    };
  }

  if (!resolved || resolved.post.status !== 'published') {
    return {
      title: 'Notícia não encontrada',
      robots: { index: false, follow: true },
    };
  }
  return buildBlogArticleMetadata(resolved.post);
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const resolved = await resolveArticleBySlug('pt-BR', slug);

  if (resolved && resolved.post.status === 'published' && resolved.post.type !== 'news') {
    permanentRedirect(`/blog/${slug}`);
  }

  if (!resolved || resolved.post.status !== 'published') {
    notFound();
  }

  const Content = () => <BlogBlockRenderer blocks={resolved.blocks} />;

  return (
    <>
      <StructuredData data={buildBlogPostingStructuredData(resolved.post, resolved.blocks)} />
      <BlogArticleLayout
        post={{ ...resolved.post, slug }}
        Content={Content}
        tocItems={resolved.tocItems}
      />
    </>
  );
}
