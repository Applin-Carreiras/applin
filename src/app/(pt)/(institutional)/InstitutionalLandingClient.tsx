import HeroSearch from "@/components/landing/HeroSearch";
import PostFeedGrid from "@/components/landing/PostFeedGrid";
import ConversionBanner from "@/components/landing/ConversionBanner";
import { type FaqItem } from "@/components/landing/EditorialClosingSection";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { matchArticleCategory } from "@/app/(pt)/(editorial)/blog/page";
import { normalizeCategoryQuery } from "@/lib/editorial/categories";

export const EDITORIAL_PORTAL_FAQ: FaqItem[] = [
  {
    question: "Como vencer o preconceito de idade (filtro etarista) na triagem de vagas?",
    answer:
      "Para contornar filtros automáticos de idade e valorizar sua bagagem, foque nos últimos 10 a 15 anos de trajetória profissional. Apresente um resumo inicial evidenciando pontualidade, estabilidade, capacidade de resolver problemas práticos e domínio das ferramentas da sua área. Não é obrigatório incluir datas de formação antiga ou idade no cabeçalho do documento.",
  },
  {
    question: "Como colocar trabalho autônomo, diarista ou bicos no currículo?",
    answer:
      "Experiência prática sem carteira assinada tem valor real para os contratantes. Organize esse histórico sob o título 'Trabalhador Autônomo' ou 'Prestação de Serviços', informando o período de atuação, os tipos de clientes atendidos (como residências, lojas ou condomínios) e as principais tarefas executadas (manutenção, pintura, elétrica, cuidados ou transporte).",
  },
  {
    question: "Como mandar mensagem educada e profissional para vagas no WhatsApp?",
    answer:
      "Envie uma mensagem curta e respeitosa: dê 'Bom dia' ou 'Boa tarde', apresente seu nome completo, cite o nome da vaga e onde viu a divulgação. Destaque em uma frase seus anos de experiência no ofício e envie seu currículo em formato PDF com seu nome no arquivo (por exemplo: Curriculo-Carlos-Silva.pdf).",
  },
  {
    question: "Como enviar currículo em formato simples (Word ou PDF) sem ser travado por robôs (ATS)?",
    answer:
      "Sistemas de triagem como a Gupy leem com mais precisão arquivos limpos em formato Word (.docx) ou PDF de texto puro. Evite artes complexas feitas no Canva com caixas de texto sobrepostas, ícones gráficos no lugar de palavras ou fotos decorativas. Mantenha seções padrão: Dados de Contato, Objetivo, Experiência e Cursos.",
  },
  {
    question: "O Applin cobra por modelos de currículo ou serviços de revisão?",
    answer:
      "Não. O Applin opera 100% como portal editorial gratuito e aberto. Não comercializamos serviços de elaboração de currículo, não fazemos cobranças por PIX ou cartão e todos os nossos modelos e guias estão disponíveis livremente para leitura e cópia.",
  },
];

function parseArticleDate(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
}

function parseReadingMinutes(article: BlogRegistryPost): number {
  const match = (article.readingTime || "").match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 5;
}

interface InstitutionalLandingClientProps {
  posts?: readonly BlogRegistryPost[];
  searchParams?: { categoria?: string; pagina?: string; ordem?: string };
}

export default function InstitutionalLandingClient({
  posts,
  searchParams,
}: InstitutionalLandingClientProps = {}) {
  const allPosts = posts ?? (blogPostsFromRegistry as readonly BlogRegistryPost[]);
  const publishedPtPosts = allPosts
    .filter((p) => p.status === "published" && p.locale === "pt-BR" && p.type !== "news")
    .toSorted((first, second) => parseArticleDate(second) - parseArticleDate(first));

  const rawCategory = searchParams?.categoria;
  const activeCategoryId = normalizeCategoryQuery(rawCategory);
  const rawSort = searchParams?.ordem;
  const activeSort = rawSort === "rapida" || rawSort === "az" ? rawSort : "recentes";
  const currentPage = Math.max(1, Number(searchParams?.pagina) || 1);

  // Filtragem por Categoria
  const filteredArticles =
    activeCategoryId === "todos"
      ? publishedPtPosts
      : publishedPtPosts.filter((art) => matchArticleCategory(art, activeCategoryId));

  // Ordenação
  const sortedArticles = [...filteredArticles];
  if (activeSort === "rapida") {
    sortedArticles.sort((a, b) => parseReadingMinutes(a) - parseReadingMinutes(b));
  } else if (activeSort === "az") {
    sortedArticles.sort((a, b) => (a.title || "").localeCompare(b.title || "", "pt-BR"));
  }

  // Destaque Mobile
  const heroArticle =
    publishedPtPosts.find((art) => art.slug.includes("whatsapp")) ||
    publishedPtPosts[0];

  const rankedCandidates = publishedPtPosts.filter(
    (art) => art.slug !== heroArticle?.slug
  );

  const top1 =
    rankedCandidates.find((art) => art.slug.includes("50-anos")) ||
    rankedCandidates[0];
  const top2 =
    rankedCandidates.find((art) => art.slug.includes("autonomo") || art.slug.includes("bico")) ||
    rankedCandidates[1];
  const top3 =
    rankedCandidates.find((art) => art.slug.includes("logistica") || art.slug.includes("porteiro")) ||
    rankedCandidates[2];

  const topRankedArticles = [top1, top2, top3].filter(Boolean) as BlogRegistryPost[];

  return (
    <main className="container mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 space-y-8 sm:space-y-10">
      {/* COMPONENTE 1: HERO SEARCH COM BUSCA, ATALHOS RÁPIDOS E FILTROS */}
      <HeroSearch
        activeCategory={activeCategoryId}
        activeSort={activeSort}
        totalArticles={publishedPtPosts.length}
      />

      {/* COMPONENTE 2: POST FEED GRID (COM DESTAQUE MOBILE, 3 COLS DESKTOP E PAGINAÇÃO) */}
      <PostFeedGrid
        articles={sortedArticles}
        currentPage={currentPage}
        activeCategory={activeCategoryId}
        activeSort={activeSort}
        heroArticle={heroArticle}
        topRankedArticles={topRankedArticles}
        showConversionBanner={false}
      />

      {/* COMPONENTE 3: CONVERSION BANNER (ESTEIRA GRATUITA DO MODELO HARVARD) */}
      <ConversionBanner />
    </main>
  );
}
