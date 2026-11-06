/**
 * Taxonomia e categorias editoriais do Applin alinhadas à persona 45+ e ofícios.
 * Módulo puro (sem 'use client') para consumo seguro tanto em Server Components
 * quanto em Client Components sem violar as fronteiras de RSC do Next.js 16.
 */

export interface CategoryFilterItem {
  id: string;
  label: string;
  description: string;
  queryValue: string;
  aliases: readonly string[];
}

export const BLOG_CATEGORY_FILTERS: readonly CategoryFilterItem[] = [
  {
    id: "todos",
    label: "Todos",
    description: "Todos os guias e modelos do acervo",
    queryValue: "",
    aliases: ["todos"],
  },
  {
    id: "oficios-praticos",
    label: "Ofícios Práticos",
    description: "Portaria, Manutenção, Cuidadores, Motoristas e Serviços Gerais",
    queryValue: "oficios-praticos",
    aliases: ["profissoes", "operacional", "oficios", "oficios-praticos"],
  },
  {
    id: "maturidade-45",
    label: "Maturidade 45+",
    description: "Superação do etarismo, currículo para carreira longa e retorno",
    queryValue: "maturidade-45",
    aliases: ["carreira", "mercado-de-trabalho", "50-mais", "profissionais-50-plus", "maturidade-45"],
  },
  {
    id: "trabalho-informal",
    label: "Trabalho Informal & Bicos",
    description: "Tradução de bicos e autônomo em experiência valorizada (MEI para CLT)",
    queryValue: "trabalho-informal",
    aliases: ["bicos", "autonomo", "experiencia-informal-autonomo", "trabalho-informal"],
  },
  {
    id: "whatsapp-abordagem",
    label: "WhatsApp & Abordagem",
    description: "Mensagens prontas para copiar e envio direto no celular",
    queryValue: "whatsapp-abordagem",
    aliases: ["curriculo", "emprego", "whatsapp", "mensagens", "whatsapp-abordagem"],
  },
];

/**
 * Normaliza o parâmetro ?categoria= da URL para o ID canônico da taxonomia da persona.
 */
export function normalizeCategoryQuery(query?: string | null): string {
  if (!query) return "todos";
  const clean = query.trim().toLowerCase();
  for (const filter of BLOG_CATEGORY_FILTERS) {
    if (filter.id === clean || filter.queryValue === clean || filter.aliases.includes(clean)) {
      return filter.id;
    }
  }
  return "todos";
}

/**
 * Filtra se um artigo pertence à categoria solicitada.
 */
export function matchArticleCategory(
  article: { slug?: string; cluster?: string },
  categoryId: string
): boolean {
  if (!categoryId || categoryId === "todos") return true;

  const slug = (article.slug || "").toLowerCase();
  const cluster = (article.cluster || "").toLowerCase();

  switch (categoryId) {
    case "oficios-praticos":
    case "profissoes":
      return (
        ["profissoes-oficios", "servicos-atendimento", "operacional-tecnico"].includes(cluster) ||
        /porteiro|motorista|eletricista|servicos-gerais|cuidador|operador-de-caixa|mecanico|auxiliar-administrativo|auxiliar-de-producao|recepcionista|vendedor|cnh/.test(slug)
      );

    case "maturidade-45":
    case "carreira":
    case "mercado-de-trabalho":
      return (
        ["profissionais-50-plus", "retorno-mercado"].includes(cluster) ||
        /50-anos|muita-experiencia|40-anos|voltar-ao-mercado|lacuna|transicao-de-carreira/.test(slug)
      );

    case "trabalho-informal":
      return (
        ["experiencia-informal-autonomo"].includes(cluster) ||
        /trabalho-informal|trabalho-autonomo|bico/.test(slug)
      );

    case "whatsapp-abordagem":
    case "curriculo":
    case "emprego":
      return (
        ["ats-fundamentos", "formatacao-legibilidade", "palavras-chave", "plataformas-recrutamento", "processos-seletivos"].includes(cluster) ||
        /whatsapp|gupy|curriculo-ats|curriculo-pdf|curriculo-simples|entrevista|metodo-star|habilidades/.test(slug)
      );

    default:
      return true;
  }
}
