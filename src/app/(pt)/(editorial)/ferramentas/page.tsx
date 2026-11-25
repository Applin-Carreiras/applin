import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Zap, ArrowRight, Sparkles, BookOpen } from "lucide-react";
import ToolIcon from "@/components/editorial/ToolIcon";
import StructuredData, { buildToolsHubSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS, TOOL_CATEGORIES, type ToolCategory } from "@/lib/editorial/tools";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ferramentas Gratuitas de Carreira, Currículo e CLT | Applin",
  description:
    "Suíte de ferramentas 100% gratuitas, privativas e sem cadastro para simulação de rescisão CLT, elaboração de currículos ATS e comunicação profissional.",
  alternates: {
    canonical: `${SITE_URL}/ferramentas`,
  },
  openGraph: {
    title: "Ferramentas Gratuitas de Carreira, Currículo e CLT | Applin",
    description:
      "Simuladores, geradores e calculadoras de utilidade pública para trabalhadores brasileiros. 100% gratuito, sem pegadinhas e direto no navegador.",
    url: `${SITE_URL}/ferramentas`,
    type: "website",
    siteName: "Applin Carreiras",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ferramentas Gratuitas de Carreira e Currículo | Applin",
    description:
      "Simuladores e geradores sem pegadinhas para trabalhadores brasileiros. 100% gratuitos e privativos.",
  },
};

interface ToolsPageProps {
  searchParams?: Promise<{ categoria?: string }>;
}

