export type IndicatorTrend = "up" | "down" | "neutral";

export interface IndicatorHistoryPoint {
  date: string;
  label: string;
  value: number;
  formattedValue: string;
}

export interface WorkerIndicator {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
  category: "trabalho" | "economia";
  value: string;
  delta?: string;
  trend: IndicatorTrend;
  /** True when an upward move is positive for the worker (e.g. minimum wage, formal jobs). */
  positiveIsGood: boolean;
  source: string;
  referenceDate: string;
  sourceName: string;
  sourceUrl: string;
  frequency: string;
  impactForWorker: string;
  history: readonly IndicatorHistoryPoint[];
}

interface BcbDataPoint {
  data: string;
  valor: string;
}

interface BcbSeriesSpec {
  id: string;
  seriesCode: number;
  unit: "percent" | "currency";
  deltaUnit: "pp" | "percent";
  fallback: WorkerIndicator;
}

function makeHistory(
  points: readonly [string, number][],
  unit: "percent" | "currency"
): readonly IndicatorHistoryPoint[] {
  return points.map(([label, value]) => ({
    date: label,
    label,
    value,
    formattedValue: formatIndicatorValue(value, unit),
  }));
}

function formatNumberPtBr(value: number, minDecimals: number, maxDecimals = minDecimals): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  });
}

function formatIndicatorValue(value: number, unit: "percent" | "currency"): string {
  if (unit === "currency") {
    const hasCents = Math.round(value * 100) % 100 !== 0;
    return `R$ ${formatNumberPtBr(value, hasCents ? 2 : 0)}`;
  }
  return `${formatNumberPtBr(value, 1, 2)}%`;
}

