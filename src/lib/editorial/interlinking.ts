import type { BlogPost } from "@/lib/seo/blog";
import { EDITORIAL_TOOLS, type EditorialTool } from "@/lib/editorial/tools";

type ContextualToolSlug = EditorialTool["slug"];

/**
 * Exceções editoriais para artigos cuja intenção não pode ser inferida
 * corretamente apenas por título, slug e tags. `null` desativa o cartão.
 */
const CONTEXTUAL_TOOL_OVERRIDES: Readonly<Record<string, ContextualToolSlug | null>> = {
  "alternativa-ao-canva-para-curriculo-ats": "analisador-curriculo",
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

const STOP_WORDS = new Set([
  "como", "para", "sobre", "guia", "passo", "mais", "menos", "quem", "pode",
  "qual", "quais", "quando", "onde", "porque", "pelo", "pela", "pelos", "pelas",
  "entre", "apos", "antes", "depois", "tudo", "voce", "brasil", "2026", "2027",
]);

function extractKeywords(text: string): Set<string> {
  const normalized = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const tokens = new Set<string>();
  for (const word of normalized.split(/\s+/)) {
    if (word.length >= 4 && !STOP_WORDS.has(word)) {
      tokens.add(word);
    }
  }
  return tokens;
}

/**
 * Resolve o melhor artigo relacionado para interlinkagem contextual in-article.
 * Ranqueia candidatos por interseção de tags, palavras-chave de título/slug,
 * afinidade de seção/cluster e prioridade a guias evergreen (`type !== "news"`).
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

  const currentTags = new Set((currentPost.tags ?? []).map((t) => t.toLowerCase()));
  const currentKeywords = extractKeywords(`${currentPost.title} ${currentPost.slug}`);

  let bestMatch: BlogPost | null = null;
  let bestScore = -1;

  for (const candidate of effectiveCandidates) {
    let score = 0;

    if (currentTags.size > 0) {
      for (const tag of candidate.tags ?? []) {
        if (currentTags.has(tag.toLowerCase())) {
          score += 10;
        }
      }
    }

    if (currentKeywords.size > 0) {
      const candidateKeywords = extractKeywords(`${candidate.title} ${candidate.slug}`);
      for (const kw of candidateKeywords) {
        if (currentKeywords.has(kw)) {
          score += 4;
        }
      }
    }

    if (currentPost.section && candidate.section === currentPost.section) {
      score += 3;
    }
    if (currentPost.cluster && candidate.cluster === currentPost.cluster) {
      score += 2;
    }
    if (candidate.type !== "news") {
      score += 5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = candidate;
    }
  }

  return bestMatch ?? effectiveCandidates[0] ?? null;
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

  const subject = [currentPost.slug, currentPost.title].join(" ").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/-/g, " ");
  const review = /\bcurriculo\b/.test(subject) &&
    /\b(revisar|revisao|analisar|analise|erros?|legibilidade|legivel|sem retorno|compatibilidade|nao passa|reprovado)\b/.test(subject);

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
  } else if (review && currentPost.type !== "news") {
    targetSlug = "analisador-curriculo";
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
