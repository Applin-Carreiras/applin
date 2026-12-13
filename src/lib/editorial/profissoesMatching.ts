import { normalizeCboSearchText, type ProfissaoDestaque } from "./profissoes";

export interface PostForProfissaoMatch {
  readonly slug?: string;
  readonly title?: string;
  readonly tags?: readonly string[];
}

/**
 * Sinônimos populares brasileiros mapeados para os 30 slugs MVP de `/profissoes/[slug]`.
 * Permite casar artigos de currículo e carreira escritos em linguagem cotidiana
 * (ex.: "Auxiliar de Limpeza", "Auxiliar Administrativo", "Caminhoneiro") com a
 * ocupação oficial da CBO 2002 sem falsos positivos em artigos genéricos.
 */
const MVP_PROFISSAO_ALIASES: Readonly<Record<string, readonly string[]>> = {
  "faxineiro-514320": [
    "faxineiro",
    "faxineira",
    "auxiliar de limpeza",
    "servicos gerais",
    "auxiliar de servicos gerais",
  ],
  "motorista-de-caminhao-rotas-regionais-e-internacionais": [
    "motorista de caminhao",
    "caminhoneiro",
    "motorista carreteiro",
    "motorista categoria d",
    "motorista categoria e",
  ],
  "alimentador-de-linha-de-producao": [
    "alimentador de linha de producao",
    "auxiliar de producao",
    "operador de producao",
    "linha de producao",
  ],
  pedreiro: ["pedreiro", "pedreiro de alvenaria"],
  "servente-de-obras": ["servente de obras", "ajudante de pedreiro", "ajudante de obras"],
  "vendedor-de-comercio-varejista": [
    "vendedor de comercio varejista",
    "vendedor de loja",
    "vendedor varejo",
    "vendedora",
    "vendedor",
  ],
  "auxiliar-nos-servicos-de-alimentacao": [
    "auxiliar de cozinha",
    "ajudante de cozinha",
    "auxiliar nos servicos de alimentacao",
    "servicos de alimentacao",
  ],
  "cozinheiro-geral": ["cozinheiro", "cozinheira"],
  "porteiro-de-edificios": ["porteiro", "controlador de acesso", "portaria"],
  "operador-de-caixa": ["operador de caixa", "operadora de caixa", "caixa de supermercado"],
  "atendente-de-lojas-e-mercados": [
    "atendente de loja",
    "atendente de mercado",
    "atendente de supermercado",
    "balconista",
  ],
  "vigilante-patrimonial": ["vigilante", "seguranca patrimonial"],
  "assistente-administrativo": ["assistente administrativo", "auxiliar administrativo"],
  "trabalhador-de-servicos-de-limpeza-e-conservacao-de-areas-publicas": [
    "limpeza urbana",
    "gari",
    "conservacao de areas publicas",
  ],
  "auxiliar-de-escritorio": ["auxiliar de escritorio", "escriturario"],
  "auxiliar-de-logistica": [
    "auxiliar de logistica",
    "logistica e estoque",
    "estoquista",
    "almoxarife",
    "conferente de estoque",
  ],
  "repositor-de-mercadorias": [
    "repositor",
    "repositora",
    "repositor de mercadorias",
    "repositor de supermercado",
  ],
  "trabalhador-agropecuario-em-geral": ["trabalhador agropecuario", "trabalhador rural"],
  "tecnico-de-enfermagem": ["tecnico de enfermagem", "tecnica de enfermagem", "auxiliar de enfermagem"],
  "trabalhador-volante-da-agricultura": ["trabalhador agricola", "trabalhador volante da agricultura"],
  "trabalhador-da-manutencao-de-edificacoes-514325": [
    "manutencao predial",
    "auxiliar de manutencao predial",
  ],
  vigia: ["vigia", "vigia noturno"],
  "zelador-de-edificio": ["zelador", "zeladoria"],
  "recepcionista-em-geral": ["recepcionista", "recepcionista hospitalar", "recepcionista clinica"],
  "motorista-de-furgao-ou-veiculo-similar": [
    "motorista entregador",
    "motorista de furgao",
    "motorista categoria b",
  ],
  acougueiro: ["acougueiro", "acougue"],
  frentista: ["frentista", "posto de combustivel"],
  "mestre-construcao-civil": ["mestre de obras", "encarregado de obras"],
  "motorista-de-onibus-urbano": ["motorista de onibus"],
  soldador: ["soldador", "soldador mig", "soldador tig"],
};

function normalizeForPhraseMatch(value: string): string {
  return normalizeCboSearchText(value)
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasWholePhrase(haystack: string, phrase: string): boolean {
  if (!haystack || !phrase) return false;
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(?:^|\\s)${escaped}(?:$|\\s)`);
  return regex.test(haystack);
}

/**
 * Encontra a ocupação MVP (`/profissoes/[slug]`) mais relevante para um artigo
 * ou notícia. Exige correspondência explícita por frase inteira no slug, título
 * ou tags para evitar falsos positivos em guias genéricos.
 */
export function resolveRelatedProfissaoForPost(
  post: PostForProfissaoMatch | null | undefined,
  ocupacoesDestaque: readonly ProfissaoDestaque[],
): ProfissaoDestaque | null {
  if (!post || !ocupacoesDestaque || ocupacoesDestaque.length === 0) return null;

  const normSlug = normalizeForPhraseMatch(post.slug || "");
  const normTitle = normalizeForPhraseMatch(post.title || "");
  const normTags = (post.tags || []).map((t) => normalizeForPhraseMatch(t)).filter(Boolean);

  let bestItem: ProfissaoDestaque | null = null;
  let bestScore = 0;

  for (const item of ocupacoesDestaque) {
    const aliases = new Set<string>([
      normalizeForPhraseMatch(item.titulo),
      ...(MVP_PROFISSAO_ALIASES[item.slug] || []).map((alias) => normalizeForPhraseMatch(alias)),
    ]);

    let itemScore = 0;

    for (const phrase of aliases) {
      if (!phrase || phrase.length < 4) continue;
      // Frases mais específicas (mais palavras) recebem leve bônus para desempatar
      // ex.: "motorista de caminhao" > "motorista" ou "auxiliar de cozinha" > "cozinheiro".
      const specificityBonus = phrase.includes(" ") ? 2 : 0;

      if (hasWholePhrase(normSlug, phrase)) {
        itemScore = Math.max(itemScore, 10 + specificityBonus);
      }
      if (hasWholePhrase(normTitle, phrase)) {
        itemScore = Math.max(itemScore, 8 + specificityBonus);
      }
      if (normTags.some((tag) => hasWholePhrase(tag, phrase))) {
        itemScore = Math.max(itemScore, 6 + specificityBonus);
      }
    }

    if (itemScore > bestScore) {
      bestScore = itemScore;
      bestItem = item;
    }
  }

  // Exige correspondência explícita no slug ou título (score >= 8)
  return bestScore >= 8 ? bestItem : null;
}