export const FALLBACK_INDICATORS: readonly WorkerIndicator[] = [
  {
    id: "desemprego",
    slug: "desemprego",
    label: "Desemprego (PNAD)",
    shortLabel: "Desemprego",
    category: "trabalho",
    value: "5,2%",
    delta: "-0,2 p.p.",
    trend: "down",
    positiveIsGood: false,
    source: "IBGE/BCB",
    referenceDate: "09/2026",
    sourceName: "IBGE — PNAD Contínua (Série BCB SGS 24369)",
    sourceUrl: "https://www.ibge.gov.br/estatisticas/sociais/trabalho/9173-pesquisa-nacional-por-amostra-de-domicilios-continua-trimestral.html",
    frequency: "Mensal (trimestre móvel)",
    impactForWorker:
      "Mede o percentual de brasileiros na força de trabalho que estão procurando emprego. Taxas menores indicam mercado mais aquecido e maior poder de negociação salarial.",
    history: makeHistory(
      [
        ["04/2026", 5.8],
        ["05/2026", 5.7],
        ["06/2026", 5.5],
        ["07/2026", 5.4],
        ["08/2026", 5.4],
        ["09/2026", 5.2],
      ],
      "percent"
    ),
  },
  {
    id: "salario-minimo",
    slug: "salario-minimo",
    label: "Salário Mínimo",
    shortLabel: "Sal. Mínimo",
    category: "trabalho",
    value: "R$ 1.518",
    trend: "neutral",
    positiveIsGood: true,
    source: "MTE/BCB",
    referenceDate: "2026",
    sourceName: "Governo Federal / Banco Central (Série SGS 1619)",
    sourceUrl: "https://dadosabertos.bcb.gov.br/dataset/1619-salario-minimo",
    frequency: "Reajuste anual",
    impactForWorker:
      "Piso nacional da remuneração formal no Brasil. Também corrige benefícios do INSS, seguro-desemprego, abono salarial PIS/Pasep e a contribuição mensal do MEI.",
    history: makeHistory(
      [
        ["2022", 1212],
        ["2023", 1320],
        ["2024", 1412],
        ["2025", 1518],
        ["2026", 1518],
      ],
      "currency"
    ),
  },
  {
    id: "caged",
    slug: "caged",
    label: "Saldo de empregos CLT (Caged)",
    shortLabel: "Novo Caged",
    category: "trabalho",
    value: "+3.271",
    trend: "up",
    positiveIsGood: true,
    source: "MTE",
    referenceDate: "10/2026",
    sourceName: "Ministério do Trabalho e Emprego — Novo Caged",
    sourceUrl: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/estatisticas-trabalho/novo-caged",
    frequency: "Mensal",
    impactForWorker:
      "Saldo líquido entre admissões e demissões com carteira assinada no país. Saldo positivo mostra quais setores estão abrindo vagas formais com direitos CLT.",
    history: [
      { date: "04/2026", label: "04/2026", value: 145.2, formattedValue: "+145,2 mil" },
      { date: "05/2026", label: "05/2026", value: 138.4, formattedValue: "+138,4 mil" },
      { date: "06/2026", label: "06/2026", value: 162.0, formattedValue: "+162,0 mil" },
      { date: "07/2026", label: "07/2026", value: 141.5, formattedValue: "+141,5 mil" },
      { date: "08/2026", label: "08/2026", value: 154.1, formattedValue: "+154,1 mil" },
      { date: "09/2026", label: "09/2026", value: 121.3, formattedValue: "+121,3 mil" },
      { date: "10/2026", label: "10/2026", value: 3.271, formattedValue: "+3.271" },
    ],
  },
  {
    id: "ipca-12m",
    slug: "ipca-12m",
    label: "IPCA 12m",
    shortLabel: "IPCA 12m",
    category: "economia",
    value: "4,8%",
    trend: "neutral",
    positiveIsGood: false,
    source: "IBGE/BCB",
    referenceDate: "09/2026",
    sourceName: "IBGE — IPCA Acumulado 12m (Série BCB SGS 13522)",
    sourceUrl: "https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html",
    frequency: "Mensal",
    impactForWorker:
      "Índice oficial da inflação brasileira. Mostra o quanto o custo de alimentação, transporte e serviços subiu no último ano e serve de base para reajustes salariais.",
    history: makeHistory(
      [
        ["04/2026", 4.5],
        ["05/2026", 4.58],
        ["06/2026", 4.62],
        ["07/2026", 4.7],
        ["08/2026", 4.75],
        ["09/2026", 4.8],
      ],
      "percent"
    ),
  },
  {
    id: "selic",
    slug: "selic",
    label: "Selic Meta",
    shortLabel: "Selic",
    category: "economia",
    value: "14,25%",
    trend: "neutral",
    positiveIsGood: false,
    source: "Copom/BCB",
    referenceDate: "09/2026",
    sourceName: "Banco Central do Brasil — Copom (Série SGS 432)",
    sourceUrl: "https://www.bcb.gov.br/controleinflacao/taxaselic",
    frequency: "A cada 45 dias (Copom)",
    impactForWorker:
      "Taxa básica de juros da economia. Juros altos encarecem empréstimos e financiamentos para pequenas empresas (MEI/PME), mas aumentam o rendimento da reserva em renda fixa.",
    history: makeHistory(
      [
        ["04/2026", 13.75],
        ["05/2026", 14.25],
        ["06/2026", 14.25],
        ["07/2026", 14.25],
        ["08/2026", 14.25],
        ["09/2026", 14.25],
      ],
      "percent"
    ),
  },
];

const BCB_SERIES_SPECS: readonly BcbSeriesSpec[] = [
  { id: "desemprego", seriesCode: 24369, unit: "percent", deltaUnit: "pp", fallback: FALLBACK_INDICATORS[0] },
  { id: "salario-minimo", seriesCode: 1619, unit: "currency", deltaUnit: "percent", fallback: FALLBACK_INDICATORS[1] },
  { id: "ipca-12m", seriesCode: 13522, unit: "percent", deltaUnit: "pp", fallback: FALLBACK_INDICATORS[3] },
  { id: "selic", seriesCode: 432, unit: "percent", deltaUnit: "pp", fallback: FALLBACK_INDICATORS[4] },
];

function formatReferenceDate(rawDate?: string): string {
  if (!rawDate) return "";
  const parts = rawDate.split("/");
  if (parts.length === 3) {
    return `${parts[1]}/${parts[2]}`;
  }
  return rawDate;
}

