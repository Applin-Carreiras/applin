import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StructuredData, { buildToolSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS, getEditorialToolBySlug } from "@/lib/editorial/tools";
import RescisaoCalculator from "@/components/editorial/tools/RescisaoCalculator";
import SalarioLiquidoCalculator from "@/components/editorial/tools/SalarioLiquidoCalculator";
import WhatsAppMessageGenerator from "@/components/editorial/tools/WhatsAppMessageGenerator";
import ObjetivoCurriculoGenerator from "@/components/editorial/tools/ObjetivoCurriculoGenerator";
import { ToolSidebar } from "@/components/editorial/tools/ToolSidebar";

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
    <main className="relative mx-auto flex w-full max-w-[1440px] justify-center gap-6 xl:gap-8 px-4 sm:px-6 lg:px-8 my-6 md:my-10 pb-16 md:pb-24">
      {/* ─── Área Principal (Título, Subtítulo e Execução da Ferramenta) ─── */}
      <div className="w-full flex-1 min-w-0">
        <header className="border-b border-slate-200 pb-6 mb-8">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-950 leading-tight">
            {tool.name}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            {tool.shortDescription}
          </p>
        </header>

        {/* Execução Direta da Utilidade */}
        <section aria-label={tool.name}>
          {tool.slug === "calculadora-rescisao-clt" && <RescisaoCalculator />}
          {tool.slug === "calculadora-salario-liquido-clt" && <SalarioLiquidoCalculator />}
          {tool.slug === "gerador-mensagem-whatsapp" && <WhatsAppMessageGenerator />}
          {tool.slug === "gerador-objetivo-curriculo" && <ObjetivoCurriculoGenerator />}
        </section>

        {/* Em telas menores (mobile/tablet), a coluna lateral é exibida abaixo da ferramenta */}
        <div className="mt-12 xl:hidden">
          <ToolSidebar currentSlug={tool.slug} />
        </div>
      </div>

      {/* ─── Coluna Lateral (Literalmente ao Lado da Área Principal, Padrão de Artigos) ─── */}
      <aside className="hidden xl:block w-[320px] shrink-0 sticky top-20 self-start">
        <ToolSidebar currentSlug={tool.slug} />
      </aside>

      {/* ─── Injeção de StructuredData JSON-LD ─── */}
      <StructuredData data={buildToolSchema(tool)} />
    </main>
  );
}
