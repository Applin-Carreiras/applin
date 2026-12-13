/**
 * Camada compartilhada de consumo da vertical de profissões (CBO 2002 + QBQ + Novo CAGED 12m)
 * publicada em https://cdn.applin.com.br/dados/profissoes/.
 *
 * Reutilizada por:
 * - /ferramentas/consulta-cbo (applin#230)
 * - /profissoes e /profissoes/[slug] (applin#229)
 * - /ferramentas/comparador-profissoes (applin#226)
 */

export const PROFISSOES_CDN_BASE = "https://cdn.applin.com.br/dados/profissoes";

/**
 * Ativar para `true` assim que a rota `/profissoes/[slug]` (applin#229) estiver publicada.
 * Mantido como `false` na entrega da #230 para evitar 404 e falha no `validate:links`.
 */
export const PROFISSOES_VERTICAL_ENABLED = false;

export function getProfissaoHref(slug: string): string | null {
  if (!PROFISSOES_VERTICAL_ENABLED || !slug) return null;
  return `/profissoes/${slug}`;
}

export interface ProfissaoDestaque {
  readonly cbo: string;
  readonly cbo_formatado: string;
  readonly slug: string;
  readonly titulo: string;
  readonly admissoes_45_mais_12m: number | null;
  readonly salario_admissao_mediano: number | null;
}

export interface ProfissoesManifest {
  readonly versao_schema: string;
  readonly gerado_em: string;
  readonly controle_temporal: {
    readonly periodo_referencia_caged: string | null;
    readonly janela_caged_inicio: string | null;
    readonly janela_caged_fim: string | null;
    readonly janela_meses: number;
    readonly coletado_em: string;
    readonly valido_para_noticia_ate: string;
    readonly status_frescor: "fresco_noticia_rapida" | "evergreen_digital_pr" | "expirado_revalidar";
  };
  readonly totais: {
    readonly ocupacoes_total: number;
    readonly ocupacoes_ativas: number;
    readonly familias: number;
    readonly sinonimos: number;
    readonly ocupacoes_com_caged: number;
    readonly ocupacoes_com_qbq: number;
  };
  readonly ocupacoes_destaque: readonly ProfissaoDestaque[];
  readonly rastreabilidade: {
    readonly fonte_primaria: string;
    readonly metodologia_curta: string;
    readonly citacao_pronta: string;
    readonly fontes_links: ReadonlyArray<{ readonly nome: string; readonly url: string }>;
  };
}

export interface ProfissaoIndexItem {
  readonly cbo: string;
  readonly cbo_formatado: string;
  readonly slug: string;
  readonly titulo: string;
  readonly familia_codigo: string;
  readonly familia_titulo: string;
  readonly grande_grupo_codigo: string;
  readonly grande_grupo_titulo: string;
  readonly ativa: boolean;
  readonly prioritaria_mvp: boolean;
  readonly tem_caged: boolean;
  readonly tem_qbq: boolean;
  readonly admissoes_12m: number | null;
  readonly saldo_12m: number | null;
  readonly admissoes_45_mais_12m: number | null;
  readonly saldo_45_mais_12m: number | null;
  readonly salario_admissao_medio: number | null;
  readonly salario_admissao_mediano: number | null;
}

export interface ProfissoesIndexPayload {
  readonly versao_schema: string;
  readonly gerado_em: string;
  readonly periodo_referencia_caged: string | null;
  readonly total: number;
  readonly itens: readonly ProfissaoIndexItem[];
}

export interface ProfissaoSinonimoItem {
  readonly sinonimo: string;
  readonly sinonimo_norm: string;
  readonly cbo: string;
  readonly titulo_oficial: string;
  readonly slug: string;
}

export interface ProfissoesSinonimosPayload {
  readonly versao_schema: string;
  readonly gerado_em: string;
  readonly total: number;
  readonly itens: readonly ProfissaoSinonimoItem[];
}

export interface ProfissoesSearchDatasets {
  readonly index: ProfissoesIndexPayload;
  readonly sinonimos: ProfissoesSinonimosPayload;
}

export interface CboSearchResult {
  readonly item: ProfissaoIndexItem;
  readonly score: number;
  readonly matchedSinonimo: string | null;
  readonly matchedBy: "codigo" | "titulo" | "sinonimo" | "familia";
}

export interface SearchCboOptions {
  readonly apenasAtivas?: boolean;
  readonly limit?: number;
}

let cachedClientDatasets: ProfissoesSearchDatasets | null = null;
let inflightClientPromise: Promise<ProfissoesSearchDatasets> | null = null;

/**
 * Normaliza texto para busca tolerante a acentos, caixa e espaços extras.
 */
export function normalizeCboSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Extrai apenas dígitos quando o usuário digita um código CBO (ex.: "5143-20" -> "514320").
 */
export function extractCboDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/**
 * Busca leve no servidor (`manifest.json` ~9 KB) para SSR / ISR com zero impacto no LCP.
 */
export async function fetchProfissoesManifest(): Promise<ProfissoesManifest | null> {
  try {
    const res = await fetch(`${PROFISSOES_CDN_BASE}/manifest.json`, {
      next: { revalidate: 3600, tags: ["profissoes-data"] },
    });
    if (!res.ok) return null;
    return (await res.json()) as ProfissoesManifest;
  } catch {
    return null;
  }
}

/**
 * Carrega `index.json` e `sinonimos.json` diretamente da Cloudflare CDN no cliente,
 * com cache em memória para evitar re-downloads na sessão.
 */
