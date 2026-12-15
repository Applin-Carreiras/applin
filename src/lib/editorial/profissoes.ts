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
 * Vertical `/profissoes` e `/profissoes/[slug]` (MVP 30 CBOs prioritários — applin#229).
 */
export const PROFISSOES_VERTICAL_ENABLED = true;

export function getProfissaoHref(slug: string, prioritariaMvp = false): string | null {
  if (!PROFISSOES_VERTICAL_ENABLED || !prioritariaMvp || !slug) return null;
  return `/profissoes/${slug}`;
}

export interface ProfissaoDestaque {
  readonly cbo: string;
  readonly cbo_formatado: string;
  readonly slug: string;
  readonly titulo: string;
  readonly admissoes_45_mais_12m: number | null;
  readonly salario_admissao_mediano: number | null;
  readonly salario_admissao_mediano_45_mais?: number | null;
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
    const manifest = (await res.json()) as ProfissoesManifest;
    if (!Array.isArray(manifest.ocupacoes_destaque) || manifest.ocupacoes_destaque.length === 0) {
      return manifest;
    }

    const enriched = await Promise.all(
      manifest.ocupacoes_destaque.slice(0, 8).map(async (occ) => {
        const det = await fetchProfissaoByCbo(occ.cbo);
        const mediano45 = det?.mercado_caged_12m?.recorte_45_mais?.salario_admissao_mediano ?? null;
        return mediano45 !== null
          ? { ...occ, salario_admissao_mediano_45_mais: mediano45 }
          : occ;
      }),
    );

    return {
      ...manifest,
      ocupacoes_destaque: [
        ...enriched,
        ...manifest.ocupacoes_destaque.slice(8),
      ],
    };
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

export interface ProfissaoHierarquiaNo {
  readonly codigo: string;
  readonly titulo: string;
}

export interface ProfissaoRelacionada {
  readonly cbo: string;
  readonly slug: string;
  readonly titulo: string;
}

export interface ProfissaoCagedResumo {
  readonly admissoes: number;
  readonly desligamentos: number;
  readonly saldo: number;
  readonly salario_admissao_medio: number | null;
  readonly salario_admissao_mediano: number | null;
  readonly salario_admissao_p25: number | null;
  readonly salario_admissao_p75: number | null;
  readonly amostra_salarial: number;
}

export interface ProfissaoCagedRecorte45 extends ProfissaoCagedResumo {
  readonly participacao_admissoes_pct: number;
}

export interface ProfissaoCagedUf {
  readonly uf: string;
  readonly codigo_ibge: string;
  readonly nome_uf: string;
  readonly admissoes: number;
  readonly desligamentos: number | null;
  readonly saldo: number;
  readonly admissoes_45_mais: number | null;
  readonly saldo_45_mais: number | null;
  readonly salario_admissao_medio: number | null;
  readonly salario_admissao_mediano: number | null;
}

export interface ProfissaoQualificacaoQbq {
  readonly disponivel: boolean;
  readonly nivel_qualificacao: string | null;
  readonly escolaridade_referencia: string | null;
  readonly descricao_sumaria: string | null;
  readonly conhecimentos: readonly string[];
  readonly habilidades: readonly string[];
  readonly atitudes: readonly string[];
  readonly atividades_cbo: readonly string[];
}

export interface ProfissaoDetalhe {
  readonly versao_schema: string;
  readonly cbo: string;
  readonly cbo_formatado: string;
  readonly slug: string;
  readonly titulo: string;
  readonly ativa: boolean;
  readonly prioritaria_mvp: boolean;
  readonly hierarquia: {
    readonly grande_grupo: ProfissaoHierarquiaNo;
    readonly subgrupo_principal: ProfissaoHierarquiaNo;
    readonly subgrupo: ProfissaoHierarquiaNo;
    readonly familia: ProfissaoHierarquiaNo;
  };
  readonly sinonimos: readonly string[];
  readonly ocupacoes_relacionadas: readonly ProfissaoRelacionada[];
  readonly mercado_caged_12m: {
    readonly disponivel: boolean;
    readonly janela_inicio: string | null;
    readonly janela_fim: string | null;
    readonly meses_cobertos: number;
    readonly geral: ProfissaoCagedResumo | null;
    readonly recorte_45_mais: ProfissaoCagedRecorte45 | null;
    readonly por_uf: readonly ProfissaoCagedUf[];
  };
  readonly estoque_rais: Record<string, unknown> | null;
  readonly qualificacao_qbq: ProfissaoQualificacaoQbq;
  readonly controle_temporal: {
    readonly periodo_referencia: string;
    readonly granularidade: string;
    readonly coletado_em: string;
    readonly valido_para_noticia_ate: string;
    readonly status_frescor: "fresco_noticia_rapida" | "evergreen_digital_pr" | "expirado_revalidar";
  };
  readonly rastreabilidade: {
    readonly fonte_primaria: string;
    readonly metodologia_curta: string;
    readonly citacao_pronta: string;
    readonly fontes_links: ReadonlyArray<{ readonly nome: string; readonly url: string }>;
  };
}

export interface ProfissaoFaqItem {
  readonly question: string;
  readonly answer: string;
}

/**
 * Busca a ficha individual completa (`ocupacoes/<cbo>.json`) na CDN com cache ISR.
 */
export async function fetchProfissaoByCbo(cbo: string): Promise<ProfissaoDetalhe | null> {
  const digits = extractCboDigits(cbo);
  if (digits.length !== 6) return null;

  try {
    const res = await fetch(`${PROFISSOES_CDN_BASE}/ocupacoes/${digits}.json`, {
      next: { revalidate: 3600, tags: ["profissoes-data"] },
    });
    if (!res.ok) return null;
    return (await res.json()) as ProfissaoDetalhe;
  } catch {
    return null;
  }
}

/**
 * Resolve uma ocupação estritamente dentro do conjunto MVP (`manifest.ocupacoes_destaque`).
 * Retorna `null` para slugs fora do MVP (evitando indexação em massa de 2.700 páginas).
 */
export async function fetchProfissaoMvpBySlug(
  slug: string,
): Promise<{ manifest: ProfissoesManifest; detalhe: ProfissaoDetalhe } | null> {
  const manifest = await fetchProfissoesManifest();
  if (!manifest) return null;

  const destaque = manifest.ocupacoes_destaque.find((item) => item.slug === slug);
  if (!destaque) return null;

  const detalhe = await fetchProfissaoByCbo(destaque.cbo);
  if (!detalhe) return null;

  return { manifest, detalhe };
}

/**
 * Normaliza capitalização de títulos vindos da CBO/Base dos Dados para português natural,
 * preservando siglas técnicas.
 */
const CBO_LOWERCASE_CONNECTORS = new Set([
  "a", "ao", "aos", "as", "com", "da", "das", "de", "do", "dos",
  "e", "em", "na", "nas", "no", "nos", "o", "os", "ou", "para", "por", "sem",
]);
const CBO_UPPERCASE_ACRONYMS = new Set([
  "ATS", "CBO", "CLT", "CNH", "CNC", "EAD", "EPI", "EPIS",
  "FGTS", "INSS", "MEI", "MTE", "NR", "NRS", "PCD", "RH", "SUS", "TI", "UF", "UTI",
]);

export function formatPortugueseJobTitle(raw: string): string {
  const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
  if (!cleaned) return "";

  return cleaned
    .split(" ")
    .map((word, idx) => {
      const match = word.match(/^([^A-Za-zÀ-ÿ0-9]*)([A-Za-zÀ-ÿ0-9-]+)([^A-Za-zÀ-ÿ0-9]*)$/);
      if (!match) return word;
      const [, prefix, core, suffix] = match;
      const upper = core.toUpperCase();
      if (CBO_UPPERCASE_ACRONYMS.has(upper)) {
        return `${prefix}${upper}${suffix}`;
      }
      const lower = core.toLowerCase();
      if (idx === 0) {
        return `${prefix}${lower.charAt(0).toUpperCase()}${lower.slice(1)}${suffix}`;
      }
      if (CBO_LOWERCASE_CONNECTORS.has(lower)) {
        return `${prefix}${lower}${suffix}`;
      }
      return `${prefix}${lower}${suffix}`;
    })
    .join(" ");
}

/**
 * Gera 4 perguntas frequentes 100% factuais a partir dos dados oficiais do JSON da ocupação.
 */
export function buildProfissaoFaqItems(detalhe: ProfissaoDetalhe): ProfissaoFaqItem[] {
  const titulo = formatPortugueseJobTitle(detalhe.titulo);
  const { cbo_formatado, hierarquia, sinonimos, mercado_caged_12m } = detalhe;
  const familiaTitulo = formatPortugueseJobTitle(hierarquia.familia.titulo);
  const itens: ProfissaoFaqItem[] = [];

  if (mercado_caged_12m.disponivel && mercado_caged_12m.geral) {
    const g = mercado_caged_12m.geral;
    const faixaTexto =
      g.salario_admissao_p25 !== null && g.salario_admissao_p75 !== null
        ? ` A faixa P25–P75 (50% centrais dos salários de admissão válidos) vai de ${formatCurrencyBrl(g.salario_admissao_p25)} a ${formatCurrencyBrl(g.salario_admissao_p75)}.`
        : "";
    itens.push({
      question: `O salário de ${titulo} exibido é salário de entrada ou piso sindical?`,
      answer: `É salário de entrada (admissão CLT), não piso sindical. Nos últimos ${mercado_caged_12m.meses_cobertos} meses fechados do Novo CAGED (${mercado_caged_12m.janela_inicio} a ${mercado_caged_12m.janela_fim}), a mediana salarial de admissão para ${titulo} foi de ${formatCurrencyBrl(g.salario_admissao_mediano)} e a média de ${formatCurrencyBrl(g.salario_admissao_medio)}.${faixaTexto} O valor não soma horas extras, adicionais ou benefícios, e o piso varia conforme a convenção coletiva do sindicato local.`,
    });

    const saldoStr = g.saldo >= 0 ? `+${formatIntegerPtBr(g.saldo)}` : formatIntegerPtBr(g.saldo);
    itens.push({
      question: `Saldo positivo de ${titulo} no Novo CAGED significa vagas abertas?`,
      answer: `Não. O saldo líquido (${saldoStr} postos formais no período) representa a diferença entre admissões (${formatIntegerPtBr(g.admissoes)}) e desligamentos (${formatIntegerPtBr(g.desligamentos)}) já registrados em carteira assinada. Ele indica se o setor expandiu ou retraiu o emprego formal, e não a quantidade de vagas anunciadas em aberto hoje.`,
    });
  }

  if (mercado_caged_12m.disponivel && mercado_caged_12m.recorte_45_mais) {
    const r45 = mercado_caged_12m.recorte_45_mais;
    const saldoStr = r45.saldo >= 0 ? `+${formatIntegerPtBr(r45.saldo)}` : formatIntegerPtBr(r45.saldo);
    itens.push({
      question: `Profissionais com 45 anos ou mais são contratados como ${titulo}?`,
      answer: `Sim. Entre ${mercado_caged_12m.janela_inicio} e ${mercado_caged_12m.janela_fim}, o Novo CAGED registrou ${formatIntegerPtBr(r45.admissoes)} admissões formais de profissionais com 45 anos ou mais na ocupação ${titulo} (${r45.participacao_admissoes_pct.toFixed(1).replace(".", ",")}% das admissões da função, com saldo líquido de ${saldoStr} postos e mediana salarial de admissão 45+ de ${formatCurrencyBrl(r45.salario_admissao_mediano)}).`,
    });
  }

  const sinonimosTexto =
    sinonimos.length > 0
      ? ` Também aparece na tabela do MTE sob sinônimos como ${sinonimos.slice(0, 4).map((s) => formatPortugueseJobTitle(s)).join(", ")}.`
      : "";
  const topEstadosTexto =
    mercado_caged_12m.por_uf.length > 0
      ? ` Os estados com maior volume de admissões formais no período foram ${mercado_caged_12m.por_uf
          .slice(0, 3)
          .map((u) => `${u.nome_uf} (${formatIntegerPtBr(u.admissoes)} admissões)`)
          .join(", ")}.`
      : "";

  itens.push({
    question: `Qual é o código CBO de ${titulo} e quais estados mais contratam?`,
    answer: `O código oficial de ${titulo} na CBO 2002 (MTE) é ${cbo_formatado}, pertencente à família ${hierarquia.familia.codigo} (${familiaTitulo}).${sinonimosTexto}${topEstadosTexto}`,
  });

  return itens;
}

const cachedDetailByCbo = new Map<string, ProfissaoDetalhe>();

/**
 * Busca a ficha individual (`ocupacoes/<cbo>.json`) no cliente com cache em memória.
 */
export async function fetchProfissaoDetailClient(cbo: string): Promise<ProfissaoDetalhe | null> {
  const digits = extractCboDigits(cbo);
  if (digits.length !== 6) return null;

  const cached = cachedDetailByCbo.get(digits);
  if (cached) return cached;

  try {
    const res = await fetch(`${PROFISSOES_CDN_BASE}/ocupacoes/${digits}.json`);
    if (!res.ok) return null;
    const data = (await res.json()) as ProfissaoDetalhe;
    cachedDetailByCbo.set(digits, data);
    return data;
  } catch {
    return null;
  }
}

export type ComparisonWinner = "a" | "b" | "empate" | null;

export interface ProfissoesComparisonSummary {
  readonly diferencaSalarioMedianoReais: number | null;
  readonly diferencaSalarioMedianoPct: number | null;
  readonly maiorSalario: ComparisonWinner;
  readonly maiorSaldo45Mais: ComparisonWinner;
  readonly maiorParticipacao45Mais: ComparisonWinner;
}

/**
 * Calcula métricas comparativas puras entre duas ocupações CBO (salário de admissão + CAGED 45+).
 */
export function compareProfissoes(
  a: ProfissaoDetalhe,
  b: ProfissaoDetalhe,
): ProfissoesComparisonSummary {
  const salA = a.mercado_caged_12m.geral?.salario_admissao_mediano ?? a.mercado_caged_12m.geral?.salario_admissao_medio ?? null;
  const salB = b.mercado_caged_12m.geral?.salario_admissao_mediano ?? b.mercado_caged_12m.geral?.salario_admissao_medio ?? null;

  let diferencaSalarioMedianoReais: number | null = null;
  let diferencaSalarioMedianoPct: number | null = null;
  let maiorSalario: ComparisonWinner = null;

  if (salA !== null && salB !== null) {
    diferencaSalarioMedianoReais = Number((salA - salB).toFixed(2));
    if (Math.abs(salA - salB) < 0.01) {
      maiorSalario = "empate";
      diferencaSalarioMedianoPct = 0;
    } else {
      maiorSalario = salA > salB ? "a" : "b";
      const menor = Math.min(salA, salB);
      diferencaSalarioMedianoPct = menor > 0 ? Number((((Math.abs(salA - salB)) / menor) * 100).toFixed(1)) : null;
    }
  }

  const saldo45A = a.mercado_caged_12m.recorte_45_mais?.saldo ?? null;
  const saldo45B = b.mercado_caged_12m.recorte_45_mais?.saldo ?? null;
  let maiorSaldo45Mais: ComparisonWinner = null;
  if (saldo45A !== null && saldo45B !== null) {
    maiorSaldo45Mais = saldo45A === saldo45B ? "empate" : saldo45A > saldo45B ? "a" : "b";
  }

  const part45A = a.mercado_caged_12m.recorte_45_mais?.participacao_admissoes_pct ?? null;
  const part45B = b.mercado_caged_12m.recorte_45_mais?.participacao_admissoes_pct ?? null;
  let maiorParticipacao45Mais: ComparisonWinner = null;
  if (part45A !== null && part45B !== null) {
    maiorParticipacao45Mais =
      Math.abs(part45A - part45B) < 0.05 ? "empate" : part45A > part45B ? "a" : "b";
  }

  return {
    diferencaSalarioMedianoReais,
    diferencaSalarioMedianoPct,
    maiorSalario,
    maiorSaldo45Mais,
    maiorParticipacao45Mais,
  };
}
