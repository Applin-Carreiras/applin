import type { BlogPost } from "@/lib/seo/blog";

export type CareerRecommendationTopic =
  | "capacitacao-ead"
  | "certificacoes-nr"
  | "formalizacao-mei";

export type CareerRecommendationBadge =
  | "Capacitação & EAD"
  | "Certificação NR"
  | "Formalização MEI";

export interface CareerRecommendationItem {
  readonly id: string;
  readonly topic: CareerRecommendationTopic;
  readonly badge: CareerRecommendationBadge;
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly external?: boolean;
  readonly sourceLabel: string;
}

export const CAREER_RECOMMENDATIONS_CATALOG = {
  "ead-mec-gratuitos": {
    id: "ead-mec-gratuitos",
    topic: "capacitacao-ead",
    badge: "Capacitação & EAD",
    title: "Cursos EAD gratuitos com certificado pelo MEC (Aprenda Mais)",
    description:
      "Plataforma pública do Ministério da Educação com cursos livres e profissionalizantes a distância sem mensalidade.",
    href: "https://aprendamais.mec.gov.br/",
    external: true,
    sourceLabel: "Portal Oficial • MEC",
  },
  "ead-senai-tecnicos": {
    id: "ead-senai-tecnicos",
    topic: "capacitacao-ead",
    badge: "Capacitação & EAD",
    title: "Cursos técnicos e de aperfeiçoamento profissional no SENAI",
    description:
      "Formações presenciais e a distância voltadas para indústria, elétrica, logística e manutenção.",
    href: "https://www.mundosenai.com.br/cursos/",
    external: true,
    sourceLabel: "Institucional • SENAI",
  },
  "ead-senac-servicos": {
    id: "ead-senac-servicos",
    topic: "capacitacao-ead",
    badge: "Capacitação & EAD",
    title: "Qualificação EAD para comércio, atendimento e administração no SENAC",
    description:
      "Trilhas técnicas e livres reconhecidas pelo mercado para atualizar o currículo em vendas, gestão e serviços.",
    href: "https://www.ead.senac.br/cursos-livres/",
    external: true,
    sourceLabel: "Institucional • SENAC EAD",
  },
  "ead-sebrae-gestao": {
    id: "ead-sebrae-gestao",
    topic: "capacitacao-ead",
    badge: "Capacitação & EAD",
    title: "Cursos online gratuitos do Sebrae para autônomos e pequenos negócios",
    description:
      "Aulas curtas pelo celular sobre finanças, precificação, atendimento e formalização com certificado gratuito.",
    href: "https://sebrae.com.br/sites/PortalSebrae/cursosonline",
    external: true,
    sourceLabel: "Institucional • Sebrae",
  },
  "nr-normas-mte": {
    id: "nr-normas-mte",
    topic: "certificacoes-nr",
    badge: "Certificação NR",
    title: "Consultar Normas Regulamentadoras vigentes (NR-10, NR-12 e NR-35)",
    description:
      "Confira no portal do Ministério do Trabalho quais certificações e reciclagens obrigatórias valorizam vagas técnicas.",
    href: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/ctpp-nrs/normas-regulamentadoras-nrs",
    external: true,
    sourceLabel: "Portal Oficial • MTE",
  },
  "nr-guia-eletricista": {
    id: "nr-guia-eletricista",
    topic: "certificacoes-nr",
    badge: "Certificação NR",
    title: "Como informar NR-10, NR-35 e CBO corretamente no currículo",
    description:
      "Veja exemplos práticos de como apresentar carga horária, validade e reciclagem das certificações técnicas.",
    href: "/blog/curriculo-para-eletricista",
    external: false,
    sourceLabel: "Guia Applin",
  },
  "mei-portal-gov": {
    id: "mei-portal-gov",
    topic: "formalizacao-mei",
    badge: "Formalização MEI",
    title: "Abrir MEI gratuitamente no Portal do Empreendedor (Gov.br)",
    description:
      "Formalize sua atividade autônoma direto no site oficial do governo federal, sem taxas de intermediários.",
    href: "https://www.gov.br/empresas-e-negocios/pt-br/empreendedor",
    external: true,
    sourceLabel: "Portal Oficial • Gov.br",
  },
  "mei-analise-applin": {
    id: "mei-analise-applin",
    topic: "formalizacao-mei",
    badge: "Formalização MEI",
    title: "Currículo CLT ou abrir MEI? Veja o cenário por estado no Brasil",
    description:
      "Entenda quando vale formalizar um CNPJ MEI e como combinar a busca por emprego com trabalho autônomo.",
    href: "/blog/modelo-de-curriculo-vs-abrir-mei-interesse-por-estado",
    external: false,
    sourceLabel: "Estudo Applin",
  },
} as const satisfies Record<string, CareerRecommendationItem>;

