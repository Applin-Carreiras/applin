import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import AnalisePageShell from "@/components/funnel/AnalisePageShell";
import { RESUME_ANALYSIS_OFFER } from "@/lib/funnel/catalog";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export function generateMetadata(): Metadata {
  const enabled = isFunnelEnabled();
  return {
    title: {
      absolute: `${RESUME_ANALYSIS_OFFER.serviceName} | Applin`,
    },
    description: RESUME_ANALYSIS_OFFER.serviceDescription,
    alternates: {
      canonical: RESUME_ANALYSIS_OFFER.canonicalUrl,
    },
    robots: enabled
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: RESUME_ANALYSIS_OFFER.canonicalUrl,
      title: `${RESUME_ANALYSIS_OFFER.serviceName} | Applin`,
      description: RESUME_ANALYSIS_OFFER.serviceDescription,
      siteName: "Applin Carreiras",
    },
  };
}

export function buildAnaliseServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${RESUME_ANALYSIS_OFFER.canonicalUrl}#webpage`,
        url: RESUME_ANALYSIS_OFFER.canonicalUrl,
        name: `${RESUME_ANALYSIS_OFFER.serviceName} | Applin`,
        description: RESUME_ANALYSIS_OFFER.serviceDescription,
        inLanguage: "pt-BR",
        isPartOf: {
          "@id": "https://applin.com.br/#website",
        },
        mainEntity: {
          "@id": RESUME_ANALYSIS_OFFER.serviceId,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${RESUME_ANALYSIS_OFFER.canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Início",
            item: "https://applin.com.br/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Análise de currículo",
            item: RESUME_ANALYSIS_OFFER.canonicalUrl,
          },
        ],
      },
      {
        "@type": "Service",
        "@id": RESUME_ANALYSIS_OFFER.serviceId,
        name: RESUME_ANALYSIS_OFFER.serviceName,
        serviceType: "Análise e revisão estrutural de currículo para triagem ATS",
        description: RESUME_ANALYSIS_OFFER.serviceDescription,
        url: RESUME_ANALYSIS_OFFER.canonicalUrl,
        provider: {
          "@type": "Organization",
          "@id": RESUME_ANALYSIS_OFFER.organizationId,
          name: "Applin Carreiras",
          url: "https://applin.com.br/",
        },
        areaServed: {
          "@type": "Country",
          name: "Brasil",
        },
        offers: {
          "@type": "Offer",
          "@id": `${RESUME_ANALYSIS_OFFER.canonicalUrl}#offer-${RESUME_ANALYSIS_OFFER.productId}`,
          sku: RESUME_ANALYSIS_OFFER.productId,
          price: RESUME_ANALYSIS_OFFER.priceSchema,
          priceCurrency: RESUME_ANALYSIS_OFFER.currency,
          availability: "https://schema.org/InStock",
          url: RESUME_ANALYSIS_OFFER.canonicalUrl,
        },
      },
    ],
  };
}

const COMPARISON_ROWS = [
  {
    feature: "Leitura do texto e identificação das seções no navegador",
    free: "Sim",
    paid: "Sim",
  },
  {
    feature: "1 descoberta prática gratuita sobre o arquivo",
    free: "Sim",
    paid: "Sim",
  },
  {
    feature: "Até 3 ajustes prioritários com sugestão pronta para copiar",
    free: "Não",
    paid: "Sim",
  },
  {
    feature: "Dois pontos fortes identificados no seu currículo",
    free: "Não",
    paid: "Sim",
  },
  {
    feature: "Comparação com o cargo ou descrição da vaga (opcional)",
    free: "Não",
    paid: "Sim",
  },
  {
    feature: "Nota Applin de 0 a 100 e cópia do relatório por e-mail",
    free: "Não",
    paid: "Sim",
  },
] as const;