function computeDelta(
  current: number,
  previous: number | undefined,
  deltaUnit: "pp" | "percent"
): { delta?: string; trend: IndicatorTrend } {
  if (previous === undefined || !Number.isFinite(previous) || previous === 0) {
    return { trend: "neutral" };
  }

  const diff = deltaUnit === "pp" ? current - previous : ((current - previous) / previous) * 100;
  if (Math.abs(diff) < 0.01) {
    return { trend: "neutral" };
  }

  const sign = diff > 0 ? "+" : "-";
  const formatted = formatNumberPtBr(Math.abs(diff), 1, deltaUnit === "pp" ? 2 : 1);
  return {
    delta: `${sign}${formatted}${deltaUnit === "pp" ? " p.p." : "%"}`,
    trend: diff > 0 ? "up" : "down",
  };
}

const INDICATORS_REVALIDATE_SECONDS = 86400;
const INDICATORS_CDN_URL =
  process.env.INDICATORS_CDN_URL?.trim() ||
  "https://cdn.applin.com.br/editorial/indicators.json";
export const CAGED_UF_CDN_URL =
  process.env.CAGED_UF_CDN_URL?.trim() ||
  "https://cdn.applin.com.br/dados/caged_45_mais_uf/latest.json";

export type BrazilRegion =
  | "Norte"
  | "Nordeste"
  | "Sudeste"
  | "Sul"
  | "Centro-Oeste";

export interface CagedUfRankingItem {
  position: number;
  ibgeCode: string;
  stateName: string;
  uf: string;
  region: BrazilRegion;
  admissions: number;
  per10kHab: number;
  previousDeltaPct: number | null;
}

export interface CagedUfSourceLink {
  name: string;
  url: string;
}

export interface CagedUfHistoryPoint {
  period: string;
  label: string;
  value: number;
}

export interface CagedUfNationalSummary {
  currentAdmissions: number;
  previousAdmissions: number | null;
  monthlyDeltaPct: number | null;
  unit: string;
}

export interface CagedUfDataset {
  studyId: string;
  title: string;
  referencePeriod: string;
  referenceLabel: string;
  collectedAt: string;
  primarySource: string;
  intermediary: string;
  methodology: string;
  citation: string;
  sourceLinks: readonly CagedUfSourceLink[];
  nationalSummary: CagedUfNationalSummary;
  highlightAngle?: string;
  chartUrl?: string;
  chartAlt?: string;
  ranking: readonly CagedUfRankingItem[];
  recentHistory: readonly CagedUfHistoryPoint[];
  dataUrl: string;
}

export interface IndicatorInterpretation {
  readonly says: readonly string[];
  readonly doesNotSay: readonly string[];
}

export function getIndicatorInterpretation(slug: string): IndicatorInterpretation {
  switch (slug) {
    case "caged":
      return {
        says: [
          "Mostra o saldo líquido mensal (admissões menos desligamentos) de vínculos formais com carteira assinada (CLT) no Brasil.",
          "No recorte proprietário 45+ por UF, mede o volume de admissões formais de trabalhadores com 45 anos ou mais em cada estado e a taxa proporcional por 10 mil habitantes.",
          "Ajuda a identificar expansão ou retração do emprego formal ao longo dos meses.",
        ],
        doesNotSay: [
          "Não representa quantidade de vagas abertas anunciadas hoje em sites ou empresas.",
          "Não inclui trabalhadores informais, autônomos sem CNPJ, MEIs sem vínculo CLT nem servidores estatutários.",
          "A data do saldo nacional mensal pode ser mais recente do que a data dos microdados abertos usados no recorte 45+ por UF.",
        ],
      };
    case "desemprego":
      return {
        says: [
          "Mede o percentual de pessoas na força de trabalho (14 anos ou mais) que não estavam ocupadas e procuraram trabalho ativamente no trimestre móvel.",
          "Cobre tanto o mercado formal (CLT) quanto o informal e o trabalho por conta própria.",
        ],
        doesNotSay: [
          "Não contabiliza pessoas desalentadas (quem desistiu de procurar trabalho) dentro da taxa principal de desocupação.",
          "Não mede qualidade do vínculo, nível salarial nem tempo médio para recolocação por profissão.",
        ],
      };
    case "salario-minimo":
      return {
        says: [
          "Define o piso nacional obrigatório para jornada integral com carteira assinada e serve de referência para benefícios do INSS, seguro-desemprego e contribuição do MEI.",
        ],
        doesNotSay: [
          "Não substitui pisos regionais mais altos nem pisos salariais definidos por convenção coletiva de cada sindicato.",
          "Não representa a média salarial efetivamente paga no mercado formal.",
        ],
      };
    case "ipca-12m":
      return {
        says: [
          "Mede a variação acumulada em 12 meses dos preços de bens e serviços consumidos por famílias com rendimento de 1 a 40 salários mínimos em áreas urbanas.",
          "Serve como principal referência para avaliar perda ou ganho real em reajustes salariais.",
        ],
        doesNotSay: [
          "Não reflete exatamente a inflação individual de cada família, que varia conforme peso de aluguel, transporte e alimentação no orçamento.",
          "Não garante reajuste automático de salários privados sem negociação sindical.",
        ],
      };
    case "selic":
      return {
        says: [
          "Indica a taxa básica de juros definida pelo Copom/Banco Central, influenciando crédito para empresas, financiamentos e rendimento de aplicações em renda fixa.",
        ],
        doesNotSay: [
          "Não é a taxa final cobrada ao consumidor em cartão de crédito, cheque especial ou empréstimo pessoal (que incluem spread bancário).",
          "Não gera efeito imediato no volume de contratações do mesmo mês; o impacto na atividade econômica ocorre com defasagem.",
        ],
      };
    default:
      return {
        says: ["Acompanha a evolução oficial publicada pela instituição primária para apoiar decisões de carreira e renda."],
        doesNotSay: ["Não substitui a análise do setor específico, piso sindical local ou condições individuais de contratação."],
      };
  }
}

