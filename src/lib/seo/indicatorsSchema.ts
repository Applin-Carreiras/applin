import {
  buildApplinOrganization,
  buildApplinWebSite,
} from "@/components/seo/StructuredData";

const SITE_URL = "https://applin.com.br";

/**
 * Constrói o grafo Schema.org canônico para páginas individuais de indicador (/indicadores/[slug]).
 * Declara WebPage + Dataset + BreadcrumbList (3 níveis), enriquecendo /indicadores/caged com
 * cobertura espacial/temporal, metodologia e DataDownload JSON quando o recorte por UF estiver presente.
 */
export function buildIndicatorDetailSchema(
  indicator: {
    id: string;
    slug: string;
    label: string;
    shortLabel: string;
    value: string;
    referenceDate: string;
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
  const breadcrumbId = `${pageUrl}#breadcrumb`;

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
      "@type": "Country",
      name: "Brasil",
      sameAs: "https://www.wikidata.org/wiki/Q155",
    },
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
        unitText: "vagas",
      },
      {
        "@type": "PropertyValue",
        name: "Admissões formais 45+ por 10 mil habitantes",
        unitText: "vagas por 10 mil habitantes",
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
        breadcrumb: { "@id": breadcrumbId },
      },
      datasetNode,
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