export default async function ToolsHubPage({ searchParams }: ToolsPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const currentCategory = resolvedParams?.categoria as ToolCategory | undefined;

  const activeCategoryInfo = currentCategory
    ? TOOL_CATEGORIES.find((c) => c.id === currentCategory)
    : undefined;

  const displayedTools = activeCategoryInfo
    ? EDITORIAL_TOOLS.filter((tool) => tool.category === currentCategory)
    : EDITORIAL_TOOLS;

  return (
    <main className="mx-auto my-6 max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 pt-4 md:my-10 md:pb-24">
      {/* ─── Breadcrumb Visual ─── */}
      <nav
        className="mb-8 text-sm sm:text-base font-medium text-zinc-700 dark:text-zinc-300"
        aria-label="Breadcrumb"
      >
        <Link
          href="/"
          className="blog-link font-semibold text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-700 hover:decoration-zinc-900"
        >
          Início
        </Link>
        <span className="mx-2 text-zinc-400 dark:text-zinc-500 font-normal" aria-hidden="true">
          /
        </span>
        <span aria-current="page" className="text-zinc-950 dark:text-zinc-50 font-bold">
          Ferramentas Gratuitas
        </span>
      </nav>

      {/* ─── Hero Editorial ─── */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#0A2540]/10 dark:bg-white/10 text-[#0A2540] dark:text-zinc-200 mb-4">
          <Sparkles className="h-3.5 w-3.5 text-[#BA2221]" />
          <span>Utilidade Pública & Acesso Aberto</span>
        </div>

        <h1 className="font-serif text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl md:text-5xl leading-tight">
          Ferramentas Gratuitas para Carreira, Currículo e CLT
        </h1>

        <p className="mt-4 text-base sm:text-lg text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          Simuladores, modelos práticos e geradores concebidos para apoiar o trabalhador brasileiro.
          Todas as utilidades funcionam <strong>direto no navegador</strong>, sem necessidade de cadastro,
          sem cobranças ocultas e com total preservação da sua privacidade.
        </p>

        {/* Pilares de Confiança */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/60">
          <div className="flex items-start gap-3">
            <Zap className="h-5 w-5 text-[#BA2221] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">100% Gratuito</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Zero planos pagos, zero taxas ou cadastros bloqueantes.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Privacidade Local</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Seus dados e cálculos não são gravados nem vendidos.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-[#0A2540] dark:text-sky-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">Legislação e ATS Reais</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">Alinhamento rigoroso com a CLT e triagens de RH.</p>
            </div>
          </div>
        </div>
      </header>

      {/* ─── Navegação de Categorias ─── */}
      <section className="mt-8 mb-6" aria-label="Filtro por categoria de ferramenta">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/ferramentas"
            className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors inline-flex items-center ${
              !currentCategory
                ? "bg-[#0A2540] text-white shadow-xs"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            Todas as Ferramentas ({EDITORIAL_TOOLS.length})
          </Link>

          {TOOL_CATEGORIES.map((cat) => {
            const count = EDITORIAL_TOOLS.filter((t) => t.category === cat.id).length;
            const isSelected = currentCategory === cat.id;
            return (
              <Link
                key={cat.id}
                href={`/ferramentas?categoria=${cat.id}`}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors inline-flex items-center ${
                  isSelected
                    ? "bg-[#0A2540] text-white shadow-xs"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {cat.label} ({count})
              </Link>
            );
          })}
        </div>

        {activeCategoryInfo && (
          <p className="mt-3 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Exibindo ferramentas em <strong>{activeCategoryInfo.label}</strong>: {activeCategoryInfo.description}
          </p>
        )}
      </section>

      {/* ─── Grid de Ferramentas ─── */}
      <section className="mt-6" aria-label="Lista de ferramentas disponíveis">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedTools.map((tool) => {
            const isComingSoon = tool.status === "coming_soon";

            return (
              <article
                key={tool.slug}
                className="flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-xs hover:shadow-md transition-shadow"
              >
                <div>
                  {/* Top Bar do Card: Ícone e Categoria */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0A2540]/10 dark:bg-white/10 text-[#0A2540] dark:text-zinc-100">
                      <ToolIcon name={tool.iconName} className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {tool.categoryLabel}
                    </span>
                  </div>

                  {/* Título & Descrição */}
                  <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-zinc-50 leading-snug">
                    <Link
                      href={`/ferramentas/${tool.slug}`}
                      className="hover:text-[#BA2221] dark:hover:text-[#BA2221] transition-colors"
                    >
                      {tool.name}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {tool.shortDescription}
                  </p>

                  {/* Lista de Recursos / Diferenciais */}
                  <ul className="mt-4 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
                    {tool.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Ações do Card */}
                <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                  {isComingSoon ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-md">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-600 animate-pulse" />
                          Em Desenvolvimento
                        </span>

                        <Link
                          href={`/ferramentas/${tool.slug}`}
                          className="font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                        >
                          Ver detalhes →
                        </Link>
                      </div>

                      {tool.targetArticleSlug && (
                        <Link
                          href={`/blog/${tool.targetArticleSlug}`}
                          className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-zinc-50 dark:bg-zinc-800/60 px-3.5 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <BookOpen className="h-3.5 w-3.5 text-[#0A2540] dark:text-sky-400 shrink-0" />
                            Ler guia prático no blog
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                        </Link>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={`/ferramentas/${tool.slug}`}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-[#061526] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
                    >
                      <span>Acessar Ferramenta</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* ─── Seção Editorial de Transparência ─── */}
      <section
        className="mt-16 rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-6 sm:p-10"
        aria-labelledby="transparencia-ferramentas"
      >
        <h2
          id="transparencia-ferramentas"
          className="font-serif text-2xl font-bold text-zinc-950 dark:text-zinc-50 sm:text-3xl"
        >
          Compromisso de Utilidade Pública e Acesso Aberto
        </h2>

        <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-4xl">
          O portal Applin Carreiras é mantido como publicação editorial independente. Acreditamos que
          simulações de rescisão, modelos de contato e formatações de currículo são conhecimentos
          essenciais de empregabilidade e cidadania. Por essa razão:
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-zinc-700 dark:text-zinc-300">
          <div className="space-y-1.5">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Sem Cadastro Obrigatório
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Você pode usar qualquer utilidade imediatamente, sem precisar preencher e-mail, telefone ou criar conta.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Zero Retenção de Dados Sensíveis
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Os dados digitados não são armazenados em servidores nem utilizados para envio de mensagens não solicitadas.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Sem Planos Pagos ou Bloqueios
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Não existem recursos &quot;pro&quot;, limites de cópia ou cobranças no final da simulação. Tudo é 100% gratuito.
            </p>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Fidelidade à Legislação (CLT)
            </h3>
            <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Cálculos trabalhistas e orientações seguem os dispositivos vigentes da Consolidação das Leis do Trabalho e orientações do MTE.
            </p>
          </div>
        </div>
      </section>

      {/* ─── Injeção de StructuredData JSON-LD ─── */}
      <StructuredData data={buildToolsHubSchema()} />
    </main>
  );
}
