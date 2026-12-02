import type { BlogRegistryPost } from "./registry";

export const EDITORIAL_SECTIONS = [
  {
    slug: "carreira",
    label: "Carreira",
    description: "Guias para decisões, transições e busca por trabalho.",
  },
  {
    slug: "mercado-e-dados",
    label: "Mercado & Dados",
    description: "Indicadores, notícias e tendências do trabalho no Brasil.",
  },
  {
    slug: "oficios-e-curriculo",
    label: "Ofícios & Currículo",
    description: "Currículos práticos para ofícios, funções e processos seletivos.",
  },
  {
    slug: "maturidade-50",
    label: "Maturidade 50+",
    description: "Empregabilidade e valorização da experiência profissional.",
  },
  {
    slug: "negocios-e-mei",
    label: "Negócios & MEI",
    description: "Autonomia, renda, trabalho informal e pequenos negócios.",
  },
  {
    slug: "direitos-e-dinheiro",
    label: "Direitos & Dinheiro",
    description: "Direitos trabalhistas, benefícios e organização financeira.",
  },
] as const;

export type EditorialSection = (typeof EDITORIAL_SECTIONS)[number]["slug"];

export const EDITORIAL_SECTION_BY_SLUG = Object.fromEntries(
  EDITORIAL_SECTIONS.map((section) => [section.slug, section]),
) as Record<EditorialSection, (typeof EDITORIAL_SECTIONS)[number]>;

export function isEditorialSection(value: unknown): value is EditorialSection {
  return typeof value === "string" && Object.hasOwn(EDITORIAL_SECTION_BY_SLUG, value);
}

/**
 * Compatibility map for the existing generated snapshot. It is intentionally
 * exact and temporary: new published content must carry `section` itself.
 */
export const LEGACY_SECTION_BY_SLUG: Record<string, EditorialSection> = {
  "guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt": "direitos-e-dinheiro",
  "ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho": "mercado-e-dados",
  "abono-salarial-pis-pasep-2026-prazo-saque-dezembro": "direitos-e-dinheiro",
  "curriculo-auxiliar-administrativo": "oficios-e-curriculo",
  "curriculo-com-ia": "oficios-e-curriculo",
  "alternativa-ao-canva-para-curriculo-ats": "oficios-e-curriculo",
  "busca-por-vaga-de-emprego-cresce-16-por-cento-no-brasil": "mercado-e-dados",
  "curriculo-para-transicao-de-carreira": "carreira",
  "como-explicar-lacuna-no-curriculo": "maturidade-50",
  "curriculo-operador-de-caixa": "oficios-e-curriculo",
  "como-colocar-cnh-no-curriculo": "oficios-e-curriculo",
  "como-comprovar-experiencia-sem-carteira-assinada": "negocios-e-mei",
  "como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats": "oficios-e-curriculo",
  "como-fazer-curriculo-em-pdf-pelo-celular": "oficios-e-curriculo",
  "como-preencher-perfil-na-gupy-para-passar-nos-testes": "oficios-e-curriculo",
  "contratacoes-45-mais-santa-catarina-lidera-novo-caged-2026": "maturidade-50",
  "curitiba-homologa-inscricoes-pss-engenheiro-civil-2026": "mercado-e-dados",
  "curriculo-auxiliar-logistica-estoque": "oficios-e-curriculo",
  "curriculo-para-auxiliar-de-limpeza": "oficios-e-curriculo",
  "curriculo-para-diarista-e-faxineira": "negocios-e-mei",
  "como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters": "carreira",
  "6-frases-que-parecem-educadas-mas-podem-prejudicar-sua-imagem-no-trabalho": "carreira",
  "como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca": "carreira",
  "como-descrever-atividades-no-curriculo": "oficios-e-curriculo",
  "desemprego-por-estado-pnad-continua-3-trimestre-2026": "mercado-e-dados",
  "curriculo-para-porteiro": "oficios-e-curriculo",
  "curriculo-para-motorista": "oficios-e-curriculo",
  "curriculo-cuidador-de-idosos": "oficios-e-curriculo",
  "curriculo-para-eletricista": "oficios-e-curriculo",
  "florianopolis-homologa-resultado-pss-saude-016-2026": "mercado-e-dados",
  "foto-no-curriculo-e-obrigatorio": "oficios-e-curriculo",
  "curriculo-para-servicos-gerais": "oficios-e-curriculo",
  "como-passar-na-gupy-dicas-curriculo": "oficios-e-curriculo",
  "como-resumir-muita-experiencia-no-curriculo": "maturidade-50",
  "curriculo-mecanico-tecnico-manutencao": "oficios-e-curriculo",
  "modelo-de-curriculo-vs-abrir-mei-interesse-por-estado": "negocios-e-mei",
  "novo-caged-2026-brasil-soma-vagas-formais-setores": "mercado-e-dados",
  "curriculo-para-profissionais-acima-de-50-anos": "maturidade-50",
  "primeira-parcela-13-salario-2026-prazo-calculo": "direitos-e-dinheiro",
  "curriculo-para-recepcionista": "oficios-e-curriculo",
  "resultados-no-curriculo-sem-numeros": "oficios-e-curriculo",
  "curriculo-para-voltar-ao-mercado-de-trabalho": "carreira",
  "seguro-desemprego-2026-valores-parcelas-como-pedir": "direitos-e-dinheiro",
  "como-escolher-palavras-chave-da-vaga": "oficios-e-curriculo",
  "como-colocar-trabalho-autonomo-no-curriculo": "negocios-e-mei",
  "como-enviar-curriculo-pelo-whatsapp": "oficios-e-curriculo",
  "transicao-de-carreira-aos-40-anos-passo-a-passo": "carreira",
};