export default function AnalisePage() {
  const enabled = isFunnelEnabled();

  if (!enabled) {
    return (
      <div className="bg-[#F4F7FA] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl rounded-xl border border-[#DCE3EC] bg-white p-8 text-center">
          <h1 className="font-serif text-2xl font-bold text-[#0A2540]">
            Análise temporariamente indisponível
          </h1>
          <p className="mt-2 text-sm text-[#526277]">
            Enquanto finalizamos os ajustes da análise de currículo, você pode
            usar nosso Gerador de Currículo ATS 100% gratuito no navegador.
          </p>
          <Link
            href="/ferramentas"
            className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#0A2540] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#16385C]"
          >
            Acessar Ferramentas Gratuitas
          </Link>
        </div>
      </div>
    );
  }

  const serviceJsonLd = buildAnaliseServiceJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <AnalisePageShell>
        {/* Seção 1: Como funciona (3 passos) */}
        <section
          id="como-funciona"
          aria-labelledby="como-funciona-titulo"
          className="border-b border-[#DCE3EC] bg-white py-14 sm:py-16"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <h2
              id="como-funciona-titulo"
              className="mb-10 font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl"
            >
              Como funciona a análise
            </h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div>
                <p className="mb-1 font-serif text-lg font-bold text-[#BA2221]">
                  01{" "}
                  <span className="ml-1 font-sans text-base font-semibold text-[#0A2540] sm:text-lg">
                    Escolha o currículo
                  </span>
                </p>
                <p className="text-sm leading-relaxed text-[#526277] sm:text-base">
                  Use um PDF ou Word (.docx) de até 5 MB. Você também pode
                  copiar e colar o texto diretamente.
                </p>
              </div>
              <div>
                <p className="mb-1 font-serif text-lg font-bold text-[#BA2221]">
                  02{" "}
                  <span className="ml-1 font-sans text-base font-semibold text-[#0A2540] sm:text-lg">
                    Confira a leitura gratuita
                  </span>
                </p>
                <p className="text-sm leading-relaxed text-[#526277] sm:text-base">
                  Veja imediatamente uma descoberta real no seu navegador e, se
                  quiser, informe o cargo ou a vaga desejada.
                </p>
              </div>
              <div>
                <p className="mb-1 font-serif text-lg font-bold text-[#BA2221]">
                  03{" "}
                  <span className="ml-1 font-sans text-base font-semibold text-[#0A2540] sm:text-lg">
                    Decida se quer o relatório
                  </span>
                </p>
                <p className="text-sm leading-relaxed text-[#526277] sm:text-base">
                  Por {RESUME_ANALYSIS_OFFER.priceFormatted} no Pix, receba até
                  3 ajustes prioritários com sugestão pronta, 2 pontos fortes,
                  nota Applin e comparação com a vaga.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Seção 2: Exemplo Antes e Depois */}
        <section
          aria-labelledby="exemplo-revisao-titulo"
          className="border-b border-[#DCE3EC] bg-[#F4F7FA] py-14 sm:py-16"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-8 px-4 sm:px-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#BA2221]">
                Exemplo de revisão
              </p>
              <h2
                id="exemplo-revisao-titulo"
                className="mb-3 font-serif text-2xl font-bold leading-tight text-[#0A2540] sm:text-3xl"
              >
                Como descrever melhor uma experiência?
              </h2>
              <p className="text-sm leading-relaxed text-[#526277] sm:text-base">
                Imagine uma vaga que pede organização e contato com clientes. Se
                você usava o Excel, conte em qual tarefa e com que frequência —
                sempre com base no que você realmente fez.
              </p>
            </div>
            <div className="rounded-lg border border-[#DCE3EC] bg-white p-6 sm:p-7 md:col-span-7">
              <p className="mb-4 border-b border-[#DCE3EC] pb-3 text-xs font-bold uppercase tracking-wider text-[#0A2540]">
                Experiência profissional
              </p>
              <div className="mb-5">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#526277]">
                  Antes
                </span>
                <p className="text-base italic text-[#526277]">
                  “Responsável pelo atendimento ao cliente.”
                </p>
              </div>
              <div>
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                  Depois
                </span>
                <p className="font-serif text-lg leading-snug text-[#0A2540]">
                  “Atendia clientes por telefone e{" "}
                  <span className="underline decoration-[#BA2221] decoration-2 underline-offset-4">
                    registrava os pedidos no Excel
                  </span>{" "}
                  todos os dias.”
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Seção 3: Comparativo Grátis vs. Completo */}
        <section
          aria-labelledby="comparativo-planos-titulo"
          className="border-b border-[#DCE3EC] bg-white py-14 sm:py-16"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-10 px-4 sm:px-6 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2
                id="comparativo-planos-titulo"
                className="mb-3 font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl"
              >
                O que está incluído?
              </h2>
              <p className="text-sm leading-relaxed text-[#526277] sm:text-base">
                A verificação inicial é gratuita e acontece no seu navegador. O
                relatório completo custa{" "}
                <strong className="text-[#0A2540]">
                  {RESUME_ANALYSIS_OFFER.priceFormatted}
                </strong>
                , em pagamento único via Pix, com{" "}
                {RESUME_ANALYSIS_OFFER.refundWindowDays} dias para pedir
                reembolso.
              </p>
            </div>
            <div className="overflow-x-auto md:col-span-7">
              <table className="w-full border-collapse text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b-2 border-[#0A2540]">
                    <th className="py-3 pr-4 font-semibold text-[#0A2540]">
                      Recurso
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-[#526277]">
                      Grátis
                    </th>
                    <th className="rounded-t-md bg-[#0A2540] px-4 py-3 text-center font-semibold text-white">
                      Relatório
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE3EC]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="py-3.5 pr-4 text-[#1E293B]">
                        {row.feature}
                      </td>
                      <td className="px-4 py-3.5 text-center text-[#526277]">
                        {row.free}
                      </td>
                      <td className="bg-[#F4F7FA] px-4 py-3.5 text-center font-semibold text-[#0A2540]">
                        {row.paid}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Seção 4: Metodologia objetiva de análise (E-E-A-T / GEO) */}
        <section
          aria-labelledby="metodologia-analise-titulo"
          className="border-b border-[#DCE3EC] bg-[#F4F7FA] py-14 sm:py-16"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#BA2221]">
              Transparência e metodologia
            </p>
            <h2
              id="metodologia-analise-titulo"
              className="mb-6 font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl"
            >
              Como avaliamos o seu currículo
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="rounded-lg border border-[#DCE3EC] bg-white p-5">
                <h3 className="mb-2 text-base font-bold text-[#0A2540]">
                  1. Leitura técnica local (grátis)
                </h3>
                <p className="text-sm leading-relaxed text-[#526277]">
                  Ao escolher o arquivo, a extração do texto acontece no próprio
                  navegador para conferir se o documento é legível por sistemas
                  de triagem (ATS), contar palavras e identificar blocos como
                  contato, experiência e formação.
                </p>
              </div>
              <div className="rounded-lg border border-[#DCE3EC] bg-white p-5">
                <h3 className="mb-2 text-base font-bold text-[#0A2540]">
                  2. Revisão fundamentada no texto real
                </h3>
                <p className="text-sm leading-relaxed text-[#526277]">
                  No relatório completo, nossa análise revisa exclusivamente o
                  conteúdo do currículo enviado (e a vaga, se informada),
                  diferenciando reescritas, orientações estruturais e dados não
                  identificados — sem inventar empresas, datas ou resultados.
                </p>
              </div>
              <div className="rounded-lg border border-[#DCE3EC] bg-white p-5">
                <h3 className="mb-2 text-base font-bold text-[#0A2540]">
                  3. Privacidade e sem promessas irreais
                </h3>
                <p className="text-sm leading-relaxed text-[#526277]">
                  Nenhum currículo é enviado ao servidor antes da sua
                  autorização explícita no checkout. Não prometemos entrevistas
                  ou contratação: entregamos orientações práticas para deixar
                  sua trajetória mais clara para quem contrata.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Seção 5: FAQ nativo (<details>/<summary>) */}
        <section
          aria-labelledby="faq-analise-titulo"
          className="bg-white py-14 sm:py-16"
        >
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2
              id="faq-analise-titulo"
              className="mb-8 font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl"
            >
              Dúvidas frequentes
            </h2>

            <div className="divide-y divide-[#DCE3EC] rounded-xl border border-[#DCE3EC] bg-[#F4F7FA]/60 px-6">
              <details className="group py-5" open>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                  <span>
                    1. Funciona para currículo simples, primeiro emprego ou
                    trabalho autônomo?
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#526277] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#526277]">
                  Sim. A análise avalia clareza, estrutura e adequação ao cargo
                  independentemente do seu histórico. Experiências autônomas ou
                  informais são tratadas como experiências profissionais
                  legítimas, sem inventar registros formais.
                </p>
              </details>

              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                  <span>
                    2. Os {RESUME_ANALYSIS_OFFER.priceFormatted} são uma
                    assinatura mensal?
                  </span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#526277] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#526277]">
                  Não. É um <strong>pagamento único via Pix</strong> (processado
                  pelo Mercado Pago), sem renovação automática nem cobrança
                  recorrente.
                </p>
              </details>

              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                  <span>3. Preciso criar conta antes de testar?</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#526277] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#526277]">
                  Não. Você faz a primeira verificação gratuitamente no
                  navegador sem criar conta e só informa seu e-mail se decidir
                  gerar o Pix para o relatório completo.
                </p>
              </details>

              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                  <span>4. Meus dados ficam seguros?</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#526277] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#526277]">
                  Sim. A leitura inicial ocorre apenas no seu navegador. Somente
                  após sua autorização expressa no checkout o arquivo é enviado
                  para servidor privado AWS e analisado para gerar o relatório,
                  conforme nossa{" "}
                  <Link
                    href="/privacidade#analise-curriculo"
                    className="font-semibold text-[#0A2540] underline"
                  >
                    Política de Privacidade
                  </Link>
                  .
                </p>
              </details>

              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                  <span>5. E se eu não gostar do relatório completo?</span>
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#526277] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-[#526277]">
                  Você tem{" "}
                  <strong>
                    {RESUME_ANALYSIS_OFFER.refundWindowDays} dias para solicitar
                    reembolso
                  </strong>{" "}
                  integral de {RESUME_ANALYSIS_OFFER.priceFormatted}, entrando
                  em contato pelo e-mail contato@applin.com.br.
                </p>
              </details>
            </div>
          </div>
        </section>

        {/* Seção 6: Chamada Final */}
        <section className="bg-[#0A2540] py-12 text-white">
          <div className="mx-auto flex max-w-5xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
            <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">
              Seu currículo está legível?
            </h2>
            <a
              href="#upload-box"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-white px-6 py-3 font-semibold text-[#0A2540] transition-colors hover:bg-slate-100"
            >
              Verificar meu currículo grátis ↑
            </a>
          </div>
        </section>
      </AnalisePageShell>
    </>
  );
}