export async function fetchProfissoesSearchDatasets(
  forceRefresh = false,
): Promise<ProfissoesSearchDatasets> {
  if (!forceRefresh && cachedClientDatasets) {
    return cachedClientDatasets;
  }
  if (!forceRefresh && inflightClientPromise) {
    return inflightClientPromise;
  }

  inflightClientPromise = Promise.all([
    fetch(`${PROFISSOES_CDN_BASE}/index.json`),
    fetch(`${PROFISSOES_CDN_BASE}/sinonimos.json`),
  ])
    .then(async ([idxRes, sinRes]) => {
      if (!idxRes.ok || !sinRes.ok) {
        throw new Error(
          `Falha ao carregar base CBO (index=${idxRes.status}, sinonimos=${sinRes.status})`,
        );
      }
      const [index, sinonimos] = (await Promise.all([
        idxRes.json(),
        sinRes.json(),
      ])) as [ProfissoesIndexPayload, ProfissoesSinonimosPayload];
      const payload: ProfissoesSearchDatasets = { index, sinonimos };
      cachedClientDatasets = payload;
      return payload;
    })
    .finally(() => {
      inflightClientPromise = null;
    });

  return inflightClientPromise;
}

/**
 * Motor puro de busca CBO por código (`5143-20` ou `514320`), título oficial, sinônimo ou família.
 */
export function searchCboOccupations(
  query: string,
  indexItems: readonly ProfissaoIndexItem[],
  sinonimos: readonly ProfissaoSinonimoItem[],
  options: SearchCboOptions = {},
): CboSearchResult[] {
  const { apenasAtivas = true, limit = 50 } = options;
  const queryNorm = normalizeCboSearchText(query);
  if (!queryNorm) return [];

  const queryDigits = extractCboDigits(queryNorm);
  const isCodeQuery = queryDigits.length >= 2 && /^[\d\s.-]+$/.test(queryNorm);
  const tokens = queryNorm.split(" ").filter((t) => t.length >= 2);

  // Mapa rápido por CBO para cruzar sinônimos
  const byCbo = new Map<string, ProfissaoIndexItem>();
  for (const item of indexItems) {
    if (apenasAtivas && !item.ativa) continue;
    byCbo.set(item.cbo, item);
  }

  const bestByCbo = new Map<string, CboSearchResult>();

  const registerMatch = (candidate: CboSearchResult) => {
    const existing = bestByCbo.get(candidate.item.cbo);
    if (!existing || candidate.score > existing.score) {
      bestByCbo.set(candidate.item.cbo, candidate);
    }
  };

  // 1. Varre ocupações oficiais (código, título e família)
  for (const item of byCbo.values()) {
    if (isCodeQuery) {
      if (item.cbo === queryDigits || item.cbo_formatado === queryNorm) {
        registerMatch({ item, score: 100, matchedSinonimo: null, matchedBy: "codigo" });
        continue;
      }
      if (item.cbo.startsWith(queryDigits)) {
        registerMatch({ item, score: 86, matchedSinonimo: null, matchedBy: "codigo" });
        continue;
      }
      if (item.familia_codigo === queryDigits) {
        registerMatch({ item, score: 82, matchedSinonimo: null, matchedBy: "familia" });
        continue;
      }
    }

    const tituloNorm = normalizeCboSearchText(item.titulo);
    if (tituloNorm === queryNorm) {
      registerMatch({ item, score: 96, matchedSinonimo: null, matchedBy: "titulo" });
      continue;
    }
    if (tituloNorm.startsWith(queryNorm)) {
      registerMatch({ item, score: 84, matchedSinonimo: null, matchedBy: "titulo" });
      continue;
    }
    if (tituloNorm.includes(queryNorm)) {
      registerMatch({ item, score: 74, matchedSinonimo: null, matchedBy: "titulo" });
      continue;
    }
    if (tokens.length >= 2 && tokens.every((t) => tituloNorm.includes(t))) {
      registerMatch({ item, score: 66, matchedSinonimo: null, matchedBy: "titulo" });
      continue;
    }

    // Match secundário na família ocupacional
    if (queryNorm.length >= 4) {
      const famNorm = normalizeCboSearchText(item.familia_titulo);
      if (famNorm.includes(queryNorm)) {
        registerMatch({ item, score: 48, matchedSinonimo: null, matchedBy: "familia" });
      }
    }
  }

  // 2. Varre sinônimos oficiais (quando não for busca puramente numérica)
  if (!isCodeQuery && queryNorm.length >= 2) {
    for (const sin of sinonimos) {
      const item = byCbo.get(sin.cbo);
      if (!item) continue;

      const sinNorm = sin.sinonimo_norm || normalizeCboSearchText(sin.sinonimo);
      if (sinNorm === queryNorm) {
        registerMatch({ item, score: 92, matchedSinonimo: sin.sinonimo, matchedBy: "sinonimo" });
      } else if (sinNorm.startsWith(queryNorm)) {
        registerMatch({ item, score: 80, matchedSinonimo: sin.sinonimo, matchedBy: "sinonimo" });
      } else if (sinNorm.includes(queryNorm)) {
        registerMatch({ item, score: 70, matchedSinonimo: sin.sinonimo, matchedBy: "sinonimo" });
      } else if (tokens.length >= 2 && tokens.every((t) => sinNorm.includes(t))) {
        registerMatch({ item, score: 62, matchedSinonimo: sin.sinonimo, matchedBy: "sinonimo" });
      }
    }
  }

  const results = Array.from(bestByCbo.values());
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.item.ativa !== b.item.ativa) return a.item.ativa ? -1 : 1;
    const admA = a.item.admissoes_12m ?? -1;
    const admB = b.item.admissoes_12m ?? -1;
    if (admB !== admA) return admB - admA;
    return a.item.cbo.localeCompare(b.item.cbo);
  });

  return results.slice(0, limit);
}

export function formatCurrencyBrl(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  });
}

export function formatIntegerPtBr(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return Math.round(value).toLocaleString("pt-BR");
}
