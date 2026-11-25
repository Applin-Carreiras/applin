import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CheckCircle2,
  ShieldCheck,
  Zap,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Sparkles,
  Clock,
} from "lucide-react";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import ToolIcon from "@/components/editorial/ToolIcon";
import StructuredData, { buildToolSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS, getEditorialToolBySlug } from "@/lib/editorial/tools";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return EDITORIAL_TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getEditorialToolBySlug(slug);

  if (!tool) {
    return {
      title: "Ferramenta não encontrada | Applin",
    };
  }

  const canonical = `${SITE_URL}/ferramentas/${tool.slug}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: tool.seoTitle,
    description: tool.shortDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      title: tool.seoTitle,
      description: tool.shortDescription,
      url: canonical,
      type: "website",
      siteName: "Applin Carreiras",
    },
    twitter: {
      card: "summary_large_image",
      title: tool.seoTitle,
      description: tool.shortDescription,
    },
  };
}

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditorialToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getEditorialToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const isComingSoon = tool.status === "coming_soon";

  return (
    <main className="mx-auto my-6 max-w-5xl px-4 sm:px-6 lg:px-8 pb-16 pt-4 md:my-10 md:pb-24">
      {/* ─── Breadcrumb Visual ─── */}
      <BlogBreadcrumb
        category="Ferramentas Gratuitas"
        categoryHref="/ferramentas"
        title={tool.name}
      />

      {/* ─── Header da Ferramenta ─── */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Link
            href="/ferramentas"
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Todas as Ferramentas</span>
          </Link>
          <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">
            •
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
            {tool.categoryLabel}
          </span>
        </div>

        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#0A2540]/10 dark:bg-white/10 text-[#0A2540] dark:text-zinc-100">
            <ToolIcon name={tool.iconName} className="h-7 w-7" aria-hidden="true" />
          </div>

          <div>
            <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 leading-tight">
              {tool.name}
            </h1>
            <p className="mt-2 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-3xl">
              {tool.shortDescription}
            </p>
          </div>
        </div>

        {/* Badges de Confiança */}
        <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800/60 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 font-semibold">
            <ShieldCheck className="h-4 w-4" />
            100% Gratuita & Aberta
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold">
            <Zap className="h-4 w-4 text-[#BA2221]" />
            Sem Cadastro
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-semibold">
            <CheckCircle2 className="h-4 w-4 text-[#0A2540] dark:text-sky-400" />
            Privacidade no Aparelho
          </span>
        </div>
      </header>

      {/* ─── Conteúdo Principal da Ferramenta ─── */}
      <section className="mt-8 space-y-8" aria-label="Espaço da ferramenta">
        {isComingSoon ? (
          <div className="rounded-3xl border-2 border-dashed border-amber-300 dark:border-amber-700/60 bg-amber-50/50 dark:bg-amber-950/20 p-6 sm:p-10">
            <div className="flex items-center gap-2.5 text-amber-800 dark:text-amber-300 font-bold text-sm uppercase tracking-wider">
              <Clock className="h-4 w-4 animate-spin" />
              <span>Ferramenta em Fase de Calibração e Testes</span>
            </div>

            <h2 className="mt-3 font-serif text-2xl font-bold text-zinc-950 dark:text-zinc-50 sm:text-3xl">
              Em Breve: {tool.name}
            </h2>

            <p className="mt-3 text-base text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-3xl">
              {tool.fullDescription}
            </p>

            {/* O que esta ferramenta fará */}
            <div className="mt-6 rounded-2xl bg-white dark:bg-zinc-900 p-6 border border-amber-200 dark:border-amber-800/40">
              <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-3">
                O que você poderá fazer nesta ferramenta:
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                {tool.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Alternativa Imediata: Artigo do Blog */}
            {tool.targetArticleSlug && (
              <div className="mt-6 rounded-2xl bg-[#0A2540] text-white p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      Não precisa esperar: Guia Prático no Blog
                    </span>
                    <h3 className="mt-1 font-serif text-lg sm:text-xl font-bold leading-snug">
                      Aprenda o passo a passo completo agora mesmo
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-white/80 max-w-xl">
                      Nosso editorial publicou um tutorial detalhado com modelos prontos, exemplos e orientações para você aplicar hoje.
                    </p>
                  </div>

                  <Link
                    href={`/blog/${tool.targetArticleSlug}`}
                    className="flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#0A2540] hover:bg-zinc-100 transition-colors shadow-xs"
                  >
                    <BookOpen className="h-4 w-4" />
                    <span>Ler Guia Completo</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            id="tool-interactive-container"
            className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-10 shadow-sm"
          >
            {/* Casca de execução nativa ou proxy Worker */}
            <p className="text-zinc-600 dark:text-zinc-400 text-sm">
              Container de execução interativa da ferramenta.
            </p>
          </div>
        )}

        {/* ─── Informações e Metodologia Editorial ─── */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-6 sm:p-8 space-y-4">
          <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-zinc-50">
            Sobre esta utilidade e garantia de privacidade
          </h3>

          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            As ferramentas do Applin Carreiras foram projetadas com foco em ergonomia, acessibilidade
            para celulares e respeito à sua privacidade. Nenhuma informação pessoal é transmitida ou
            armazenada em nossos servidores durante a execução.
          </p>

          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/ferramentas"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-[#0A2540] dark:text-zinc-200 hover:text-[#BA2221] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Conhecer outras ferramentas gratuitas</span>
            </Link>

            <Link
              href="/politica-editorial"
              className="text-xs text-zinc-500 hover:underline"
            >
              Conheça nossa Política Editorial e Metodologia
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Injeção de StructuredData JSON-LD ─── */}
      <StructuredData data={buildToolSchema(tool)} />
    </main>
  );
}
