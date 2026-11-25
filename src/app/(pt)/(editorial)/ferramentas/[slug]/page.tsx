import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ShieldCheck, Zap } from "lucide-react";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import StructuredData, { buildToolSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS, getEditorialToolBySlug } from "@/lib/editorial/tools";
import RescisaoCalculator from "@/components/editorial/tools/RescisaoCalculator";
import WhatsAppMessageGenerator from "@/components/editorial/tools/WhatsAppMessageGenerator";
import ObjetivoCurriculoGenerator from "@/components/editorial/tools/ObjetivoCurriculoGenerator";
import { ToolSidebar } from "@/components/editorial/tools/ToolSidebar";
import { ToolMiniIcon } from "@/components/editorial/tools/ToolIllustrations";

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

  const getHeaderIcon = (toolSlug: string) => {
    if (toolSlug.includes("rescisao")) {
      return <ToolMiniIcon color="blue" icon="calc" className="w-12 h-12 shadow-xs" />;
    }
    if (toolSlug.includes("whatsapp")) {
      return <ToolMiniIcon color="green" icon="chat" className="w-12 h-12 shadow-xs" />;
    }
    if (toolSlug.includes("objetivo")) {
      return <ToolMiniIcon color="amber" icon="doc" className="w-12 h-12 shadow-xs" />;
    }
    return <ToolMiniIcon color="red" icon="trend" className="w-12 h-12 shadow-xs" />;
  };

  return (
    <main className="mx-auto my-6 max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 pt-4 md:my-10 md:pb-24">
      {/* ─── Breadcrumb Visual ─── */}
      <BlogBreadcrumb
        category="Ferramentas Gratuitas"
        categoryHref="/ferramentas"
        title={tool.name}
      />

      {/* ─── Cabeçalho Enriquecido da Ferramenta ─── */}
      <header className="border-b border-slate-200 pb-6 mb-8 mt-2">
        <Link
          href="/ferramentas"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-4"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para todas as ferramentas</span>
        </Link>

        <div className="flex items-start gap-4">
          <div className="hidden sm:block flex-shrink-0">
            {getHeaderIcon(tool.slug)}
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
              {tool.name}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
              {tool.shortDescription}
            </p>

            {/* Chips de Confiança e Transparência */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                100% Gratuito & Aberto
              </span>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800 bg-blue-50 border border-blue-200/80 px-3 py-1 rounded-full">
                <Zap className="w-3.5 h-3.5 text-blue-600" />
                Sem Cadastro ou Login
              </span>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-600" />
                Privacidade no Aparelho
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ─── Grid de Conteúdo: Ferramenta + Sidebar ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Área Interativa da Ferramenta (9 colunas em desktop amplo) */}
        <section aria-label={tool.name} className="xl:col-span-9 min-w-0">
          {tool.slug === "calculadora-rescisao-clt" && <RescisaoCalculator />}
          {tool.slug === "gerador-mensagem-whatsapp" && <WhatsAppMessageGenerator />}
          {tool.slug === "gerador-objetivo-curriculo" && <ObjetivoCurriculoGenerator />}
        </section>

        {/* Sidebar com Ferramentas Relacionadas e Dicas (3 colunas) */}
        <div className="xl:col-span-3 w-full">
          <ToolSidebar currentSlug={tool.slug} />
        </div>
      </div>

      {/* ─── Injeção de StructuredData JSON-LD ─── */}
      <StructuredData data={buildToolSchema(tool)} />
    </main>
  );
}
