import type { BlogPost } from "@/lib/seo/blog";
import { EDITORIAL_TOOLS, type EditorialTool } from "@/lib/editorial/tools";

type ContextualToolSlug = EditorialTool["slug"];

/**
 * Exceções editoriais para artigos cuja intenção não pode ser inferida
 * corretamente apenas por título, slug e tags. `null` desativa o cartão.
 */
const CONTEXTUAL_TOOL_OVERRIDES: Readonly<Record<string, ContextualToolSlug | null>> = {
  "novo-caged-2026-brasil-soma-vagas-formais-setores":
    "calculadora-salario-liquido-clt",
  "abono-salarial-pis-pasep-2026-prazo-saque-dezembro":
    "calculadora-pis-pasep",
  "primeira-parcela-13-salario-2026-prazo-calculo":
    "calculadora-salario-liquido-clt",
  "guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt":
    "calculadora-rescisao-clt",
  "como-comprovar-experiencia-sem-carteira-assinada": null,
};

export interface ContextualLinksResult {
  article: BlogPost | null;
  tool: EditorialTool | null;
}

/**
 * Resolve o melhor artigo relacionado para interlinkagem contextual in-article.
 * Prioridade:
 * 1. Artigo pilar (`parentPillarId`), se o artigo atual for satélite.
 * 2. Artigo do mesmo `cluster` (mais recente).
 * 3. Artigo com maior interseção de `tags`.
 */
function resolveContextualArticle(
  currentPost: BlogPost,
  candidates: readonly BlogPost[]
): BlogPost | null {
  if (candidates.length === 0) return null;

  // Para notícias, prioriza artigos evergreen (guias/artigos) para transferir autoridade e reter o leitor
  const pool =
    currentPost.type === "news"
      ? candidates.filter((p) => p.type !== "news")
      : candidates;
  const effectiveCandidates = pool.length > 0 ? pool : candidates;

  // 1. Artigo do mesmo cluster
  if (currentPost.cluster) {
    const sameCluster = effectiveCandidates.find((p) => p.cluster === currentPost.cluster);
    if (sameCluster) return sameCluster;
  }

  // 3. Maior interseção de tags
  const currentTags = new Set((currentPost.tags ?? []).map((t) => t.toLowerCase()));
  if (currentTags.size > 0) {
    let bestMatch: BlogPost | null = null;
    let bestScore = 0;

    for (const candidate of effectiveCandidates) {
      const score = (candidate.tags ?? []).reduce(
        (acc, tag) => acc + (currentTags.has(tag.toLowerCase()) ? 1 : 0),
        0
      );
      if (score > bestScore) {
        bestScore = score;
        bestMatch = candidate;
      }
    }

    if (bestMatch) return bestMatch;
  }

  return effectiveCandidates[0] ?? null;
}

/**
 * Resolve a ferramenta gratuita mais aderente ao contexto do artigo.
 */
function resolveContextualTool(currentPost: BlogPost): EditorialTool | null {
  if (Object.prototype.hasOwnProperty.call(CONTEXTUAL_TOOL_OVERRIDES, currentPost.slug)) {
    const override = CONTEXTUAL_TOOL_OVERRIDES[currentPost.slug];
    return override
      ? EDITORIAL_TOOLS.find((tool) => tool.slug === override) ?? null
      : null;
  }

  const haystack = [
    currentPost.slug,
    currentPost.cluster ?? "",
    currentPost.title,
    ...(currentPost.tags ?? []),
  ]
    .join(" ")
    .toLowerCase();

  let targetSlug = "gerador-objetivo-curriculo";

  if (/(seguro-desemprego|seguro desemprego)/.test(haystack)) {
    targetSlug = "calculadora-seguro-desemprego";
  } else if (/(pis|pasep|abono-salarial|abono salarial)/.test(haystack)) {
    targetSlug = "calculadora-pis-pasep";
  } else if (/(escala-6x1|escala 6x1|jornada-de-trabalho|hora-extra|hora extra|adicional-noturno)/.test(haystack)) {
    targetSlug = "simulador-escala-6x1";
  } else if (/(clt-x-mei|clt vs mei|abrir-mei|abrir mei|\bmei\b|microempreendedor)/.test(haystack)) {
    targetSlug = "simulador-clt-x-mei";
  } else if (/(comparar-profiss|comparador-profiss|transicao-de-carreira|mudar-de-profissao)/.test(haystack)) {
    targetSlug = "comparador-profissoes";
  } else if (/(cbo|codigo-cbo|classificacao-brasileira|familia-ocupacional)/.test(haystack)) {
    targetSlug = "consulta-cbo";
  } else if (/(salario|liquido|inss|irrf|holerite|contracheque|desconto|13)/.test(haystack)) {
    targetSlug = "calculadora-salario-liquido-clt";
  } else if (/(rescisao|demissao|aviso-previo|fgts|clt|trabalhista)/.test(haystack)) {
    targetSlug = "calculadora-rescisao-clt";
  } else if (/(whatsapp|mensagem|recrutador|entrevista|contato|abordagem)/.test(haystack)) {
    targetSlug = "gerador-mensagem-whatsapp";
  } else if (/(ats|gupy|kenoby|modelo|formatar|pdf|harvard|curriculo-pronto)/.test(haystack)) {
    targetSlug = "gerador-curriculo-ats";
  }

  return EDITORIAL_TOOLS.find((t) => t.slug === targetSlug) ?? EDITORIAL_TOOLS[0] ?? null;
}

/**
 * Retorna os links contextuais (artigo + ferramenta) para injeção determinística in-article.
 */
export function getContextualLinks(
  currentPost: BlogPost,
  allPosts: readonly BlogPost[]
): ContextualLinksResult {
  const candidates = allPosts.filter(
    (p) => p.status === "published" && p.slug !== currentPost.slug
  );

  return {
    article: resolveContextualArticle(currentPost, candidates),
    tool: resolveContextualTool(currentPost),
  };
}
