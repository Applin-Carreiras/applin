import type { Metadata } from "next";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import SavedArticlesView from "@/components/editorial/SavedArticlesView";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Artigos e Guias Salvos | Applin",
  description:
    "Acesse e consulte rapidamente os guias, modelos de currículo e tutoriais que você salvou no Applin.",
  alternates: {
    canonical: `${SITE_URL}/salvos`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function SalvosPage() {
  const allArticles = blogPostsFromRegistry;

  return (
    <main className="mx-auto my-6 max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 pt-4 md:my-10 md:pb-24">
      <BlogBreadcrumb
        title="Artigos Salvos"
        category="Meu Painel"
        categoryHref="/salvos"
      />

      <header className="mt-8 border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 md:text-4xl">
          Seus Guias e Modelos Salvos
        </h1>
        <p className="mt-2 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-2xl">
          Consulte a qualquer momento os tutoriais, roteiros de entrevista e modelos de currículo que você guardou neste aparelho.
        </p>
      </header>

      <SavedArticlesView allArticles={allArticles} />
    </main>
  );
}
