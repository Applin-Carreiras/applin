import {
  EDITORIAL_SECTIONS,
  EDITORIAL_SECTION_BY_SLUG,
  getEditorialSectionBySlug,
  isEditorialSection,
  type EditorialSection,
} from "./taxonomy";

export type EditorialSectionMeta = (typeof EDITORIAL_SECTIONS)[number];

export interface EditorialSectionGroup<T> {
  section: EditorialSectionMeta;
  items: T[];
}

export interface EditorialSectionClassificationInput {
  section?: unknown;
  slug?: string;
  sourceSlug?: string;
  category?: string;
  title?: string;
  description?: string;
  tags?: readonly string[];
}

function normalizeForMatch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Resolve o pilar editorial canônico (EDITORIAL_SECTIONS) para itens de hubs
 * como Web Stories e Podcasts. Prioriza section explícita ou slug conhecido,
 * com fallback determinístico por categoria/título/tags.
 */
export function resolveHubItemSection(
  input: EditorialSectionClassificationInput,
): EditorialSection {
  if (isEditorialSection(input.section)) {
    return input.section;
  }

  if (input.sourceSlug) {
    const bySource = getEditorialSectionBySlug(input.sourceSlug);
    if (bySource) return bySource;
  }

  if (input.slug) {
    const bySlug = getEditorialSectionBySlug(input.slug);
    if (bySlug) return bySlug;
  }

  const haystack = normalizeForMatch(
    [
      input.category ?? "",
      input.title ?? "",
      input.description ?? "",
      ...(input.tags ?? []),
      input.slug ?? "",
    ].join(" "),
  );

  if (
    haystack.includes("50+") ||
    haystack.includes("45+") ||
    haystack.includes("50 anos") ||
    haystack.includes("45 anos") ||
    haystack.includes("maturidade") ||
    haystack.includes("muita experiencia") ||
    haystack.includes("acima de 50") ||
    haystack.includes("20 anos de carreira")
  ) {
    return "maturidade-50";
  }

  if (
    haystack.includes("das-mei") ||
    /\bmei\b/.test(haystack) ||
    haystack.includes("autonom") ||
    haystack.includes("sem carteira") ||
    haystack.includes("informal") ||
    haystack.includes("diarista") ||
    haystack.includes("faxineira") ||
    haystack.includes("negocios") ||
    haystack.includes("empreend") ||
    haystack.includes("cnpj")
  ) {
    return "negocios-e-mei";
  }

  if (
    /\bclt\b/.test(haystack) ||
    haystack.includes("rescisao") ||
    haystack.includes("fgts") ||
    haystack.includes("inss") ||
    /\bpis\b/.test(haystack) ||
    haystack.includes("pasep") ||
    haystack.includes("abono salarial") ||
    haystack.includes("seguro-desemprego") ||
    haystack.includes("seguro desemprego") ||
    haystack.includes("13 salario") ||
    haystack.includes("decimo terceiro") ||
    haystack.includes("salario minimo") ||
    haystack.includes("aposentadoria") ||
    haystack.includes("beneficio") ||
    haystack.includes("direitos")
  ) {
    return "direitos-e-dinheiro";
  }

  if (
    haystack.includes("curriculo") ||
    /\bats\b/.test(haystack) ||
    haystack.includes("gupy") ||
    haystack.includes("whatsapp") ||
    /\bcnh\b/.test(haystack) ||
    haystack.includes("porteiro") ||
    haystack.includes("motorista") ||
    haystack.includes("eletricista") ||
    haystack.includes("cuidador") ||
    haystack.includes("operador de caixa") ||
    haystack.includes("limpeza") ||
    haystack.includes("recepcionista") ||
    haystack.includes("auxiliar") ||
    haystack.includes("mecanico") ||
    haystack.includes("manutencao") ||
    haystack.includes("profissoes") ||
    haystack.includes("oficio")
  ) {
    return "oficios-e-curriculo";
  }

  if (
    haystack.includes("caged") ||
    haystack.includes("pnad") ||
    haystack.includes("ibge") ||
    haystack.includes("desemprego") ||
    /\bpss\b/.test(haystack) ||
    haystack.includes("concurso") ||
    haystack.includes("edital") ||
    haystack.includes("estagio") ||
    haystack.includes("selecao") ||
    haystack.includes("servico publico") ||
    haystack.includes("industria") ||
    haystack.includes("mercado") ||
    haystack.includes("dados")
  ) {
    return "mercado-e-dados";
  }

  return "carreira";
}

export function getEditorialSectionLabel(section: EditorialSection): string {
  return EDITORIAL_SECTION_BY_SLUG[section].label;
}

/**
 * Agrupa itens por pilar editorial mantendo apenas pilares com itens,
 * ordenados por volume descendente (desempate pela ordem canônica).
 */
export function groupItemsByEditorialSection<T>(
  items: readonly T[],
  getSection: (item: T) => EditorialSection,
): EditorialSectionGroup<T>[] {
  const buckets = new Map<EditorialSection, T[]>();

  for (const item of items) {
    const section = getSection(item);
    const list = buckets.get(section);
    if (list) {
      list.push(item);
    } else {
      buckets.set(section, [item]);
    }
  }

  const canonicalIndex = new Map<EditorialSection, number>(
    EDITORIAL_SECTIONS.map((s, idx) => [s.slug, idx]),
  );

  return EDITORIAL_SECTIONS.map((section) => ({
    section,
    items: buckets.get(section.slug) ?? [],
  }))
    .filter((group) => group.items.length > 0)
    .sort((a, b) => {
      if (b.items.length !== a.items.length) {
        return b.items.length - a.items.length;
      }
      return (canonicalIndex.get(a.section.slug) ?? 0) - (canonicalIndex.get(b.section.slug) ?? 0);
    });
}
