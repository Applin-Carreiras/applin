import {
  buildApplinOrganization,
  buildApplinWebSite,
} from "@/components/seo/StructuredData";

const SITE_URL = "https://applin.com.br";

const INDICATOR_WIKIDATA_ABOUT: Record<
  string,
  readonly { "@type": "Thing"; name: string; sameAs: string }[]
> = {
  desemprego: [
    { "@type": "Thing", name: "Mercado de trabalho e emprego", sameAs: "https://www.wikidata.org/wiki/Q650462" },
    { "@type": "Thing", name: "Brasil", sameAs: "https://www.wikidata.org/wiki/Q155" },
  ],
  "salario-minimo": [
    { "@type": "Thing", name: "Salário mínimo", sameAs: "https://www.wikidata.org/wiki/Q186228" },
    { "@type": "Thing", name: "Brasil", sameAs: "https://www.wikidata.org/wiki/Q155" },
  ],
  caged: [
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
    { "@type": "Thing", name: "Ministério do Trabalho e Emprego", sameAs: "https://www.wikidata.org/wiki/Q10330366" },
    { "@type": "Thing", name: "Brasil", sameAs: "https://www.wikidata.org/wiki/Q155" },
  ],
  "ipca-12m": [
    { "@type": "Thing", name: "Brasil", sameAs: "https://www.wikidata.org/wiki/Q155" },
  ],
  selic: [
    { "@type": "Thing", name: "Brasil", sameAs: "https://www.wikidata.org/wiki/Q155" },
  ],
};

export interface IndicatorFaqItem {
  question: string;
  answer: string;
}

export function buildIndicatorFaqItems(
  indicator: {
    slug: string;
    label: string;
    value: string;
    delta?: string;
    referenceDate: string;
    frequency: string;
    sourceName: string;
    impactForWorker: string;
  },
  cagedByUf?: { referencePeriod: string } | null
): IndicatorFaqItem[] {
  const deltaPart = indicator.delta ? ` (variação de ${indicator.delta})` : "";
  const extraCaged = cagedByUf?.referencePeriod
    ? ` A página também consolida o ranking estadual de admissões 45+ referente a ${cagedByUf.referencePeriod}.`
    : "";

  const baseItems: IndicatorFaqItem[] = [
    {
      question: `Qual é o valor atual de ${indicator.label}?`,
      answer: `O valor mais recente registrado para ${indicator.label} é ${indicator.value}${deltaPart}, com referência em ${indicator.referenceDate}, segundo dados oficiais de ${indicator.sourceName}.${extraCaged}`,
    },
    ...(indicator.slug === "caged"
      ? [
          {
            question: "Saldo positivo no Novo Caged significa vagas abertas?",
            answer:
              "Não. O saldo do Novo Caged é a diferença entre admissões e desligamentos com carteira assinada já registrados no mês. Ele mede criação ou perda líquida de postos formais no período, e não a quantidade de vagas anunciadas em aberto no momento.",
          },
          {
            question: "Por que a data do ranking 45+ por estado pode diferir do saldo nacional?",
            answer:
              "O saldo nacional mensal é divulgado primeiro pelo MTE em nota agregada, enquanto o recorte proprietário de admissões 45+ por UF depende da consolidação dos microdados abertos por idade e estado (via Base dos Dados e IBGE). Cada bloco exibe sua própria data de referência para manter rigor estatístico.",
          },
        ]
      : []),
    {
      question: `Como ${indicator.label} afeta o trabalhador brasileiro?`,
      answer: indicator.impactForWorker,
    },
    {
      question: `Qual é a fonte e a frequência de atualização de ${indicator.label}?`,
      answer: `A série é publicada por ${indicator.sourceName} com periodicidade ${indicator.frequency.toLowerCase()} e espelhada no painel do Applin Carreiras para consulta gratuita.`,
    },
  ];

  return baseItems;
}

/**
 * Constrói o grafo Schema.org canônico para páginas individuais de indicador (/indicadores/[slug]).
 * Declara WebPage + Dataset + FAQPage + BreadcrumbList (3 níveis), enriquecendo /indicadores/caged com
 * cobertura espacial/temporal, metodologia e DataDownload JSON quando o recorte por UF estiver presente.
 */