export type CareerRecommendationId = keyof typeof CAREER_RECOMMENDATIONS_CATALOG;

export function getCareerRecommendationById(
  id: CareerRecommendationId,
): CareerRecommendationItem {
  return CAREER_RECOMMENDATIONS_CATALOG[id];
}

type PostRecommendationContext = Pick<
  BlogPost,
  "slug" | "title" | "cluster" | "tags" | "type"
>;

const OPERATIONAL_NR_PATTERN =
  /(operacional-tecnico|eletricista|mecanico|manutencao|motorista|porteiro|logistica|estoque|empilhadeira|nr-10|nr-12|nr-35|nr10|nr12|nr35|seguranca-do-trabalho)/;

const MEI_AUTONOMOUS_CLT_PATTERN =
  /(experiencia-informal-autonomo|direitos-clt-rescisao|transicao-de-carreira|rescisao|seguro-desemprego|demissao|fgts|clt|autonomo|diarista|faxineira|mei|salario|13-salario|pis|pasep)/;

const SERVICE_RETAIL_PATTERN =
  /(servicos-atendimento|caixa|recepcionista|atendimento|vendas|comercio|administrativo|primeiro-emprego|estagio|whatsapp)/;

/**
 * Resolve até 2 recomendações contextuais transparentes (Capacitação/EAD,
 * Certificações NR ou Formalização MEI) para exibição ao final de guias.
 * Notícias (`type === "news"`) retornam lista vazia para manter a página enxuta.
 */
export function resolveCareerRecommendationsForPost(
  post: PostRecommendationContext,
): readonly CareerRecommendationItem[] {
  if (post.type === "news") {
    return [];
  }

  const haystack = [
    post.slug,
    post.cluster ?? "",
    post.title,
    ...(post.tags ?? []),
  ]
    .join(" ")
    .toLowerCase();

  let candidates: readonly CareerRecommendationItem[];

  if (OPERATIONAL_NR_PATTERN.test(haystack)) {
    candidates = [
      CAREER_RECOMMENDATIONS_CATALOG["nr-normas-mte"],
      CAREER_RECOMMENDATIONS_CATALOG["ead-senai-tecnicos"],
    ];
  } else if (MEI_AUTONOMOUS_CLT_PATTERN.test(haystack)) {
    candidates = [
      CAREER_RECOMMENDATIONS_CATALOG["mei-portal-gov"],
      CAREER_RECOMMENDATIONS_CATALOG["ead-sebrae-gestao"],
    ];
  } else if (SERVICE_RETAIL_PATTERN.test(haystack)) {
    candidates = [
      CAREER_RECOMMENDATIONS_CATALOG["ead-senac-servicos"],
      CAREER_RECOMMENDATIONS_CATALOG["ead-mec-gratuitos"],
    ];
  } else {
    candidates = [
      CAREER_RECOMMENDATIONS_CATALOG["ead-mec-gratuitos"],
      CAREER_RECOMMENDATIONS_CATALOG["mei-portal-gov"],
    ];
  }

  // Evita auto-link caso o artigo atual já seja o destino de alguma recomendação interna
  return candidates.filter((item) => item.href !== `/blog/${post.slug}`);
}
