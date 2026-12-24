import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUp, ChevronDown } from "lucide-react";
import AnalisePageShell from "@/components/funnel/AnalisePageShell";
import AnaliseReportMockup from "@/components/funnel/AnaliseReportMockup";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

const CANONICAL_URL = "https://applin.com.br/servicos/analisar-curriculo";

export const metadata: Metadata = {
  title: {
    absolute: "Análise de Currículo Online e ATS | Applin",
  },
  description:
    "Avalie seu currículo online, descubra pontos fortes e oportunidades de melhoria e conheça a análise completa do Applin.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: CANONICAL_URL,
    title: "Análise de Currículo Online e ATS | Applin",
    description:
      "Avalie seu currículo online, descubra pontos fortes e oportunidades de melhoria e conheça a análise completa do Applin.",
    siteName: "Applin Carreiras",
  },
};

const steps = [
  [
    "Escolha o currículo",
    "Use um PDF ou Word (.docx) de até 5 MB. Você também pode copiar e colar o texto.",
  ],
  [
    "Confira a leitura",
    "Veja se o Applin identificou seu contato, sua formação e suas experiências. Se quiser, informe o cargo ou cole a descrição da vaga.",
  ],
  [
    "Decida se quer o relatório",
    "Por R$ 9,90 no Pix, veja seus pontos fortes, três ajustes prioritários e a comparação com a vaga informada.",
  ],
];

const comparison = [
  ["Leitura do texto e identificação das seções", "Sim", "Sim"],
  ["Nota Applin de 0 a 100 e pontos fortes", "Não", "Sim"],
  ["Três ajustes prioritários", "Não", "Sim"],
  ["Comparação com a vaga informada", "Não", "Sim"],
  ["Cópia do relatório por e-mail", "Não", "Sim"],
];

const questions = [
  [
    "O que é um sistema ATS?",
    "É um sistema que empresas usam para organizar candidaturas. Alguns extraem o texto do currículo para preencher campos. Tabelas e imagens podem dificultar essa leitura. A verificação do Applin é uma referência e não prevê a decisão de uma empresa.",
  ],
  [
    "Posso usar se estou procurando o primeiro emprego?",
    "Sim. Inclua cursos, projetos ou trabalhos informais. Descreva o que você fez e quais ferramentas usou, mesmo que ainda não tenha trabalhado com carteira assinada.",
  ],
  [
    "Preciso criar uma conta?",
    "Não. A verificação gratuita funciona sem cadastro. Se optar pelo relatório completo, informe seu e-mail para receber o resultado e recuperar o acesso.",
  ],
  [
    "O que acontece com meus dados?",
    <>
      A verificação gratuita acontece no navegador. Se você solicitar o
      relatório completo e autorizar o envio, o arquivo fica em armazenamento
      privado na AWS e o texto é enviado à DeepSeek para análise por
      inteligência artificial. Consulte a{" "}
      <Link
        className="font-semibold underline"
        href="/privacidade#analise-curriculo"
      >
        Política de Privacidade
      </Link>
      .
    </>,
  ],
  [
    "O pagamento é uma assinatura?",
    "Não. O relatório custa R$ 9,90 em um único pagamento via Pix pelo Mercado Pago, sem renovação automática.",
  ],
  [
    "Como peço reembolso?",
    <>
      Você tem sete dias para solicitar o reembolso integral. Veja como fazer o
      pedido nos{" "}
      <Link className="font-semibold underline" href="/termos#reembolso">
        Termos de Uso
      </Link>
      .
    </>,
  ],
] as const;

