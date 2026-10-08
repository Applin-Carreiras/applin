import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import BlogBlockRenderer from "@/components/blog/BlogBlockRenderer";
import { resolveArticleBySlug } from "@/lib/editorial/articleService";
import type { BlogPostSlug } from "@/lib/seo/blog";
import { assertDraftAccess } from "@/lib/editorial/draftGuard";
import DraftActionBar from "../DraftActionBar";

export const dynamic = "force-dynamic";

interface DraftPreviewPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: DraftPreviewPageProps): Promise<Metadata> {
  await assertDraftAccess(searchParams);

  const { slug } = await params;
  const resolved = await resolveArticleBySlug("pt-BR", slug, { skipCache: true });

  if (!resolved) {
    return {
      title: "Rascunho não encontrado | Applin",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: `[Preview] ${resolved.post.title} | Applin`,
    description: resolved.post.description || resolved.post.excerpt,
    robots: { index: false, follow: false },
  };
}

export default async function DraftPreviewPage({
  params,
  searchParams,
}: DraftPreviewPageProps) {
  // Exige autorização estrita (cookie de sessão válido ou chave de acesso) -> caso contrário retorna 404
  await assertDraftAccess(searchParams);

  const { slug } = await params;

  // Carrega o artigo com cache desabilitado (tempo real direto do banco)
  const resolved = await resolveArticleBySlug("pt-BR", slug, { skipCache: true });

  if (!resolved) {
    notFound();
  }

  const Content = () => <BlogBlockRenderer blocks={resolved.blocks} />;

  return (
    <div className="relative min-h-screen">
      {/* Barra superior de controle editorial */}
      <DraftActionBar
        articleId={resolved.post.articleId}
        slug={slug}
        type={resolved.post.type}
        status={resolved.post.status}
        authorName={resolved.post.authorName}
        updatedAt={resolved.post.updatedAt}
      />

      {/* Layout fiel do artigo idêntico à produção */}
      <BlogArticleLayout
        post={{ ...resolved.post, slug: slug as BlogPostSlug }}
        Content={Content}
        tocItems={resolved.tocItems}
      />
    </div>
  );
}