interface RawCagedUfPayload {
  estudo_id?: unknown;
  titulo_tecnico?: unknown;
  controle_temporal?: {
    periodo_referencia?: unknown;
    coletado_em?: unknown;
  };
  rastreabilidade?: {
    fonte_primaria?: unknown;
    intermediario?: unknown;
    metodologia_curta?: unknown;
    citacao_pronta?: unknown;
    fontes_links?: unknown;
  };
  resumo_nacional?: {
    valor_atual?: unknown;
    valor_periodo_anterior?: unknown;
    variacao_mensal_pct?: unknown;
    unidade?: unknown;
  };
  gatilhos_noticia_rapida?: unknown;
  ranking_local?: unknown;
  serie_historica_recente?: unknown;
  ativos_visuais?: unknown;
}

const IBGE_DIGIT_TO_REGION: Record<string, BrazilRegion> = {
  "1": "Norte",
  "2": "Nordeste",
  "3": "Sudeste",
  "4": "Sul",
  "5": "Centro-Oeste",
};

export function resolveRegionFromIbgeCode(ibgeCode: string): BrazilRegion {
  const firstDigit = ibgeCode.trim().charAt(0);
  return IBGE_DIGIT_TO_REGION[firstDigit] ?? "Sudeste";
}

export function formatYearMonthPtBr(rawPeriod: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(rawPeriod.trim());
  if (!match) return rawPeriod;
  return `${match[2]}/${match[1]}`;
}

function asFiniteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function asNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