export default function AnalisePage() {
  const enabled = isFunnelEnabled();

  if (!enabled) {
    return (
      <div className="bg-slate-50 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="font-sans text-2xl font-extrabold text-[#0A2540]">
            Análise temporariamente indisponível
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Enquanto finalizamos os ajustes da nova análise, você pode usar
            nosso Gerador de Currículo ATS 100% gratuito no navegador.
          </p>
          <Link
            href="/ferramentas"
            className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0A2540] px-6 text-sm font-bold text-white hover:bg-[#13385E]"
          >
            Acessar Ferramentas Gratuitas
          </Link>
        </div>
      </div>
    );
  }

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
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
            item: CANONICAL_URL,
          },
        ],
      },
      {
        "@type": "Service",
        name: "Análise de Currículo Online e ATS",
        description:
          "Verificação técnica de leitura do currículo no navegador e diagnóstico completo com nota Applin, 3 ajustes prioritários e comparação com a vaga.",
        url: CANONICAL_URL,
        provider: {
          "@id": "https://applin.com.br/#organization",
        },
        areaServed: {
          "@type": "Country",
          name: "Brasil",
        },
        offers: {
          "@type": "Offer",
          price: "9.90",
          priceCurrency: "BRL",
          availability: "https://schema.org/InStock",
          url: CANONICAL_URL,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <AnalisePageShell>
        <section
          id="como-funciona"
          aria-labelledby="etapas"
          className="px-5 py-14 sm:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <h2
              id="etapas"
              className="text-3xl font-bold text-[#0A2540] sm:text-4xl"
            >
              Como funciona a análise
            </h2>
            <ol className="mt-8 grid gap-7 md:grid-cols-3 md:gap-10">
              {steps.map(([title, body], index) => (
                <li key={title} className="border-t border-[#a7b7c5] pt-5">
                  <h3 className="flex items-baseline gap-3 font-sans text-xl font-bold text-[#0A2540]">
                    <span
                      aria-hidden
                      className="font-heading text-2xl text-[#BA2221]"
                    >
                      0{index + 1}
                    </span>
                    {title}
                  </h3>
                  <p className="mt-2 leading-relaxed sm:text-lg">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <AnaliseReportMockup />

        <section
          aria-labelledby="comparativo"
          className="px-5 pt-14 sm:px-8 lg:pt-20"
        >
          <div className="mx-auto grid max-w-6xl gap-8 border-b border-slate-300 pb-14 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:pb-20">
            <div>
              <h2
                id="comparativo"
                className="text-3xl font-bold text-[#0A2540] sm:text-4xl"
              >
                O que está incluído?
              </h2>
              <p className="mt-4 max-w-prose leading-relaxed sm:text-lg">
                A verificação é gratuita. O relatório completo custa{" "}
                <strong>R$ 9,90</strong>, em um único pagamento via Pix, com
                sete dias para pedir reembolso.
              </p>
            </div>
            <table
              aria-labelledby="comparativo"
              className="w-full table-fixed text-center text-base sm:text-lg"
            >
              <thead>
                <tr className="border-b-2 border-[#0A2540]">
                  <th scope="col" className="w-[46%] py-3 text-left sm:w-1/2">
                    Recurso
                  </th>
                  <th scope="col">Grátis</th>
                  <th scope="col" className="bg-[#0A2540] py-3 text-white">
                    Relatório
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {comparison.map(([feature, free, paid]) => (
                  <tr key={feature}>
                    <th scope="row" className="py-3 pr-2 text-left font-normal">
                      {feature}
                    </th>
                    <td>{free}</td>
                    <td className="bg-[#edf3f7] font-semibold">{paid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="faq" className="px-5 py-14 sm:px-8 lg:py-20">
          <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[2fr_3fr] lg:gap-16">
            <h2
              id="faq"
              className="text-3xl font-bold text-[#0A2540] sm:text-4xl"
            >
              Dúvidas frequentes
            </h2>
            <div className="divide-y divide-slate-300">
              {questions.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold hover:underline">
                    {question}
                    <ChevronDown
                      aria-hidden
                      className="size-5 shrink-0 group-open:rotate-180"
                    />
                  </summary>
                  <p className="pb-5 leading-relaxed sm:text-lg">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#0A2540] px-5 py-12 sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Seu currículo está legível?
            </h2>
            <a
              href="#upload-box"
              className="inline-flex min-h-14 items-center justify-center gap-3 rounded-lg bg-white px-5 py-3 text-lg font-bold hover:bg-[#e0ebf4] sm:px-8"
            >
              Verificar meu currículo grátis{" "}
              <ArrowUp className="size-5 shrink-0" aria-hidden />
            </a>
          </div>
        </section>
      </AnalisePageShell>
    </>
  );
}