export function buildIndicatorDetailSchema(
  indicator: {
    id: string;
    slug: string;
    label: string;
    shortLabel: string;
    value: string;
    delta?: string;
    referenceDate: string;
    frequency: string;
    sourceName: string;
    sourceUrl: string;
    impactForWorker: string;
  },
  cagedByUf?: {
    title: string;
    referencePeriod: string;
    methodology: string;
    dataUrl: string;
    sourceLinks: readonly { name: string; url: string }[];
    ranking: readonly { stateName: string; uf: string }[];
  } | null
) {
  const hubUrl = `${SITE_URL}/indicadores`;
  const pageUrl = `${hubUrl}/${indicator.slug}`;
  const pageId = `${pageUrl}#webpage`;
  const datasetId = `${pageUrl}#dataset`;
  const faqId = `${pageUrl}#faq`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const aboutEntities = INDICATOR_WIKIDATA_ABOUT[indicator.slug] ?? [
    { "@type": "Thing" as const, name: "Brasil", sameAs: "https://www.wikidata.org/wiki/Q155" },
  ];
  const faqItems = buildIndicatorFaqItems(indicator, cagedByUf);

  const basedOnMap = new Map<
    string,
    { "@type": "CreativeWork"; name: string; url: string }
  >();
  basedOnMap.set(indicator.sourceUrl, {
    "@type": "CreativeWork",
    name: indicator.sourceName,
    url: indicator.sourceUrl,
  });
  if (cagedByUf) {
    for (const link of cagedByUf.sourceLinks) {
      if (!basedOnMap.has(link.url)) {
        basedOnMap.set(link.url, {
          "@type": "CreativeWork",
          name: link.name,
          url: link.url,
        });
      }
    }
  }

  const datasetNode: Record<string, unknown> = {
    "@type": "Dataset",
    "@id": datasetId,
    name: cagedByUf
      ? `${indicator.label} e ${cagedByUf.title} — Applin Carreiras`
      : `${indicator.label} — Série Histórica (Applin Carreiras)`,
    description: cagedByUf
      ? `${indicator.impactForWorker} Inclui ranking estadual (27 UFs) de admissões formais 45+ normalizado por 10 mil habitantes.`
      : indicator.impactForWorker,
    url: pageUrl,
    inLanguage: "pt-BR",
    license: "https://creativecommons.org/licenses/by/4.0/",
    creator: { "@id": `${SITE_URL}/#organization` },
    spatialCoverage: {
      "@type": "Place",
      name: "Brasil",
      sameAs: "https://www.wikidata.org/wiki/Q155",
    },
    about: aboutEntities,
    isBasedOn: Array.from(basedOnMap.values()),
  };

  if (cagedByUf) {
    if (cagedByUf.referencePeriod) {
      datasetNode.temporalCoverage = cagedByUf.referencePeriod;
    }
    datasetNode.measurementTechnique = cagedByUf.methodology;
    datasetNode.variableMeasured = [
      {
        "@type": "PropertyValue",
        name: "Admissões formais de profissionais 45+ por UF",
        unitText: "admissões",
      },
      {
        "@type": "PropertyValue",
        name: "Admissões formais 45+ por 10 mil habitantes",
        unitText: "admissões por 10 mil habitantes",
      },
    ];
    datasetNode.distribution = [
      {
        "@type": "DataDownload",
        encodingFormat: "application/json",
        contentUrl: cagedByUf.dataUrl,
      },
    ];
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganization(),
      buildApplinWebSite(),
      {
        "@type": "WebPage",
        "@id": pageId,
        name: `${indicator.label}: ${indicator.value} — Applin Carreiras`,
        url: pageUrl,
        description: cagedByUf
          ? `${indicator.label} atualizado (${indicator.value}, ref. ${indicator.referenceDate}) com recorte proprietário por UF de contratações formais 45+.`
          : `${indicator.label} atualizado (${indicator.value}, ref. ${indicator.referenceDate}).`,
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        mainEntity: { "@id": datasetId },
        about: aboutEntities,
        breadcrumb: { "@id": breadcrumbId },
      },
      datasetNode,
      {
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
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Indicadores do Trabalho",
            item: hubUrl,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: indicator.shortLabel,
            item: pageUrl,
          },
        ],
      },
    ],
  };
}