async function fetchBcbSeries(spec: BcbSeriesSpec): Promise<WorkerIndicator> {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${spec.seriesCode}/dados/ultimos/12?formato=json`;
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(2500),
      next: { revalidate: INDICATORS_REVALIDATE_SECONDS },
    });
    if (!response.ok) return spec.fallback;

    const data = (await response.json()) as BcbDataPoint[];
    if (!Array.isArray(data) || data.length === 0) return spec.fallback;

    const history: IndicatorHistoryPoint[] = [];
    for (const point of data) {
      const numeric = Number.parseFloat(point.valor ?? "");
      if (!Number.isFinite(numeric)) continue;
      const label = formatReferenceDate(point.data) || point.data;
      history.push({
        date: point.data,
        label,
        value: numeric,
        formattedValue: formatIndicatorValue(numeric, spec.unit),
      });
    }

    if (history.length === 0) return spec.fallback;

    const latestPoint = history[history.length - 1];
    const previousPoint = history.length > 1 ? history[history.length - 2] : undefined;
    const { delta, trend } = computeDelta(latestPoint.value, previousPoint?.value, spec.deltaUnit);

    return {
      ...spec.fallback,
      value: latestPoint.formattedValue,
      delta,
      trend,
      referenceDate: latestPoint.label || spec.fallback.referenceDate,
      history,
    };
  } catch {
    return spec.fallback;
  }
}

async function fetchCdnIndicators(): Promise<readonly WorkerIndicator[] | null> {
  try {
    const response = await fetch(INDICATORS_CDN_URL, {
      signal: AbortSignal.timeout(1500),
      next: {
        revalidate: INDICATORS_REVALIDATE_SECONDS,
        tags: ["indicators-feed"],
      },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as { indicators?: unknown };
    if (!Array.isArray(payload?.indicators) || payload.indicators.length === 0) {
      return null;
    }
    return (payload.indicators as readonly WorkerIndicator[]).map((item) =>
      item.slug === "caged" && /^vagas clt/i.test(item.label)
        ? { ...item, label: "Saldo de empregos CLT (Caged)" }
        : item,
    );
  } catch {
    return null;
  }
}

/**
 * Loads the proprietary state-level (UF) formal hiring dataset for 45+ workers
 * published by `applin-dados` (`04_gold_api/caged_45_mais_uf/latest.json`).
 * Returns `null` on network/timeout/schema errors so `/indicadores/caged`
 * degrades gracefully without stale hardcoded state numbers.
 */
export async function fetchCaged45MaisUf(): Promise<CagedUfDataset | null> {
  try {
    const response = await fetch(CAGED_UF_CDN_URL, {
      signal: AbortSignal.timeout(2000),
      next: {
        revalidate: INDICATORS_REVALIDATE_SECONDS,
        tags: ["dados-gold", "indicators-feed"],
      },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as RawCagedUfPayload;
    if (!payload || !Array.isArray(payload.ranking_local) || payload.ranking_local.length === 0) {
      return null;
    }

    const ranking: CagedUfRankingItem[] = [];
    for (const rawItem of payload.ranking_local) {
      if (!rawItem || typeof rawItem !== "object") continue;
      const item = rawItem as Record<string, unknown>;
      const position = asFiniteNumber(item.posicao);
      const ibgeCode = asNonEmptyString(item.codigo_ibge);
      const stateName = asNonEmptyString(item.nome);
      const uf = asNonEmptyString(item.uf);
      const admissions = asFiniteNumber(item.valor);
      const per10kHab = asFiniteNumber(item.valor_per_capita);
      if (
        position === null ||
        !ibgeCode ||
        !stateName ||
        !uf ||
        admissions === null ||
        per10kHab === null
      ) {
        continue;
      }

      ranking.push({
        position,
        ibgeCode,
        stateName,
        uf: uf.toUpperCase(),
        region: resolveRegionFromIbgeCode(ibgeCode),
        admissions,
        per10kHab,
        previousDeltaPct: asFiniteNumber(item.variacao_anterior_pct),
      });
    }

    if (ranking.length === 0) return null;

    ranking.sort((a, b) => a.position - b.position);

    const referencePeriod =
      asNonEmptyString(payload.controle_temporal?.periodo_referencia) ?? "";
    const currentAdmissions =
      asFiniteNumber(payload.resumo_nacional?.valor_atual) ??
      ranking.reduce((sum, item) => sum + item.admissions, 0);

    const sourceLinks: CagedUfSourceLink[] = [];
    if (Array.isArray(payload.rastreabilidade?.fontes_links)) {
      for (const rawLink of payload.rastreabilidade.fontes_links) {
        if (!rawLink || typeof rawLink !== "object") continue;
        const link = rawLink as Record<string, unknown>;
        const name = asNonEmptyString(link.nome);
        const url = asNonEmptyString(link.url);
        if (name && url) {
          sourceLinks.push({ name, url });
        }
      }
    }

    const recentHistory: CagedUfHistoryPoint[] = [];
    if (Array.isArray(payload.serie_historica_recente)) {
      for (const rawPoint of payload.serie_historica_recente) {
        if (!rawPoint || typeof rawPoint !== "object") continue;
        const point = rawPoint as Record<string, unknown>;
        const period = asNonEmptyString(point.periodo_referencia);
        const value = asFiniteNumber(point.valor);
        if (period && value !== null) {
          recentHistory.push({
            period,
            label: formatYearMonthPtBr(period),
            value,
          });
        }
      }
    }

    let highlightAngle: string | undefined;
    if (Array.isArray(payload.gatilhos_noticia_rapida) && payload.gatilhos_noticia_rapida.length > 0) {
      const firstTrigger = payload.gatilhos_noticia_rapida[0] as Record<string, unknown> | null;
      highlightAngle = asNonEmptyString(firstTrigger?.angulo_factual) ?? undefined;
    }

    let chartUrl: string | undefined;
    let chartAlt: string | undefined;
    const rawVisuals = Array.isArray(payload.ativos_visuais)
      ? payload.ativos_visuais
      : payload.ativos_visuais && typeof payload.ativos_visuais === "object"
        ? [payload.ativos_visuais]
        : [];
    for (const rawVisual of rawVisuals) {
      if (!rawVisual || typeof rawVisual !== "object") continue;
      const visual = rawVisual as Record<string, unknown>;
      const relPath = asNonEmptyString(visual.caminho_relativo);
      if (relPath && /\.(png|webp|jpg|jpeg)$/i.test(relPath)) {
        chartUrl = relPath.startsWith("http")
          ? relPath
          : `https://cdn.applin.com.br/dados/${relPath.replace(/^\/+/, "")}`;
        chartAlt = asNonEmptyString(visual.alt_text) ?? undefined;
        break;
      }
    }

    const rawUnit = asNonEmptyString(payload.resumo_nacional?.unidade);
    const normalizedUnit = !rawUnit || rawUnit.toLowerCase() === "vagas" ? "admissões" : rawUnit;

    return {
      studyId: asNonEmptyString(payload.estudo_id) ?? "caged_45_mais_uf",
      title:
        asNonEmptyString(payload.titulo_tecnico) ??
        "Contratações Formais de Profissionais 45+ por Estado (Novo CAGED)",
      referencePeriod,
      referenceLabel: formatYearMonthPtBr(referencePeriod),
      collectedAt: asNonEmptyString(payload.controle_temporal?.coletado_em) ?? "",
      primarySource:
        asNonEmptyString(payload.rastreabilidade?.fonte_primaria) ??
        "Ministério do Trabalho e Emprego (Novo CAGED)",
      intermediary:
        asNonEmptyString(payload.rastreabilidade?.intermediario) ??
        "Base dos Dados + IBGE População",
      methodology:
        asNonEmptyString(payload.rastreabilidade?.metodologia_curta) ??
        "Admissões formais com idade >= 45 anos por UF, normalizadas por 10 mil habitantes (IBGE).",
      citation:
        asNonEmptyString(payload.rastreabilidade?.citacao_pronta) ??
        `Fonte: Novo CAGED / MTE (referência ${referencePeriod || "recente"}), via Base dos Dados e IBGE.`,
      sourceLinks,
      nationalSummary: {
        currentAdmissions,
        previousAdmissions: asFiniteNumber(payload.resumo_nacional?.valor_periodo_anterior),
        monthlyDeltaPct: asFiniteNumber(payload.resumo_nacional?.variacao_mensal_pct),
        unit: normalizedUnit,
      },
      highlightAngle,
      chartUrl,
      chartAlt,
      ranking,
      recentHistory,
      dataUrl: CAGED_UF_CDN_URL,
    };
  } catch {
    return null;
  }
}

/**
 * Gold-standard indicator loader:
 * 1) Reads pre-synced JSON from Cloudflare CDN (~20ms, zero runtime dependency on gov APIs).
 * 2) Falls back to live Banco Central SGS API with 24h ISR cache.
 * 3) Falls back to static verified snapshot on any network/timeout failure.
 */
export async function fetchWorkerIndicators(): Promise<readonly WorkerIndicator[]> {
  const fromCdn = await fetchCdnIndicators();
  if (fromCdn) {
    return fromCdn;
  }

  const [desemprego, salarioMinimo, ipca, selic] = await Promise.all(
    BCB_SERIES_SPECS.map((spec) => fetchBcbSeries(spec))
  );

  return [desemprego, salarioMinimo, FALLBACK_INDICATORS[2], ipca, selic];
}

export async function getWorkerIndicatorBySlug(slug: string): Promise<WorkerIndicator | null> {
  const all = await fetchWorkerIndicators();
  return all.find((item) => item.slug === slug) ?? null;
}
