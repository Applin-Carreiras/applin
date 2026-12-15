import {
  buildApplinOrganization,
  buildApplinWebSite,
} from "./StructuredData";
import type {
  ProfissaoDetalhe,
  ProfissaoFaqItem,
  ProfissoesManifest,
} from "@/lib/editorial/profissoes";
import {
  formatPortugueseJobTitle,
  resolveWikidataEntitiesForProfissao,
} from "@/lib/editorial/profissoesContent";
import {
  resolveAtividadesProfissao,
  resolveMediaProfissao,
} from "@/lib/editorial/profissoesCuradoria";

const SITE_URL = "https://applin.com.br";

/**
 * Schema.org CollectionPage + BreadcrumbList para o hub /profissoes.
 */
export function buildProfissoesHubSchema(manifest: ProfissoesManifest | null) {
  const hubUrl = `${SITE_URL}/profissoes`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganization(),
      buildApplinWebSite(),
      {
        "@type": "CollectionPage",
        "@id": `${hubUrl}#collection`,
        name: "Profissões e Salários CBO 2002 | Applin Carreiras",
        url: hubUrl,
        description:
          "Guia oficial de profissões e códigos CBO 2002 com salários de admissão CLT (Novo CAGED 12m), recorte 45+ por estado e atividades oficiais do MTE.",
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        mainEntity: { "@id": `${hubUrl}#dataset` },
        breadcrumb: { "@id": `${hubUrl}#breadcrumb` },
        ...(manifest?.gerado_em ? { dateModified: manifest.gerado_em } : {}),
        about: [
          {
            "@type": "Thing",
            name: "Ministério do Trabalho e Emprego",
            sameAs: "https://www.wikidata.org/wiki/Q10330366",
          },
          {
            "@type": "Thing",
            name: "Mercado de trabalho e emprego",
            sameAs: "https://www.wikidata.org/wiki/Q650462",
          },
        ],
      },
      {
        "@type": "Dataset",
        "@id": `${hubUrl}#dataset`,
        name: "Profissões e Salários CBO 2002 — Recorte Novo CAGED 45+ (Applin Carreiras)",
        description:
          "Base estruturada de ocupações oficiais da CBO 2002 com salários medianos de admissão CLT e volume de contratações de profissionais 45+ no Brasil.",
        url: hubUrl,
        inLanguage: "pt-BR",
        license: "https://creativecommons.org/licenses/by/4.0/",
        ...(manifest?.controle_temporal.janela_caged_inicio &&
        manifest?.controle_temporal.janela_caged_fim
          ? {
              temporalCoverage: `${manifest.controle_temporal.janela_caged_inicio}/${manifest.controle_temporal.janela_caged_fim}`,
            }
          : {}),
        spatialCoverage: {
          "@type": "Place",
          name: "Brasil",
          sameAs: "https://www.wikidata.org/wiki/Q155",
        },
        creator: { "@id": `${SITE_URL}/#organization` },
        isBasedOn: {
          "@type": "CreativeWork",
          name: "Novo CAGED e CBO 2002 — Ministério do Trabalho e Emprego (MTE)",
          url: "https://www.gov.br/trabalho-e-emprego/pt-br",
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${hubUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Profissões", item: hubUrl },
        ],
      },
    ],
  };
}

/**
 * Schema.org Occupation + BreadcrumbList + FAQPage para /profissoes/[slug].
 * Estritamente sem Article/BlogPosting e sem nós comerciais de preço.
 */
export function buildProfissaoSchema(
  detalhe: ProfissaoDetalhe,
  faqItems: readonly ProfissaoFaqItem[],
) {
  const pageUrl = `${SITE_URL}/profissoes/${detalhe.slug}`;
  const occupationId = `${pageUrl}#occupation`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const faqId = `${pageUrl}#faq`;

  const geral = detalhe.mercado_caged_12m.geral;
  const hasSalary =
    detalhe.mercado_caged_12m.disponivel &&
    geral !== null &&
    (geral.salario_admissao_mediano !== null ||
      geral.salario_admissao_p25 !== null ||
      geral.salario_admissao_p75 !== null);

  const atividadesLimpas = resolveAtividadesProfissao(detalhe);
  const mediaCurada = resolveMediaProfissao(detalhe);

  const skillsList =
    detalhe.qualificacao_qbq.disponivel &&
    (detalhe.qualificacao_qbq.habilidades.length > 0 || detalhe.qualificacao_qbq.conhecimentos.length > 0)
      ? [...detalhe.qualificacao_qbq.habilidades, ...detalhe.qualificacao_qbq.conhecimentos].slice(0, 12)
      : atividadesLimpas.slice(0, 10);

  const tituloNatural = formatPortugueseJobTitle(detalhe.titulo);
  const wikidataEntities = resolveWikidataEntitiesForProfissao(detalhe);

  const occupationNode: Record<string, unknown> = {
    "@type": "Occupation",
    "@id": occupationId,
    name: tituloNatural,
    occupationalCategory: detalhe.cbo_formatado,
    description: `Ficha oficial da ocupação ${tituloNatural} (CBO ${detalhe.cbo_formatado}), família ${detalhe.hierarquia.familia.codigo} (${formatPortugueseJobTitle(detalhe.hierarquia.familia.titulo)}), com salários de admissão CLT e admissões 45+ do Novo CAGED.`,
    occupationLocation: {
      "@type": "Country",
      name: "Brasil",
    },
    ...(detalhe.sinonimos.length > 0 ? { alternateName: detalhe.sinonimos.slice(0, 10) } : {}),
    ...(skillsList.length > 0 ? { skills: skillsList.join("; ") } : {}),
    ...(atividadesLimpas.length > 0
      ? { responsibilities: atividadesLimpas.slice(0, 8).join("; ") }
      : {}),
    ...(hasSalary && geral
      ? {
          estimatedSalary: {
            "@type": "MonetaryAmountDistribution",
            name: "Salário mensal de admissão CLT (Novo CAGED 12 meses)",
            currency: "BRL",
            duration: "P1M",
            ...(geral.salario_admissao_mediano !== null ? { median: geral.salario_admissao_mediano } : {}),
            ...(geral.salario_admissao_p25 !== null ? { percentile25: geral.salario_admissao_p25 } : {}),
            ...(geral.salario_admissao_p75 !== null ? { percentile75: geral.salario_admissao_p75 } : {}),
          },
        }
      : {}),
  };

  const graph: Record<string, unknown>[] = [
    buildApplinOrganization(),
    buildApplinWebSite(),
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      name: `${tituloNatural}: salário CLT e CBO ${detalhe.cbo_formatado}`,
      url: pageUrl,
      inLanguage: "pt-BR",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      breadcrumb: { "@id": breadcrumbId },
      mainEntity: { "@id": occupationId },
      ...(mediaCurada?.coverHorizontal ? { primaryImageOfPage: mediaCurada.coverHorizontal } : {}),
      ...(wikidataEntities.length > 0
        ? {
            about: wikidataEntities.map((ent) => ({
              "@type": "Thing",
              name: ent.name,
              sameAs: ent.url,
            })),
          }
        : {}),
      dateModified: detalhe.controle_temporal.coletado_em,
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Profissões", item: `${SITE_URL}/profissoes` },
        { "@type": "ListItem", position: 3, name: `${tituloNatural} (CBO ${detalhe.cbo_formatado})`, item: pageUrl },
      ],
    },
    occupationNode,
  ];

  if (faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": faqId,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
