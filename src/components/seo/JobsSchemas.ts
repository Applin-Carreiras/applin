/**
 * Funções de Schema.org para as rotas de Vagas Nacionais (/vagas).
 *
 * Extraídas para manter StructuredData.tsx abaixo do limite de linhas do projeto.
 *
 * GUARDRAIL: Nenhuma função aqui deve emitir nós JobPosting.
 * As vagas são agregadas de terceiros — emitir JobPosting viola as diretrizes do Google.
 */

const SITE_URL = "https://applin.com.br";

function buildApplinOrganizationRef() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Applin Carreiras",
    alternateName: ["Applin", "Portal Applin"],
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/images/logo-full.png` },
    sameAs: [
      "https://www.wikidata.org/wiki/Q142264642",
      "https://www.linkedin.com/company/applin-com-br",
      "https://www.youtube.com/@ApplinCarreiras",
      "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    ],
  };
}

function buildApplinWebSiteRef() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Applin Carreiras",
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/busca?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

const VAGAS_WIKIDATA_ABOUT = [
  { "@type": "Thing", name: "Emprego", sameAs: "https://www.wikidata.org/wiki/Q656365" },
  { "@type": "Thing", name: "Mercado de trabalho", sameAs: "https://www.wikidata.org/wiki/Q285757" },
];

/**
 * Schema.org para o hub /vagas.
 * Tipos: Organization + WebSite + CollectionPage + BreadcrumbList
 * PROIBIDO: JobPosting, SoftwareApplication com preços.
 */
export function buildJobsHubSchema() {
  const hubUrl = `${SITE_URL}/vagas`;
  const webPageId = `${hubUrl}#webpage`;
  const breadcrumbId = `${hubUrl}#breadcrumb`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganizationRef(),
      buildApplinWebSiteRef(),
      {
        "@type": "CollectionPage",
        "@id": webPageId,
        url: hubUrl,
        name: "Vagas de Emprego | Applin Carreiras",
        description:
          "Vagas de emprego consolidadas de fontes públicas e parceiros: GitHub, Remotive, Querido Diário e Adzuna. Encontre oportunidades de trabalho presencial, remoto e híbrido no Brasil.",
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        about: VAGAS_WIKIDATA_ABOUT,
        breadcrumb: { "@id": breadcrumbId },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Vagas de Emprego", item: hubUrl },
        ],
      },
    ],
  };
}

/**
 * Schema.org para a página de cargo /vagas/[cargo].
 * Tipos: Organization + WebSite + CollectionPage + BreadcrumbList + FAQPage
 * PROIBIDO: JobPosting.
 */
export function buildJobsCargoSchema(params: {
  slug: string;
  label: string;
  jobCount: number;
  cboCode: string | null;
  avgSalaryBrl: number | null;
  salarySource: string | null;
  faqItems?: Array<{ question: string; answer: string }>;
}) {
  const { slug, label, jobCount, cboCode, avgSalaryBrl, salarySource, faqItems = [] } = params;
  const pageUrl = `${SITE_URL}/vagas/${slug}`;
  const webPageId = `${pageUrl}#webpage`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const faqId = `${pageUrl}#faq`;

  const aboutEntities = [
    ...VAGAS_WIKIDATA_ABOUT,
    ...(cboCode
      ? [{ "@type": "Thing", name: label, description: `CBO ${cboCode}` }]
      : []),
  ];

  const description = avgSalaryBrl
    ? `${jobCount} vaga${jobCount !== 1 ? "s" : ""} de ${label} no Brasil. Salário médio: R$ ${avgSalaryBrl.toLocaleString("pt-BR")} (${salarySource ?? "MTE/CAGED"}).`
    : `${jobCount} vaga${jobCount !== 1 ? "s" : ""} de ${label} consolidadas de fontes públicas e parceiros.`;

  const graph: Record<string, unknown>[] = [
    buildApplinOrganizationRef(),
    buildApplinWebSiteRef(),
    {
      "@type": "CollectionPage",
      "@id": webPageId,
      url: pageUrl,
      name: `Vagas de ${label} | Applin Carreiras`,
      description,
      inLanguage: "pt-BR",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": `${SITE_URL}/#organization` },
      about: aboutEntities,
      breadcrumb: { "@id": breadcrumbId },
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Vagas de Emprego", item: `${SITE_URL}/vagas` },
        { "@type": "ListItem", position: 3, name: label, item: pageUrl },
      ],
    },
  ];

  if (faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": faqId,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

/**
 * Schema.org para a página de cargo + cidade /vagas/[cargo]/[cidade].
 * Tipos: Organization + WebSite + CollectionPage + BreadcrumbList
 * PROIBIDO: JobPosting.
 */
export function buildJobsCidadeSchema(params: {
  cargoSlug: string;
  cargoLabel: string;
  cidadeSlug: string;
  cidadeLabel: string;
  jobCount: number;
}) {
  const { cargoSlug, cargoLabel, cidadeSlug, cidadeLabel, jobCount } = params;
  const pageUrl = `${SITE_URL}/vagas/${cargoSlug}/${cidadeSlug}`;
  const cargoUrl = `${SITE_URL}/vagas/${cargoSlug}`;
  const webPageId = `${pageUrl}#webpage`;
  const breadcrumbId = `${pageUrl}#breadcrumb`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganizationRef(),
      buildApplinWebSiteRef(),
      {
        "@type": "CollectionPage",
        "@id": webPageId,
        url: pageUrl,
        name: `Vagas de ${cargoLabel} em ${cidadeLabel} | Applin Carreiras`,
        description: `${jobCount} vaga${jobCount !== 1 ? "s" : ""} de ${cargoLabel} em ${cidadeLabel}. Oportunidades consolidadas de fontes públicas e parceiros.`,
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        about: VAGAS_WIKIDATA_ABOUT,
        breadcrumb: { "@id": breadcrumbId },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Vagas de Emprego", item: `${SITE_URL}/vagas` },
          { "@type": "ListItem", position: 3, name: cargoLabel, item: cargoUrl },
          { "@type": "ListItem", position: 4, name: cidadeLabel, item: pageUrl },
        ],
      },
    ],
  };
}
