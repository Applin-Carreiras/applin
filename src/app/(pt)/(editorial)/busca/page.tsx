import type { Metadata } from "next";
import Link from "next/link";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { fetchCdnEditorialIndex } from "@/lib/editorial/cdnStore";
import { searchArticles, searchArticlesFromIndex } from "@/lib/editorial/searchArticles";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getPostKicker } from "@/lib/editorial/taxonomy";

const SITE_URL = "https://applin.com.br";

interface BuscaSearchParams {
  q?: string | string[];
}

function normalizeQuery(raw: string | string[] | undefined): string {
  if (Array.isArray(raw)) return (raw[0] ?? "").trim();
  if (typeof raw === "string") return raw.trim();
  return "";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<BuscaSearchParams>;
}): Promise<Metadata> {
  const { q } = await searchParams;
  const query = normalizeQuery(q);
  const hasQuery = query.length >= 2;

  if (!hasQuery) {
    return {
      metadataBase: new URL(SITE_URL),
      title: "Buscar no Applin | Portal de Carreira e Empregabilidade",
      description:
        "Busque artigos, notícias e guias sobre currículo, carreira, emprego e empregabilidade no Applin.",
      alternates: {
        canonical: `${SITE_URL}/busca`,
        types: {
          "application/rss+xml": `${SITE_URL}/feed.xml`,
        },
      },
      robots: { index: false, follow: true },
    };
  }

  return {
    metadataBase: new URL(SITE_URL),
    title: `Busca: "${query}" | Applin`,
    description: `Resultados da busca por "${query}" em artigos, notícias e guias do Applin.`,
    alternates: {
      canonical: `${SITE_URL}/busca`,
      types: {
        "application/rss+xml": `${SITE_URL}/feed.xml`,
      },
    },
    robots: { index: false, follow: true },
  };
}

export default async function BuscaPage({
  searchParams,
}: {
  searchParams: Promise<BuscaSearchParams>;
}) {
  const { q } = await searchParams;
  const query = normalizeQuery(q);
  const hasQuery = query.length >= 2;
  const index = hasQuery ? await fetchCdnEditorialIndex() : null;
  const publishedArticles = index ? searchArticlesFromIndex(index.items) : blogPostsFromRegistry;
  const results = searchArticles(publishedArticles, query);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight text-[var(--editorial-body-text)] md:text-4xl">
        {hasQuery ? `Resultados para "${query}"` : "Buscar no Applin"}
      </h1>

      <form action="/busca" method="get" className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Buscar artigos, notícias e outros"
          placeholder="Busque por currículo, notícias, carreira, artigos, emprego e outros"
          className="w-full rounded-[var(--editorial-radius)] border border-[var(--editorial-border)] bg-white px-4 py-3 text-base text-[var(--editorial-body-text)] outline-offset-2"
        />
        <button
          type="submit"
          className="rounded-[var(--editorial-radius)] bg-[var(--cta-bg)] px-6 py-3 text-base font-bold text-[var(--cta-text,#fff)]"
        >
          Buscar
        </button>
      </form>

      {!hasQuery ? (
        <p className="mt-6 text-base text-[var(--editorial-muted-text)]">
          Digite pelo menos dois caracteres para pesquisar.
        </p>
      ) : results.length === 0 ? (
        <div className="mt-6 space-y-4">
          <p className="text-base font-medium text-[var(--editorial-body-text)]">
            Nenhum artigo encontrado para &quot;{query}&quot;.
          </p>
          <p className="text-sm text-[var(--editorial-muted-text)]">
            Tente usar menos palavras ou escolha um dos atalhos abaixo:
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/blog/como-enviar-curriculo-pelo-whatsapp"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--editorial-border)] bg-white px-4 py-2 text-sm font-semibold text-[#0A2540] hover:bg-[#0A2540] hover:text-white transition-colors"
            >
              Currículo pelo WhatsApp
            </Link>
            <Link
              href="/ferramentas/gerador-curriculo-ats"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--editorial-border)] bg-white px-4 py-2 text-sm font-semibold text-[#0A2540] hover:bg-[#0A2540] hover:text-white transition-colors"
            >
              Gerador de Currículo Grátis
            </Link>
            <Link
              href="/ferramentas/calculadora-seguro-desemprego"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--editorial-border)] bg-white px-4 py-2 text-sm font-semibold text-[#0A2540] hover:bg-[#0A2540] hover:text-white transition-colors"
            >
              Calculadora de Seguro-Desemprego
            </Link>
            <Link
              href={`/ferramentas/consulta-cbo?q=${encodeURIComponent(query)}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--editorial-border)] bg-white px-4 py-2 text-sm font-semibold text-[#0A2540] hover:bg-[#0A2540] hover:text-white transition-colors"
            >
              Buscar &quot;{query}&quot; na Consulta CBO
            </Link>
            <Link
              href="/busca"
              className="inline-flex min-h-[44px] items-center rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 transition-colors"
            >
              Limpar busca
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6">
          <p className="mb-3 text-sm text-[var(--editorial-muted-text)]">
            {results.length} resultado{results.length === 1 ? "" : "s"}
          </p>
          <ul className="divide-y divide-[var(--editorial-border)]">
            {results.map(({ article }) => (
              <li key={`${article.articleId}-${article.locale}`}>
                <Link
                  href={getBlogPostUrl(article)}
                  className="block py-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                >
                  <p className="text-xs font-bold text-[var(--cta-bg)]">{getPostKicker(article)}</p>
                  <h2 className="mt-1 text-lg font-bold leading-tight group-hover:underline">
                    {article.title}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--editorial-muted-text)]">
                    {article.excerpt}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
