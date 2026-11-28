import type { BlogRegistryPost } from "./registry";

export type EditorialClusterSlug =
  | "carreira"
  | "mercado-e-dados"
  | "oficios-e-curriculo"
  | "maturidade-50"
  | "negocios-e-mei"
  | "direitos-e-dinheiro";

export interface EditorialClusterConfig {
  slug: EditorialClusterSlug;
  label: string;
  title: string;
  description: string;
  searchPlaceholder: string;
  match: (post: BlogRegistryPost) => boolean;
}

export const EDITORIAL_CLUSTERS: readonly EditorialClusterConfig[] = [
  {
    slug: "carreira",
    label: "Carreira",
    title: "Carreira & Recolocação",
    description:
      "Estratégias práticas para transição de área, entrevistas de emprego, processos seletivos na Gupy e crescimento profissional com estabilidade.",
    searchPlaceholder: "Buscar guia de carreira (ex: entrevista, transição, Gupy)...",
    match: (post) => {
      const cluster = (post.cluster || "").toLowerCase();
      const slug = (post.slug || "").toLowerCase();
      return (
        ["carreira", "processos-seletivos", "plataformas-recrutamento", "retorno-mercado"].includes(cluster) ||
        /transicao-de-carreira|entrevista|gupy|emprego-rapido|metodo-star|linkedin/.test(slug)
      );
    },
  },
  {
    slug: "mercado-e-dados",
    label: "Mercado & Dados",
    title: "Mercado de Trabalho & Dados",
    description:
      "Análises de emprego formal (Caged), desemprego por estado (PNAD/IBGE), vagas abertas, processos seletivos públicos e tendências de contratação no Brasil.",
    searchPlaceholder: "Buscar análise de mercado (ex: Caged, IBGE, PSS, vagas)...",
    match: (post) => {
      const slug = (post.slug || "").toLowerCase();
      const title = (post.title || "").toLowerCase();
      return (
        post.type === "news" ||
        /caged|ibge|pnad|desemprego|mercado|pss|salario-minimo|tendencia|ia-no-trabalho/.test(slug) ||
        /caged|ibge|pnad|desemprego|vagas formais/.test(title)
      );
    },
  },
  {
    slug: "oficios-e-curriculo",
    label: "Ofícios & Currículo",
    title: "Ofícios & Currículo Prático",
    description:
      "Modelos prontos de currículo para profissões essenciais (porteiro, motorista, eletricista, cuidador, limpeza, caixa), formatação ATS e envio pelo WhatsApp.",
    searchPlaceholder: "Buscar modelo de currículo (ex: porteiro, motorista, WhatsApp, ATS)...",
    match: (post) => {
      const cluster = (post.cluster || "").toLowerCase();
      const slug = (post.slug || "").toLowerCase();
      return (
        ["profissoes-oficios", "operacional-tecnico", "ats-fundamentos", "formatacao-legibilidade", "palavras-chave"].includes(cluster) ||
        /curriculo|porteiro|motorista|eletricista|servicos-gerais|cuidador|operador-de-caixa|mecanico|auxiliar|recepcionista|whatsapp|cnh/.test(slug)
      );
    },
  },
  {
    slug: "maturidade-50",
    label: "Maturidade 50+",
    title: "Maturidade 45+ e 50+",
    description:
      "Orientações diretas para vencer o etarismo, enxugar currículos com muita experiência, explicar lacunas e recolocar profissionais acima dos 45 e 50 anos.",
    searchPlaceholder: "Buscar guia para 45+ e 50+ (ex: etarismo, lacuna, 1 página)...",
    match: (post) => {
      const cluster = (post.cluster || "").toLowerCase();
      const slug = (post.slug || "").toLowerCase();
      return (
        ["profissionais-50-plus", "retorno-mercado"].includes(cluster) ||
        /50-anos|40-anos|muita-experiencia|etarismo|voltar-ao-mercado|lacuna|foto-no-curriculo/.test(slug)
      );
    },
  },
  {
    slug: "negocios-e-mei",
    label: "Negócios & MEI",
    title: "Negócios, Autônomos & MEI",
    description:
      "Como transformar bicos, serviços por conta própria, entregas e trabalho informal em experiência profissional valorizada ou formalização como MEI.",
    searchPlaceholder: "Buscar guia para autônomos e MEI (ex: bicos, informal, autônomo)...",
    match: (post) => {
      const cluster = (post.cluster || "").toLowerCase();
      const slug = (post.slug || "").toLowerCase();
      const title = (post.title || "").toLowerCase();
      return (
        cluster === "experiencia-informal-autonomo" ||
        /autonomo|informal|bico|mei|freela|diarista|prestador|vendedor/.test(slug) ||
        /autônomo|informal|bicos|mei/.test(title)
      );
    },
  },
  {
    slug: "direitos-e-dinheiro",
    label: "Direitos & Dinheiro",
    title: "Direitos Trabalhistas & Dinheiro",
    description:
      "Regras da CLT, seguro-desemprego, PIS/PASEP, FGTS, salário mínimo, INSS e cálculos práticos para proteger sua renda e seus direitos.",
    searchPlaceholder: "Buscar sobre direitos e renda (ex: seguro-desemprego, PIS, CLT, INSS)...",
    match: (post) => {
      const slug = (post.slug || "").toLowerCase();
      const title = (post.title || "").toLowerCase();
      return (
        /seguro-desemprego|pis|pasep|fgts|inss|clt|salario|rescisao|ferias|decimo-terceiro|beneficio/.test(slug) ||
        /seguro-desemprego|pis\/pasep|fgts|inss|salário mínimo|clt/.test(title)
      );
    },
  },
];

export function getEditorialClusterBySlug(slug: string): EditorialClusterConfig | undefined {
  return EDITORIAL_CLUSTERS.find((c) => c.slug === slug);
}

export function getAllEditorialClusterSlugs(): EditorialClusterSlug[] {
  return EDITORIAL_CLUSTERS.map((c) => c.slug);
}
