import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import StructuredData, { buildToolSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS, getEditorialToolBySlug } from "@/lib/editorial/tools";
import RescisaoCalculator from "@/components/editorial/tools/RescisaoCalculator";
import WhatsAppMessageGenerator from "@/components/editorial/tools/WhatsAppMessageGenerator";
import ObjetivoCurriculoGenerator from "@/components/editorial/tools/ObjetivoCurriculoGenerator";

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

  return (
    <main className="mx-auto my-6 max-w-4xl px-4 sm:px-6 lg:px-8 pb-16 pt-4 md:my-10 md:pb-24">
      {/* ─── Breadcrumb Visual ─── */}
      <BlogBreadcrumb
        category="Ferramentas"
        categoryHref="/ferramentas"
        title={tool.name}
      />

      {/* ─── Cabeçalho Limpo da Ferramenta ─── */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-6 mb-8">
        <Link
          href="/ferramentas"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para todas as ferramentas</span>
        </Link>

        <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 leading-tight">
          {tool.name}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {tool.shortDescription}
        </p>
      </header>

      {/* ─── Execução Direta da Utilidade ─── */}
      <section aria-label={tool.name}>
        {tool.slug === "calculadora-rescisao-clt" && <RescisaoCalculator />}
        {tool.slug === "gerador-mensagem-whatsapp" && <WhatsAppMessageGenerator />}
        {tool.slug === "gerador-objetivo-curriculo" && <ObjetivoCurriculoGenerator />}
      </section>

      {/* ─── Injeção de StructuredData JSON-LD ─── */}
      <StructuredData data={buildToolSchema(tool)} />
    </main>
  );
}