export function getEditorialSectionForPost(
  post: Pick<BlogRegistryPost, "slug" | "section">,
): EditorialSection | undefined {
  return post.section ?? getEditorialSectionBySlug(post.slug);
}

export function getEditorialSectionBySlug(slug: string): EditorialSection | undefined {
  if (isEditorialSection(slug)) return slug;
  return Object.hasOwn(LEGACY_SECTION_BY_SLUG, slug) ? LEGACY_SECTION_BY_SLUG[slug] : undefined;
}

export function resolvePostSections(
  post: { slug: string; section?: unknown; publishedSection?: unknown },
  fallback?: { section?: EditorialSection; publishedSection?: EditorialSection },
) {
  const section = isEditorialSection(post.section)
    ? post.section
    : fallback?.section ?? getEditorialSectionBySlug(post.slug);
  const publishedSection = isEditorialSection(post.publishedSection)
    ? post.publishedSection
    : fallback?.publishedSection ?? section;
  return { section, publishedSection };
}

export function getEditorialSectionFromPath(pathname: string): EditorialSection | undefined {
  const cleanPath = pathname.split(/[?#]/)[0].replace(/\/$/, "");
  const direct = cleanPath.slice(1);
  if (isEditorialSection(direct)) return direct;
  const sectionedNewsMatch = cleanPath.match(/^\/noticias\/([^/]+)\/[^/]+$/);
  if (sectionedNewsMatch && isEditorialSection(sectionedNewsMatch[1])) {
    return sectionedNewsMatch[1];
  }
  const match = cleanPath.match(/^\/(?:blog|noticias)\/([^/]+)$/);
  return match ? getEditorialSectionBySlug(match[1]) : undefined;
}

export function getEditorialSectionPath(section: EditorialSection): string {
  return `/${section}`;
}

export function getEditorialSectionLabel(section: EditorialSection): string {
  return EDITORIAL_SECTION_BY_SLUG[section].label;
}

/**
 * Rótulo exibido acima do título (kicker). Notícias usam a editoria de
 * publicação; `category` é a taxonomia dos guias e chega com o padrão
 * "Carreira & Nichos" na maioria das notícias.
 */
export function getPostKicker(post: {
  slug: string;
  type?: string;
  category?: string;
  section?: unknown;
  publishedSection?: unknown;
}): string | undefined {
  if (post.type === "news") {
    const { publishedSection } = resolvePostSections(post);
    if (publishedSection) return getEditorialSectionLabel(publishedSection);
  }
  return post.category || undefined;
}
